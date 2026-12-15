# Consumer-driven APDS validation — 2026-12-15

Development used an isolated APDS checkout.
Branch: `fix/consumer-composition-frictions`.
Consumer clone: sibling `consumer`, pinned to Clase B `08c3c4d43129a645d2450d451334429db1e4ecc7` before local demo edits.
Canonical APDS and the release-v2 evidence checkout remain clean at their original revisions.
No push, release, publish, deployment, reset, history rewrite or active-lane edit was performed.

## Delivered decisions

See [all 22 friction classes](consumer-frictions.md) for exact pinned consumer source evidence,
existing replacements, domain boundaries and acceptance criteria. Public APIs and JSX are in
[the composition guide](composition.md), the lazy catalog demo, and the
[neutral consumer fixture](../examples/consumer-composition/App.tsx).

Implemented: responsive Stack/Inline/Grid/Container, Text/Heading/Prose, controlled Radix
ChoiceCard, ActionTile, 44px coarse-pointer control hit boxes, top/bottom navigation regions
with native semantics and measured toast inset, Page.Body scroll/ref/responsive inset,
Page.Center size, DialogContent size, Settings section slots, toast state/actions backend,
semantic Progress tone/value forwarding, responsive SegmentedControl width, and offline icon
font selection. Existing rail shell, modal layer, external ToastViewport and default sizing
APIs remain available. Root exports preserve ESM modules; `/composition` is a focused subpath.

Existing-component migrations are documented, not duplicated: Table, Separator, Alert, Card,
Banner, Progress mechanics, Accordion, ToggleGroup/SegmentedControl, ConfirmDialog, standard
Button actions and Stepper where the workflow is genuinely ordered. The APDS workbench's
settings helpers now use the shipped selector rather than hand-rolled keyboard behavior.

Deferred with exact next acceptance in F18/F19/F20/F22: a special segmented scrubber/question
map; Markdown parsing/streaming adapters; an icon-free stylesheet split; broader skin and
diagram contrast policy. Existing Button/Grid/Progress/Stepper, Prose and the font variable
already cover the proven generic portions. Scoring, domain hotkeys, chapter rules, reading
observers, 3D/camera alignment and PWA lifecycle remain application responsibilities.

## Build and interaction checks

- Baseline APDS: `npm test` — 65 tests passed; `npm run build`, `npm run build:lib` passed.
- Initial `npm ci` failed because baseline package-lock pinned vite-plugin-dts 5.1.2 while
  package.json declared ^4.5.4. `npm install --ignore-scripts --no-audit --no-fund` synchronized
  existing declarations; the repaired lock is its own commit. A subsequent `npm ci` passed.
- APDS final unit suite: `npm test` — **79 tests, 9 files passed**. Covers card keyboard/focus,
  disabled selection, controlled callback ownership, labels/descriptions, multi-checkbox Space,
  semantic elements, Page.Body ref, progress ARIA, settings arrows, dialog default width,
  confirm-over-dialog layering/focus return, old ToastViewport API, timer pause/expiry,
  bounded queue eviction and unmount cleanup.
- `npm run icons:check` — **174 glyphs verified**, no font payload expansion.
- `npm run build` — typecheck + workbench production build passed.
- `npm run build:lib` — preserved ESM, declarations and compiled CSS passed.
- `npm pack --pack-destination .. --json` — local artifact only; version stays 0.2.1.
- Disposable consumer installed that tarball using npm, without source aliases or symlinks.
  Original app built against the new package before migration. Original consumer suite:
  `npm test` — **100 tests, 10 files passed**; `npm run icons:check` — **141 ligatures verified**.
  Production app and the separate neutral multi-entry demo both built with the installed APIs.
- Existing chunk-size warnings remain in workbench/consumer builds; there are no new external
  dependencies. Rollup also reports existing dependency annotation warnings in Zod.

## Browser evidence

`node scripts/verify-workbench-regressions.mjs ../apds-baseline-dist ../apds-final-artifact-dist ../workbench-browser-results`
compares **64** baseline/candidate cases: actual existing chat/composer and the existing
240-record inventory table, light/dark × compact/comfortable × fine/coarse pointers ×
393×852 and 1440×900. It types a chat draft and exercises table search/sort. Zero settled
horizontal overflow and zero console/page errors. Desktop geometry is asserted identical.
Chromium's actual `(pointer: coarse)` media query is checked, rather than inferring touch
from viewport width. Results and PNGs are in sibling `workbench-browser-results/`.

| Compact context | Baseline fine | Final fine | Baseline coarse | Final coarse |
| --- | --- | --- | --- | --- |
| Chat edit / inventory row action | 21×21px | 21×21px | 32×32px | 44×44px |
| Inventory checkbox target | 18×18px | 18×18px | 18×18px | 44×44px |
| Inventory row height | 28px | 28px | 44px | 50.25px |

Touch rows may grow to fit their actual targets. Desktop dense rows and compact chat do not.
The neutral fixture's compact submit button stays 24.5px high with a fine pointer and grows
to 44px with a coarse pointer; icon buttons are 21×21px and 44×44px respectively.

