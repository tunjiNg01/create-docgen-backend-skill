# Theme Packs & Template Library Specification

## 1. The Gamma-Style Premium Strategy

To match Gamma-level visual polish while supporting editable PowerPoint, Word, Excel, and PDF outputs:

1. **Web-First Preview + PDF Export:** Render slides and documents via **Jinja2 HTML + CSS** (with CSS custom properties bound to the active `ThemePack`) and export PDFs through **Playwright (`page.pdf()`)**. This natively supports mesh gradients, glass blur, editorial font pairings, and Bento grids.
2. **Hybrid Editable `.pptx` Export:**
   - Render complex background visuals (mesh gradients, subtle grain textures, decorative SVG motifs) to a `1920×1080` PNG background layer via Playwright or Pillow.
   - Insert that PNG as the bottom layer on the `python-pptx` slide.
   - Render all **textboxes, tables, and charts as native editable PowerPoint elements** on top.
3. **Theme-Aligned Media:** Every `ThemePack` includes an `art_direction_prompt`. When a slide requests an image (`image_prompt`), generate or fetch it using:
   `f"{slide.image_prompt}. Style: {theme.art_direction_prompt}"`

---

## 2. Core 6 Starter Theme Packs

| Theme Pack | Visual Vibe | Font Pairing | Background System |
| :--- | :--- | :--- | :--- |
| `minimalist` | Swiss clean, generous whitespace, hairline rules | `Montserrat` + `Roboto` | Crisp `#FFFFFF` + `#F8F7FA` soft cards |
| `dark_observatory` | Executive dark mode, precision glowing accents | `Space Grotesk` + `Inter` | Deep `#0F1117` + subtle SVG concentric rings |
| `warm_editorial` | Magazine/agency feel, refined serif display | `Playfair Display` + `Inter` | Warm off-white `#FAF7F2` + subtle paper grain |
| `mesh_pulse` | Startup pitch deck, vibrant modern energy | `Plus Jakarta Sans` + `Inter` | Soft multi-stop CSS mesh gradient |
| `corporate_clean` | Boardroom / consulting trust | `IBM Plex Sans` + `Inter` | Clean white + deep navy `#1B2A4A` headers |
| `brand_auto` | Extracted dynamically from user's URL/CSS | Inherited or `Montserrat` + `Roboto` | Dominant brand hex + auto-generated tints |

---

## 3. Core PPTX Layout Registry (`app/templates/pptx/registry.py`)

Expose these 9 layouts to the Planner LLM with clear selection rules:

| Layout Key | When the Planner Should Choose It |
| :--- | :--- |
| `cover` | Slide 1 opening hero (dark or full-bleed brand accent) |
| `toc_two_col` | Slide 2 agenda / table of contents (auto-numbered) |
| `three_column_cards` | 3 strategic pillars, AI agents, or rollout phases |
| `four_step_flow` | 4-stage process, flywheel, or 4 market benchmarks |
| `split_image` | Story, product showcase, or feature paired with a visual |
| `two_col_metrics` | Left big typographic KPIs + right numbered breakdown |
| `bento_grid` | Asymmetric multi-card feature/metric overview |
| `minimal_table` | Product synergy matrix, pricing, or competitor comparison |
| `closing` | Final slide with 3 next steps and clear CTA |

---

## 4. Word (`.docx`) & Excel (`.xlsx`) Best Practices

* **Word (`.docx`):** Maintain a clean `base.docx` template file with pre-styled Heading 1–3, Body, and Table styles. Load `Document("base.docx")`, tint accent borders/headings with `theme.colors.primary`, and append typed blocks sequentially.
* **Excel (`.xlsx`):**
  - Always freeze the top header row (`ws.freeze_panes = "B2"`).
  - Style headers with `theme.colors.primary` fill and bold white text.
  - Require the Planner LLM to emit **native Excel formulas** (`=SUM(...)`, `=AVERAGE(...)`, `=B2/C2`) instead of pre-computed numbers.
  - Apply explicit Excel number formats (`₦#,##0`, `$#,##0`, `0.0%`) per `ColumnSpec`.
