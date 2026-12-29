# Document AST & Theme Pack Schemas

All LLM Planner responses must conform to these Pydantic models (passed via `litellm`'s `response_format`). Enforce `max_length` on every slot to prevent overflow during rendering.

---

## 1. Theme Pack (`app/schemas/theme.py`)

```python
from pydantic import BaseModel, Field

class ThemeColors(BaseModel):
    primary: str = "#A6218C"
    accent: str = "#0F766E"
    dark_bg: str = "#190716"
    dark_card: str = "#260D22"
    surface: str = "#F8F7FA"
    hairline: str = "#E6E6EC"
    ink: str = "#111116"
    slate: str = "#52525E"
    muted: str = "#8A8A96"
    white: str = "#FFFFFF"

class ThemeFonts(BaseModel):
    heading: str = "Montserrat"
    body: str = "Roboto"
    mono: str = "JetBrains Mono"

class ThemePack(BaseModel):
    name: str
    colors: ThemeColors
    fonts: ThemeFonts
    background_style: str = "minimalist_white"  # minimalist_white | mesh_gradient | dark_grid | editorial_paper
    art_direction_prompt: str = Field(
        default="minimalist editorial photography, clean studio lighting, muted neutral background",
        description="Appended to every AI image prompt so all visuals match the theme."
    )
```

---

## 2. Presentation Deck AST (`app/schemas/deck.py`)

```python
from typing import List, Literal, Optional, Union
from pydantic import BaseModel, Field

class CoverSlide(BaseModel):
    layout: Literal["cover"] = "cover"
    kicker: str = Field(..., max_length=35)
    title: str = Field(..., max_length=48)
    subtitle: str = Field(..., max_length=95)
    summary: str = Field(..., max_length=180)
    meta_left_label: str = Field(default="PREPARED FOR", max_length=20)
    meta_left_value: str = Field(..., max_length=45)
    meta_right_label: str = Field(default="SCOPE", max_length=20)
    meta_right_value: str = Field(..., max_length=50)
    speaker_notes: str = ""

class TocItem(BaseModel):
    num: str = Field(..., max_length=4)
    title: str = Field(..., max_length=32)
    subtitle: str = Field(..., max_length=48)
    page: str = Field(..., max_length=6)

class TocSlide(BaseModel):
    layout: Literal["toc_two_col"] = "toc_two_col"
    kicker: str = Field(default="AGENDA", max_length=25)
    title: str = Field(default="Table of Contents", max_length=40)
    items: List[TocItem] = Field(..., min_length=4, max_length=14)
    speaker_notes: str = ""

class CardItem(BaseModel):
    tag: str = Field(..., max_length=24)
    heading: str = Field(..., max_length=32)
    subheading: Optional[str] = Field(default=None, max_length=38)
    bullets: List[str] = Field(..., min_length=2, max_length=3)

class ThreeColumnSlide(BaseModel):
    layout: Literal["three_column_cards"] = "three_column_cards"
    kicker: str = Field(..., max_length=35)
    title: str = Field(..., max_length=54)
    lead: str = Field(..., max_length=145)
    cards: List[CardItem] = Field(..., min_length=3, max_length=3)
    speaker_notes: str = ""

class FlowStep(BaseModel):
    tag: str = Field(..., max_length=20)
    heading: str = Field(..., max_length=28)
    body: str = Field(..., max_length=120)

class FourStepFlowSlide(BaseModel):
    layout: Literal["four_step_flow"] = "four_step_flow"
    kicker: str = Field(..., max_length=35)
    title: str = Field(..., max_length=54)
    lead: str = Field(..., max_length=145)
    steps: List[FlowStep] = Field(..., min_length=4, max_length=4)
    bottom_callout: Optional[str] = Field(default=None, max_length=140)
    speaker_notes: str = ""

class SplitImageSlide(BaseModel):
    layout: Literal["split_image"] = "split_image"
    kicker: str = Field(..., max_length=35)
    title: str = Field(..., max_length=48)
    body: str = Field(..., max_length=240)
    bullets: List[str] = Field(default_factory=list, max_length=4)
    image_prompt: str = Field(..., max_length=160)
    image_position: Literal["left", "right"] = "right"
    speaker_notes: str = ""

class TableSlide(BaseModel):
    layout: Literal["minimal_table"] = "minimal_table"
    kicker: str = Field(..., max_length=35)
    title: str = Field(..., max_length=54)
    columns: List[str] = Field(..., min_length=2, max_length=5)
    rows: List[List[str]] = Field(..., min_length=2, max_length=6)
    speaker_notes: str = ""

class ClosingSlide(BaseModel):
    layout: Literal["closing"] = "closing"
    kicker: str = Field(default="NEXT STEPS", max_length=30)
    title: str = Field(..., max_length=55)
    steps: List[FlowStep] = Field(..., min_length=3, max_length=3)
    cta_text: str = Field(..., max_length=60)
    speaker_notes: str = ""

SlideUnion = Union[
    CoverSlide, TocSlide, ThreeColumnSlide,
    FourStepFlowSlide, SplitImageSlide, TableSlide, ClosingSlide
]

class DeckAST(BaseModel):
    title: str
    theme_name: str = "minimalist"
    slides: List[SlideUnion]
```

---

## 3. Word Doc & PDF AST (`app/schemas/document.py`)

```python
from typing import List, Literal, Union
from pydantic import BaseModel

class HeadingBlock(BaseModel):
    type: Literal["heading"] = "heading"
    level: Literal[1, 2, 3] = 2
    text: str

class ParagraphBlock(BaseModel):
    type: Literal["paragraph"] = "paragraph"
    text: str

class CalloutBlock(BaseModel):
    type: Literal["callout"] = "callout"
    title: str
    text: str
    tone: Literal["brand", "teal", "neutral"] = "brand"

class KpiMetric(BaseModel):
    value: str
    label: str

class KpiStripBlock(BaseModel):
    type: Literal["kpi_strip"] = "kpi_strip"
    metrics: List[KpiMetric]

class TableBlock(BaseModel):
    type: Literal["table"] = "table"
    headers: List[str]
    rows: List[List[str]]

DocBlock = Union[HeadingBlock, ParagraphBlock, CalloutBlock, KpiStripBlock, TableBlock]

class DocumentAST(BaseModel):
    kicker: str
    title: str
    subtitle: str = ""
    theme_name: str = "minimalist"
    blocks: List[DocBlock]
```

---

## 4. Excel Workbook AST (`app/schemas/sheet.py`)

```python
from typing import List, Literal, Union
from pydantic import BaseModel

class ColumnSpec(BaseModel):
    header: str
    width: int = 18
    format: Literal["text", "number", "currency_usd", "currency_ngn", "percent"] = "text"

class ChartSpec(BaseModel):
    type: Literal["bar", "line", "pie"] = "bar"
    title: str
    data_range: str  # e.g., "A1:D5"
    anchor: str      # e.g., "F2"

class WorksheetAST(BaseModel):
    name: str
    freeze_panes: str = "B2"
    columns: List[ColumnSpec]
    rows: List[List[Union[str, int, float]]]  # Supports live Excel formulas like "=SUM(B2:B10)"
    charts: List[ChartSpec] = []

class WorkbookAST(BaseModel):
    title: str
    theme_name: str = "minimalist"
    sheets: List[WorksheetAST]
```