`node scripts/verify-consumer-composition.mjs ../consumer/dist ../consumer-browser-results`
checks **16** combinations of light/dark, compact/comfortable, 393/1440px and fine/coarse
pointers, plus a real Chromium offline reload. It asserts one/two grid columns, nested
spacing isolation, wrapped long identifiers, radio arrows/disabled skipping, independent
checkbox state, modal Escape/focus return, no overflow/errors, responsive segment sizing,
and mobile body/toast clearance above navigation. At 393px the body ends at the bar's top
(790.125px) and the toast bottom is 772.625px; the toast clears it by 17.5px. Desktop responsive
segments shrink to 148.75px inside a 1008px Stack. Results and PNGs are in sibling
`consumer-browser-results/`. The neutral fixture has **zero className attributes** and no
inline layout styles.

Offline verification blocks external requests, measures a custom-family home ligature as
one 24px glyph, then reloads with Chromium network offline using a **test-only** precache
worker. This proves packaged composition/font independence from a CDN; it does not validate
or change Clase B's service-worker update lifecycle. The consumer's own @font-face remains
necessary; the font variable replaces the APDS class override.

Manual T3 preview inspection also checked desktop and phone layouts. Browser tabs and owned
static servers are closed after validation. Hardware cutout insets, physical-device behavior,
screen-reader speech output, WebGL camera interaction and a full throttled low-end perf suite
were not verified. Safe-area env declarations were inspected; headless insets are zero.

## Measured consumer reduction

An AST recount of the original 15 non-test tracked TSX files reproduces the audit's **409**
className attributes. The isolated DrillChoices migration removes all **5** of its styling
attributes, leaving **404** across those original files. The neutral fixture is excluded from
that denominator. This is intentionally a small real migration, not a claimed wholesale cleanup.
The consumer CSS shrinks from **26 to 23 lines**: its own offline font declaration stays, while
`.material-symbols-outlined` shadowing is replaced by one `--apds-icon-font` declaration.
No private questions or content were copied into APDS. The rest of the application's CSS,
reader, settings and domain logic remain a documented downstream migration, not an upstream fix.

## Payload and tree-shaking

The repository's `npm run bench -- bundle` compares immutable baseline and final production
builds. All measurements include the new lazy catalog demonstration and existing fonts.
Initial assets grow from approximately **176.0 to 178.3 KiB gzip** (about **+2.3 KiB**, 1.3%).
Total JS grows from 592.1 to about 596.0 KiB gzip; CSS from 17.8 to about 19.3 KiB gzip.
The self-hosted font files remain **64.2 KiB** with identical font assets.
The report's fetched/executed figures vary with idle preload and are not a controlled
first-paint latency claim; no performance win is inferred from them.

`node scripts/verify-public-imports.mjs ../consumer ../tree-shaking.json` smoke builds import the actual root barrel and `/composition` entry:
Button alone is **3,144 bytes gzip**; Grid+Text is **4,392 bytes gzip** through either entry
(one JS chunk, React runtime external). Both exclude ECharts, TanStack Table, react-hook-form,
Zod, DayPicker and cmdk modules. Sibling `tree-shaking.json` and `final-bundle-evidence/`
contain the raw measurements. The package remains side-effect-free ESM apart from CSS.

## Artifact identity

Packed artifact: sibling `teaspoonlabs-protocol-apds-0.2.1.tgz`.
SHA-256: `d91f7f8fbb2604a96e307ffa516cad7dc9a88306f9aeb0ef9206e8e67e033d65`.
It was built from library-source head `1de4909d34ae76893bd0965baa77e4c7f457ddea`.
Documentation and reusable validation runners are committed afterward; no library source changed.

## Local review history


All source changes are granular local commits (full SHAs):

- `ffb1fdee7e53343ed2bca50dc01d770744580348` — fix(build): synchronize lockfile with declared dependencies
- `77b2f2d04e79b4bf5f6ea56cb9894df15ba0c2fa` — feat(composition): add responsive layout and semantic typography primitives
- `bd29e798b73dfbace823f256e71cf53c19c30ac4` — feat(selection): compose accessible choice cards and action tiles
- `7a66a6fecdb316e228da8e121a63a678a7df20e8` — fix(controls): meet coarse-pointer targets and support stretching segments
- `9f93b3ca707519ba2f8b1cd6c787dda65911c5ae` — fix(patterns): complete page scrolling, dialog sizes and semantic progress
- `8312fc817f184ad639c36cac3a2c4b82f3965516` — feat(shell): compose top and bottom navigation with inset-aware toasts
- `e3e7de7fa8a521cf5aba376a29a3573ae4a19730` — feat(settings): expose section slots and reuse keyboard-accessible selectors
- `ad3f58eba40963e880e6d9651099bf4f9871a040` — docs(catalog): demonstrate reusable composition and verify consumer patterns
- `4a9b6b815a1c93ef069e03a90ed02d988285ec19` — fix(composition): isolate nested responsive tokens and size segments by content
- `b280a069b29b142561317c5b0a1f33f1a5e97947` — fix(selection): keep rapid arrow navigation and controlled selection aligned
- `7f7db1e23d63ecce7792004fd945b94580b7bb62` — fix(touch): enlarge coarse hit boxes while retaining compact desktop artwork
- `e8772d15f81a8f7e79338e34a0c943e5e0f8145e` — test(controls): verify external selection ownership and short touch segments
- `1de4909d34ae76893bd0965baa77e4c7f457ddea` — fix(selection): keep large selected cards on quiet tonal surfaces

The final documentation/validation commit is discoverable with `git log -1`; it does not alter the validated library source.
