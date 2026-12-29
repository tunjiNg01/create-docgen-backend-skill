---
name: docgen-python-backend
description: >-
  Guides agents in designing, scaffolding, and verifying a Python AI document
  generation backend (FastAPI + async Redis worker queue + LiteLLM) that creates
  premium, Gamma-style PowerPoint (.pptx), Word (.docx), Excel (.xlsx), and PDF
  (.pdf) files using a modular Theme Pack & Template Library plus an automated
  Visual QA self-healing loop. Use whenever setting up, extending, or debugging
  the docgen Python backend, adding new slide/document templates, configuring
  LiteLLM providers, or wiring LibreOffice/Playwright rendering pipelines.
---

# Python AI Document Generation Backend Skill

This skill defines the end-to-end procedure for building a provider-agnostic Python backend that generates executive-grade **PowerPoint (`.pptx`), Word (`.docx`), Excel (`.xlsx`), and PDF (`.pdf`)** files from user prompts and optional brand URLs.

---

## Core Architectural Rules

1. **Provider-Agnostic AI via LiteLLM:** Never hardcode OpenAI, Anthropic, or Gemini SDK calls directly. Route all Planner, Copy-Patch, and Vision QA calls through `litellm` with model names configured via `.env` (`PLANNER_MODEL`, `VISION_QA_MODEL`, `IMAGE_MODEL`).
2. **Strict JSON AST First:** The LLM Planner must ONLY output a validated Pydantic JSON schema (never raw XML, raw HTML, or arbitrary pixel coordinates).
3. **Themes ≠ Layouts:** Separate **Theme Packs** (colors, typography pairings, SVG motifs, image art-direction prompts) from **Layout Renderers** (deterministic Python/HTML components).
4. **Async Worker Queue:** Never run LLM planning, image generation, or LibreOffice/Playwright rendering inside a synchronous FastAPI route. Enqueue jobs via **Redis + ARQ** (or Celery) and stream progress over SSE/WebSockets.
5. **Visual QA Loop Is Mandatory:** Every `.pptx`, `.docx`, and `.pdf` job must pass through the headless render → PNG → Vision LLM QA check (max 2 retries) before returning a download URL.

---

## Target Directory Structure

Scaffold the backend with this exact modular layout:

```text
docgen-backend/
├── app/
│   ├── main.py                  # FastAPI entrypoint (POST /generate, GET /jobs/{id})
│   ├── config.py                # Pydantic Settings (.env: LiteLLM models, Redis, S3)
│   ├── schemas/                 # Strict Document AST & Theme Pack Pydantic models
│   │   ├── theme.py
│   │   ├── deck.py
│   │   ├── document.py
│   │   └── sheet.py
│   ├── agents/                  # Provider-agnostic LiteLLM agent modules
│   │   ├── research.py          # URL scraping + CSS brand hex extraction + web search
│   │   ├── planner.py           # Structured JSON AST generation (response_format)
│   │   ├── media.py             # Theme-aligned image generation / stock media fetcher
│   │   └── visual_qa.py         # Multimodal PNG inspection + targeted JSON patching
│   ├── templates/               # 3-Layer Template Library
│   │   ├── themes/              # Theme Pack JSON files (minimalist, dark_observatory, etc.)
│   │   ├── pptx/                # python-pptx layout renderers + registry.py
│   │   ├── pdf/                 # Jinja2 HTML/CSS templates (rendered via Playwright)
│   │   ├── docx/                # python-docx block renderers + base.docx master
│   │   └── xlsx/                # openpyxl formula-first sheet builders
│   ├── workers/
│   │   └── tasks.py             # ARQ / Celery async pipeline orchestrator
│   └── services/
│       ├── converter.py         # LibreOffice headless + pdftoppm PNG renderer
│       └── storage.py           # S3 / Cloudflare R2 / local artifact storage
├── scripts/
│   └── preview_gallery.py       # Renders all templates w/ max-length dummy data to PNGs
├── Dockerfile                   # Python 3.12 + LibreOffice + poppler-utils + Playwright + Fonts
├── pyproject.toml
└── .env.example
```

