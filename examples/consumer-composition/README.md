# Packed consumer fixture

`App.tsx` is neutral, public example content, used in the separate Clase B clone. Copy it
into a disposable Vite consumer as `src/apds-validation.tsx`; provide a second HTML entry
`apds-validation.html` that mounts it. Its `./index.css` imports the consumer's ordinary
Tailwind/theme bridge and consumer-owned offline font face, selecting it via
`--apds-icon-font`. Install the `npm pack` tarball, not a source alias or symlink.

The fixture imports the real root and `/composition` public APIs. It intentionally uses no
className attributes or inline layout styles. Build both original app and neutral entry.
Run `node scripts/verify-consumer-composition.mjs /absolute/consumer/dist /absolute/output`
from APDS to assert the matrix, keyboard behavior, desktop dimensions, actual coarse-pointer
geometry, bottom-nav/toast clearance, and offline reload. The offline precache worker exists
only in the browser test route and never changes the app's PWA update strategy.
