# Google Sheets layout standard

Version: 1
Applies from: 2026-12-21

Rule history: first written 2026-12-21 (commit 8c5253a, the vendored xlsx skill and spreadsheet rules), replaced the same night at 00:52 by commit e4c9def and revised at 00:56 and 00:57; those changes are folded into this first version. What it governs is a Google Sheet, which git cannot date: the sweep below cannot see it, so the sheet itself is named by hand when this rule changes.

For any agent that builds or restyles a Google Sheet in this repo. The vendored
[../skills/xlsx/SKILL.md](../skills/xlsx/SKILL.md) is the reference for `.xlsx` build, formulas
and recalc, and its own description says it does not cover a Google Sheets job. This file is the
reference for the page: widths, freeze, header, columns, formats, ticks.

Every number here is either measured on a real sheet or computed from the 1,280 px reference
window. Do not round a number away. If a rule does not fit the job, change the number here
first, and say why in the commit.

## 1. The width budget

The reference window is 1,280 px wide. The grid starts 40 px in (the row-number gutter) and
loses about 15 px to the vertical scrollbar, so roughly 1,225 px of columns is visible.
**A table's columns must total 1,150 px or less.** Sum the widths before you set them, and put
the sum in the commit or the report.

Widths in pixels (`DimensionProperties.size` is px in the Sheets API):

| Column | Width | Rule |
| --- | --- | --- |
| Item, name, label | 240-260 | one line at 9-10 pt; a 2-line cell needs a 30 px row |
| Status, select, short tag | 90-100 | one of a fixed set of words |
| Qty | 50-60 | an integer, nothing else |
| Tick (checkbox) | 45-55 | |
| Number (weight, cost, count) | 70-80 | right-aligned |
| Date | 90-110 | `ddd d mmm` |
| Notes, reason, "what it decides" | 280-360 | **hard cap 360** |

The notes column is capped at 360 px so it cannot push the last column past the window edge. A
note that needs more than 360 px is not a note: the cell carries one sentence and a link, and
the rest lives in a File.

## 2. What freezes

- Freeze rows 1 through the **header row** and stop there: `frozenRowCount` equals the header
  row's index. The column names must never scroll away. A sheet that freezes its title block
  and lets the header scroll is the defect this rule exists for.
- The frozen block stays **180 px or less**. Row heights: title 28, subtitle 16, each KPI row
  22, header 34, so a title, a subtitle, four KPI rows and a header come to 166 px. At 180 px
  the strip is a quarter of a 720 px window; more than that and the reader is scrolling inside
  the frozen area.
- A banner is at most two rows of 36 px, and only in the title block. Anything longer belongs
  below the header: the frozen strip is for the title, the KPI figures and the column names.
- Freeze the first column only when the table is wider than the window. A table that fits does
  not need a frozen column.

## 3. One table per tab, one header row

- A **list** sheet (one you filter, sort or tick) holds exactly one table and one header row.
- A second table on a list sheet gets its own tab. Validation and filters run over a whole
  column, so a second table either joins the filter or drags the tick column into itself.
- **Instead of a second header row**, pick one:
  - the block needs different column meanings: give it its own tab;
  - it is a note, not a table: no header, no tick, the label in A and the sentence beside it;
  - the tab is a report or a plan read top to bottom: blocks may stack, but each block carries
    its own single header row directly above it, one blank row between blocks, and no block
    inherits the header above it.
- A heading row above a header row ("OPEN CHECKS", "MONEY") is allowed only as the tab's own
  title. Otherwise the tab name is the heading.

## 4. Header, rows, banding, tint

- Header row: fill `#F2F4F7`, bold 10 pt, bottom rule 1 px `#D0D7DE`, 34 px tall. Text
  columns left-aligned, number columns right-aligned. Units in the header, never in the cell.
- Row 1 title: 14 pt bold, 28 px. Row 2 subtitle: 9 pt `#5B6470`, 16 px, one line.
- Item rows 22 px for a single line. A row grows only to fit a wrapped cell, never for air.
  Section divider rows 22 px, one line: bold 9 pt, fill `#F2F4F7`, the words in A, B to the last
  column empty, **no tick**.