---

## Step-by-Step Setup Procedure

### Step 1: Bootstrap Environment & Docker Dependencies
1. Create `pyproject.toml` with core dependencies:
   - API & Queue: `fastapi`, `uvicorn`, `arq`, `redis`, `pydantic-settings`
   - AI & Research: `litellm`, `httpx`, `beautifulsoup4`
   - File Builders: `python-pptx`, `python-docx`, `openpyxl`, `jinja2`, `playwright`, `pillow`
2. Create `.env.example` exposing swappable LiteLLM models:
   ```env
   PLANNER_MODEL=gemini/gemini-2.5-pro
   VISION_QA_MODEL=gemini/gemini-2.5-flash
   IMAGE_MODEL=flux-pro
   REDIS_URL=redis://localhost:6379
   ```
3. In `Dockerfile`, install `libreoffice-impress`, `poppler-utils`, Chromium (`playwright install chromium`), and Google Fonts (`Montserrat`, `Roboto`, `Inter`, `Playfair Display`, `Space Grotesk`) so font substitution never breaks layouts.

### Step 2: Implement the Unified Schemas (AST)
* Read [references/schemas.md](./references/schemas.md) and implement the Pydantic models in `app/schemas/`.
* Enforce `max_length` constraints on every text slot (`title`, `kicker`, `bullet`) to prevent 80% of overflow bugs at generation time.

### Step 3: Build the 3-Layer Template Library
* Read [references/theme_packs_and_templates.md](./references/theme_packs_and_templates.md).
* Copy [resources/theme_minimalist.json](./resources/theme_minimalist.json) into `app/templates/themes/minimalist.json` as your baseline theme.
* Build the `LAYOUT_REGISTRY` in `app/templates/pptx/registry.py` mapping each layout enum (`cover`, `toc_two_col`, `three_column_cards`, `four_step_flow`, `two_col_metrics`, `minimal_table`, `split_image`, `bento_grid`, `closing`) to its Pydantic schema, LLM usage rule, and `render()` function.
* Enforce the Planner rule: **"Never use the same slide layout twice in a row."**

### Step 4: Wire the Async Agent Pipeline
In `app/workers/tasks.py`, execute stages sequentially per job while emitting status updates (`researching` → `planning` → `generating_media` → `rendering` → `visual_qa` → `completed`):
1. **Research & Brand Extraction:** If a `brand_url` is supplied, fetch HTML/CSS, extract dominant hex colors, and override the selected Theme Pack's primary/accent tokens.
2. **Structured Planning:** Call `litellm.acompletion(..., response_format=TargetSchema)` using the layout registry descriptions.
3. **Media Resolution:** For any `image_slot`, generate or fetch visuals using `{slot.prompt} + {theme.art_direction_prompt}`.
4. **Deterministic Rendering:** Dispatch to the format renderer (`pptx`, `docx`, `xlsx`, or `pdf`). For Gamma-style `.pptx` exports, bake complex gradients/SVG motifs into a background PNG layer while keeping all text, tables, and charts as native editable PowerPoint shapes.
5. **Visual QA Self-Healing Loop:** Run the QA loop detailed in [references/visual_qa_loop.md](./references/visual_qa_loop.md).

---

## Validation & Verification Checklist

Before marking any setup or template change complete:
1. **Schema Validation:** Run `pytest` against sample LLM JSON payloads to confirm strict Pydantic validation and character-limit enforcement.
2. **Template Visual Gallery:** Run `python scripts/preview_gallery.py` with worst-case (100% `max_length`) dummy data and inspect the rendered PNGs for clipping, overlap, or awkward line wraps.
3. **Excel Formula Verification:** For `.xlsx` jobs, verify via LibreOffice headless recalculation that zero `#REF!`, `#NAME?`, or `#DIV/0!` errors exist.
4. **End-to-End Smoke Test:** Submit one job per format (`pptx`, `docx`, `xlsx`, `pdf`) through `POST /api/generate`, verify async worker completion, and confirm downloadable artifacts open cleanly.
