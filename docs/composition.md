# Composition APIs

All examples import the package stylesheet once. No consumer layout classes are required.
Responsive breakpoint values are `base`, `sm` (640px) and `lg` (1024px). Spacing tokens
are `none`, `xs`, `sm`, `md`, `lg`, `xl`; custom skins can replace their CSS variables.
Grid accepts 1, 2, 3, 4 or 6 columns, each with minmax(0, 1fr). Inline wraps by default.
Stack, Inline, Grid, Container and Text accept `asChild` to keep semantic caller markup.
Heading's `level` chooses document structure and `size` chooses appearance independently.

```tsx
import { Stack, Inline, Grid, Heading, Text, Prose } from '@teaspoonlabs/protocol-apds/composition'
import { Page, Button, ChoiceCard } from '@teaspoonlabs/protocol-apds'

<Page.Root>
  <Page.Body scroll inset="responsive" ref={scrollRef}>
    <Page.Center size="md">
      <Stack gap={{ base: 'md', lg: 'lg' }}>
        <Heading level={1} size="lg">Preferences</Heading>
        <Text tone="muted">Choose how you receive updates.</Text>
        <Grid columns={{ base: 1, sm: 2 }}>
          <ChoiceCard.Root type="single" value={plan} onValueChange={setPlan} aria-label="Delivery">
            <ChoiceCard.Item value="standard">
              <ChoiceCard.Leading>A</ChoiceCard.Leading>
              <ChoiceCard.Content>
                <ChoiceCard.Label>Standard</ChoiceCard.Label>
                <ChoiceCard.Description>Descriptions can wrap to multiple lines.</ChoiceCard.Description>
              </ChoiceCard.Content>
            </ChoiceCard.Item>
          </ChoiceCard.Root>
          <Prose><h2>Details</h2><p>Semantic content from your renderer.</p></Prose>
        </Grid>
        <Inline><Button variant="filled">Save</Button><Button variant="neutral">Cancel</Button></Inline>
      </Stack>
    </Page.Center>
  </Page.Body>
</Page.Root>
```

ChoiceCard multiple mode takes `value: string[]` and `onValueChange(next: string[])`.
Single mode takes a string (`''` for no initial selection), with Radix radio arrow-key
navigation. Multiple mode uses Radix checkbox semantics and ordinary Tab/Space operation.
Provide a group `aria-label` or `aria-labelledby`, and one Label per Item (or an explicit
accessible name). Description is optional; use one per Item, combine feedback text there.
Leading is decorative by default; put meaningful information in the Label/Description.
Items must not contain buttons, links or other interactive descendants. A feedback `tone`
is `default`, `success`, `danger` or `muted`; the app supplies its meaning and any textual
feedback. Disabled selection does not run callbacks. No scoring or application data enters APDS.

ActionTile has Root/Leading/Content/Label/Description slots for multiline actions. Its Root
is a native button by default, or `asChild` around an anchor. Avoid disabled anchors: use a
native disabled button when the action is unavailable.

```tsx
const notifications = useLocalToast()
<ToastProvider {...notifications}>
  <AppShell.Frame>
    <AppShell.TopNav>
      <Heading level={1} size="sm">Workspace</Heading>
      <AppShell.Navigation aria-label="Primary">
        <AppShell.NavItem asChild active><a href="/home">Home</a></AppShell.NavItem>
      </AppShell.Navigation>
    </AppShell.TopNav>
    <AppShell.Content>{/* Page.Root + Page.Body scroll */}</AppShell.Content>
    <AppShell.BottomBar aria-label="Primary mobile">
      <AppShell.NavItem active onClick={navigateHome}>Home</AppShell.NavItem>
    </AppShell.BottomBar>
    <ToastRegion />
  </AppShell.Frame>
</ToastProvider>
```

Frame is a column layout; existing AppShell.Provider/Root/Rail/Main remain the rail shell.
TopNav stays visible; Navigation shows at ≥640px; BottomBar shows below 640px. Both accept
arbitrary JSX, native landmark labels and native link/button semantics. Frame owns 100dvh;
Content owns remaining height; Page.Body scroll owns scrolling. BottomBar remains in flow,
adds safe-area padding and measures its actual height. ToastRegion/ToastViewport should be
**inside Frame** so its inherited `--apds-bottom-nav-inset` clears the bar. For external
portals, supply the corresponding offset. `--toast-bottom-offset` adds other consumer-owned
insets. The baseline external `ToastViewport toasts onDismiss` API still works; className,
style and DOM event props apply to its actual viewport.

`useToast()` exposes `{ state, actions }` from ToastProvider. `actions.push({ title,
description?, variant?, actionLabel?, onAction? }, { duration? })` returns an ID;
`dismiss(id)` removes it. `useLocalToast({ duration: 5000, limit: 5 })` is an optional local
backend. Region pauses expiry while hovered/focused. A duration of zero persists; action
toasts persist by default. A server-backed state/actions implementation can replace the
hook without replacing the viewport.

Settings.Section/Heading/Body/Row are JSX slots; use existing ToggleGroup/SegmentedControl,
Switch, Field or any appropriate public control inside rows. Labels and persistence stay
in the app. `DialogContent size="sm" | "md" | "lg"` caps widths at 460/720/960px, still
constrained to 92vw; md preserves the original default. `Progress tone="success"` adds
semantic presentation; `value` remains the Radix progress value. `SegmentedControl
width="responsive"` fills phone width and becomes content-width on larger screens.

For offline custom icons, keep your consumer-owned self-hosted subset and select its family:

```css
@font-face {
  font-family: 'App Symbols';
  src: url('./app-symbols.woff2') format('woff2');
  font-style: normal;
  font-weight: 350 400;
  font-display: swap;
}
:root { --apds-icon-font: 'App Symbols'; }
```

No `.material-symbols-outlined` override or network font request is required. The consumer
must subset every icon it uses, including icons used by composed APDS controls. This API
selects a font; it does not generate or validate the consumer's glyph inventory.
