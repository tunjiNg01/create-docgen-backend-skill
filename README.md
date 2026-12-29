# `docgen-python-backend` — AI Agent Skill

A reusable AI agent skill that teaches coding agents how to design, scaffold, and verify a **provider-agnostic Python AI document generation backend** (FastAPI + Redis/ARQ + LiteLLM) capable of generating Gamma-style **PowerPoint (`.pptx`), Word (`.docx`), Excel (`.xlsx`), and PDF (`.pdf`)** files with an automated **Visual QA self-healing loop**.

---

## Quick Install via `npx` (Directly from GitHub)

### Install into your current project (`.agents/skills/`)
```bash
npx github:<YOUR_USERNAME>/create-docgen-backend-skill
```

### Install globally across all local projects (`~/.gemini/config/skills/`)
```bash
npx github:<YOUR_USERNAME>/create-docgen-backend-skill --global
```

### Or install with the open Skills CLI
```bash
npx skills add <YOUR_USERNAME>/create-docgen-backend-skill
```

---

## What’s Inside

```text
skills/docgen-python-backend/
├── SKILL.md                                  # Core architecture rules, setup steps & verification checklist
├── references/
│   ├── schemas.md                            # Strict Pydantic AST schemas (ThemePack, Deck, Doc, Workbook)
│   ├── theme_packs_and_templates.md          # Gamma-style Theme Packs, 9 PPTX layouts, HTML→PDF & Excel patterns
│   └── visual_qa_loop.md                     # LibreOffice + pdftoppm → LiteLLM Vision QA self-healing loop
└── resources/
    └── theme_minimalist.json                 # Ready-to-use minimalist Theme Pack JSON
```

---

## Key Capabilities Guided by This Skill
* **Provider-Agnostic AI (LiteLLM):** Swap Gemini, OpenAI, or Claude models via `.env` with zero code changes.
* **Strict JSON AST First:** Enforces Pydantic `max_length` character budgets so layouts never overflow.
* **Gamma-Style Theme Packs:** Decouples design tokens (colors, editorial font pairings, SVG motifs, image art-direction prompts) from deterministic layout renderers.
* **Multi-Format Rendering:** Supports editable `.pptx` (with baked gradient/SVG backgrounds), `.docx`, formula-driven `.xlsx`, and HTML→Playwright `.pdf`.
* **Automated Visual QA:** Renders output pages to PNGs and uses a Vision LLM to catch and auto-fix wrapping, overlap, or clipping issues before delivery.

---

## Usage After Installing
Open your project in Antigravity (or any compatible agent IDE) and prompt:
> *"Use the `docgen-python-backend` skill to scaffold the MVP backend in this workspace."*