- Banding is off on a sheet with section rows. If used, one stripe per row in `#FAFBFC`, never
  across a divider.
- A tint means exactly one thing and covers every row with that meaning. Allowed: section rows
  (`#F2F4F7`), and the status cell of rows that need action (`#F3F0E9`) with the legend naming
  it. Not allowed: full-row fills, KPI tiles, a header, alternating stripes.
- An existing sheet keeps its look only where it does not break sections 1 to 7. Geometry,
  freeze, header and tint are fixed even in a sheet that already has a style.

## 5. Number formats, column by column

- Qty and counts: `0`. A zero renders as `0`.
- Weight (g) and money in a line item: `#,##0;-#,##0;"-"`. Zero renders as `-`, per the palette
  rule. The currency symbol lives in the header (`Cost (₹)`); never in the format, never typed
  into a cell.
- Money in a KPI: `#,##0`, with the unit in the label.
- A count of something the reader must act on renders `0`, not `-`: "Packed -" reads as no
  data, "Packed 0" reads as nothing done. Counts take `0`; money and weight take `-`.
- Qty is a number. "1 lot" and "about 6,000" are notes; the cell holds `1`, the words go to the
  notes column.
- Dates: `ddd d mmm`, stored as a date.

## 6. A summary figure names what it sums

- Every KPI cell names its members in the label: "Total carried (g) - bag plus body", "In the
  bag (g), rows 19-59".
- A total that leaves rows out may not sit unlabelled beside one that includes them. Either
  the label names the exclusion ("Headroom (g) - target minus carried") or the figure goes. A
  headroom number that ignores the weight on the reader's body is how a 50 g margin came to be
  reported as 2,520 g.
- The KPI strip repeats a pair: the label in one cell, the value in the next, right-aligned,
  two pairs to a row at most. In a seven-column table that is label in A, value in B, label
  merged across C to E, value in F. Every value is a formula, and an assumption (a target, a
  cap) gets its own labelled cell that the formula points at, never a literal.

## 7. Tick columns and validation

- A tick column goes on item rows only: one validation range per contiguous run of item rows,
  because a validation range cannot skip a row inside itself.
- Never on a header, a section divider, a total or a note row. Clear the cell when a layout
  moves: a leftover `FALSE` in a divider is the signature of a range painted over the whole
  column.
- Every tick column rolls up in at least one cell (`=COUNTIF(range,TRUE)`), so ticking
  something changes a figure the reader can see.
- The header says what the tick means ("Packed"), and a legend line at the bottom of the table
  says how to use it.

## 8. Before you call it done

1. Sum the column widths: 1,150 px or less.
2. Count the header rows: one per table.
3. Look at every divider row for a value in the tick column.
4. Read every KPI label out loud. Does it name what it sums?
5. Screenshot at 1,280 px and at 390 px, and look at both before reporting.

## Where these numbers come from

- The 1,280 px window, the 40 px gutter and the clipping at x=1,001 px: measured on the
  Kheerganga packing sheet on 20-21 Dec 2026 (`Packing!H9:H59` ran off the right edge in a
  1,280 px window).
- The rebuilt Kheerganga sheet measures A to G at 971 px, ending at x=1,012 in a 1,280 px
  window, so the whole table is on screen with the next two columns spare (measured 21 Dec
  2026). Its Plan tab freezes to row 7 at 180 px: title 28, subtitle 16, two banner rows at 36,
  a blank row at 8, a heading row at 22 and the header at 34.
- Column widths: the fix list in the critique of that sheet (item 260, status 95, qty 60, tick
  55, number 75, notes 360), which totals 980 px for a seven-column list.
- Freeze and header treatment: Google's tables guidance,
  https://support.google.com/docs/answer/14239833. A table carries a header row, a column type
  per column and one filter, which is why a second table on the tab breaks it.
- Zero rendering and the four format sections: https://support.google.com/docs/answer/56470
  ("up to 4 parts separated by semicolons: positive;negative;zero;non-numeric").
- Right-aligned numbers, one highlight colour with a meaning, no decorative fills: IBCS, now
  ISO 24896. IBCS also forbids banded rows, which is why banding is off by default here.
- Palette values: section 4 of this file, the owner's standing instruction of no bright
  colours.
