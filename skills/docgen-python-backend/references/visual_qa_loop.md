# Visual QA Self-Healing Loop

Even with strict Pydantic `max_length` constraints, font kerning and multi-line wrapping can still cause subtle visual defects. Every `.pptx`, `.docx`, and `.pdf` job must pass through this automated loop (capped at **2 retries**).

---

## 1. Headless Rendering (`app/services/converter.py`)

Convert generated files to per-page PNGs inside the worker container:

```python
import subprocess
from pathlib import Path

def render_to_pngs(input_path: Path, out_dir: Path) -> list[Path]:
    out_dir.mkdir(parents=True, exist_ok=True)
    pdf_path = input_path

    # Step 1: Convert PPTX or DOCX to PDF via LibreOffice headless
    if input_path.suffix.lower() in {".pptx", ".docx"}:
        subprocess.run(
            ["soffice", "--headless", "--convert-to", "pdf", str(input_path), "--outdir", str(out_dir)],
            check=True,
            timeout=60,
        )
        pdf_path = out_dir / f"{input_path.stem}.pdf"

    # Step 2: Rasterize PDF pages to PNG at 150 DPI
    prefix = out_dir / "page"
    subprocess.run(
        ["pdftoppm", "-png", "-r", "150", str(pdf_path), str(prefix)],
        check=True,
        timeout=60,
    )
    return sorted(out_dir.glob("page-*.png"))
```

---

## 2. Multimodal Vision Inspection (`app/agents/visual_qa.py`)

Send each page PNG (base64-encoded) to `VISION_QA_MODEL` via `litellm.acompletion` with a strict JSON response schema:

```python
from typing import List, Literal
from pydantic import BaseModel

class VisualIssue(BaseModel):
    severity: Literal["critical", "minor"]
    issue_type: Literal["title_wrap", "text_overflow", "overlap", "clipping", "bad_contrast"]
    element_hint: str
    suggested_fix: str

class PageQAResult(BaseModel):
    page_number: int
    passed: bool
    issues: List[VisualIssue] = []
```

### Vision QA Prompt
> "Inspect this rendered slide/page image for layout defects. Flag ONLY objective visual bugs: (1) headlines wrapping onto a second line and colliding with dividers, (2) text overflowing or touching card borders, (3) narrow number boxes wrapping two digits onto two lines, (4) overlapping elements, or (5) unreadable text contrast. Return `passed: true` if clean."

---

## 3. Targeted Auto-Patch & Re-Render

* If `all(r.passed for r in results)`: proceed immediately to upload & deliver.
* If any page fails (`passed == False`):
  1. Pass **only the failing slide/block JSON** + its `issues` list back to `PLANNER_MODEL` via LiteLLM to tighten text (e.g., shorten title to ≤ 50 chars, trim verbose bullet by 20%).
  2. Re-validate against Pydantic schema.
  3. Re-render the file and re-run Vision QA (max **2** iterations).

---

## 4. Excel Formula QA (For `.xlsx` Jobs)

For Excel files, instead of PNG inspection, run a headless LibreOffice recalculation check:
1. Convert `.xlsx` → recalculated `.xlsx` via `soffice --headless --convert-to xlsx`.
2. Open with `openpyxl.load_workbook(path, data_only=True)` and scan all cells for `#REF!`, `#DIV/0!`, `#VALUE!`, `#NAME?`, or `#N/A`.
3. If any formula error is found, pass the offending cell coordinate + formula back to `PLANNER_MODEL` to fix and re-save.
