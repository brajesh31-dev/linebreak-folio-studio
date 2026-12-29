# Linebreak Folio Studio

![Original Linebreak Folio cover](site/art/cover.svg)

A fictional editorial design collection and interactive, integer-width composition proof. It compares the ordinary greedy strategy with a dynamic-programming strategy that explicitly minimizes squared spare widths, except on the last line. This is original browser-native software, not a real font measurement or production typesetter.

## Contents
- [Live site](https://brajesh31-dev.github.io/linebreak-folio-studio/)
- [Specimen archive](site/work.html)
- [Composer](site/bench.html)
- [Model](docs/MODEL.md)
- [Design](docs/DESIGN.md)
- [Accessibility](docs/ACCESSIBILITY.md)
- [Testing](docs/TESTING.md)
- [Security](SECURITY.md)
- [Contributing](CONTRIBUTING.md)

## What the proof shows
Each of four fictional specimens contains twelve positive integer token widths. A column measure from 8 to 30 units is applied to both algorithms. A single unit separates adjacent tokens in a row. There are no actual letterforms involved: the bars are a discrete representation of the exact integers. Every token appears once, in the original order.

At default Cadence/12, greedy ends at tokens 2, 4, 7, 9, 11, 12 with a cost of 39. Optimal ends at 2, 4, 6, 9, 11, 12 with cost 31. The final line is excluded from cost in both cases. If costs match, later first break wins recursively. A better mathematical score does not establish that the result is universally superior typography.

## Interaction and history
Choose a study or follow an archive preset; the column slider changes the draft, not the applied rows. Apply commits; Undo restores one of at most 30 prior applied states; Reset returns to Cadence/12 and clears history. No local storage or personal information is used. A public host can independently log network requests.

```mermaid
flowchart LR
  A[Study and measure draft] --> B[Normalize]
  B --> C[Apply and history]
  C --> D[Greedy]
  C --> E[Dynamic program]
  D --> F[Actual strips and receipts]
  E --> F
```

## Development
Node 24 is used for the hosted test gate. Runtime is dependency-free, using local ES modules, HTML, CSS and SVG only. The isolated browser fixture serves the real Pages prefix, checks actual strips and history, verifies all local page artwork and detects document overflow or browser errors at four widths in both motion preferences.

```sh
npm test
npm install --no-save --no-package-lock --ignore-scripts --no-audit --no-fund playwright@1.62.1
CHROMIUM_PATH=/path/to/chrome npm run test:browser
```

The deterministic model fixture enumerates all 2,048 possible break masks for each of 92 curated settings, plus 92 small edge cases. It verifies the optimum independently, costs, ordering, bounds and transaction behavior. Hosted workflow results must be checked separately; source preparation does not imply a live deployment.

## Scope and provenance
The public Framer marketplace [Kern Folio](https://www.framer.com/marketplace/templates/kern-folio/) listing informed only the broad editorial hierarchy of a studio portfolio, archive and explanatory pages. No Framer project, source, media, text or exact visual composition was copied. The six SVGs, site copy, layout and algorithms are independently authored. No paid functionality, real client claims, licensing grant, external fonts, audio or tracking is provided.
