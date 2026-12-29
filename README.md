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

The deterministic model fixture enumerates all 2,048 possible break masks for each of 92 curated settings, plus 92 small edge cases. It verifies the optimum independently, costs, ordering, bounds and transaction behavior. The verified hosted and independent replay evidence is recorded below.

## Verified publication (2026-12-29)

Initial source commit [549d2e5](https://github.com/brajesh31-dev/linebreak-folio-studio/commit/549d2e5fdf9011d8f4d7b3cb9cb8379d0fadae9d) contains precisely 36 reviewed files, including six separately closed and validated `<url>` sitemap entries. The sitemap correction changed no destination or program behavior. A scope check paused the upload after 20 files; the full manifest and corrected XML were independently reconciled before publication resumed through the normal authorized connection.

[Pages run 52510697350](https://github.com/brajesh31-dev/linebreak-folio-studio/actions/runs/52510697350) passed both Node suites, the actual Chromium fixture at all eight viewport/motion combinations and verified artifact deployment. [CodeQL run 52510697499](https://github.com/brajesh31-dev/linebreak-folio-studio/actions/runs/52510697499) passed both analyses and uploaded results; the log confirms 4/4 JavaScript files and 2/2 Actions files extracted. A separate in-memory recursive enumeration validated 92 settings against 100,487 valid partitions, with 3,248 additional assertions including the 30-state history cap.

Independent live replay on the deployed site verified the actual default Cadence/12 costs 39 and 31 (gain 8) and exact distinct row ends; the first 5- and 3-unit bars measured approximately 253.11 and 151.88 CSS px in a 609.48 px strip, with one intervening grid track. Keyboard Home produced draft measure 8 while applied rows remained unchanged; Apply yielded costs 78 and 68 (gain 10) and greedy/optimized ending sequences 1,3,4,6,8,9,10,11,12 and 1,3,4,6,7,9,10,11,12. Undo restored Cadence/12. Register/12 measured costs 41 and 41; Reset restored the default and disabled Undo. The archive loaded all four study illustrations; its Interval link opened Interval/12 with costs 107 and 101. No document overflow or app-origin error was observed in the separate desktop replay.

At that checkpoint GitHub showed no open code scanning, dependency vulnerability, malware or secret scanning alerts; main was the sole branch and there were no open PRs or issues. This is dated evidence rather than a blanket security, typography or accessibility claim.

## Scope and provenance
The public Framer marketplace [Kern Folio](https://www.framer.com/marketplace/templates/kern-folio/) listing informed only the broad editorial hierarchy of a studio portfolio, archive and explanatory pages. No Framer project, source, media, text or exact visual composition was copied. The six SVGs, site copy, layout and algorithms are independently authored. No paid functionality, real client claims, licensing grant, external fonts, audio or tracking is provided.
