# 12bitstore — Design System

> Implementation-ready, token-driven UI guidance for the 12bitstore e-commerce storefront.
> Target: WCAG 2.2 AA. Tone: concise, confident, implementation-focused.

---

## 1. Context and goals

**Design intent:** A structured, tokenized, content-first dark storefront where a compact Kanit type scale and a single red accent guide shoppers to product, price, and action — delivered through repeatable components that are keyboard-first and AA-accessible by default.

**Surface and audience**

- Product/brand: 12bitstore · URL: https://12bitstore.com/
- Audience: online shoppers and consumers (returning and first-time)
- Surface: e-commerce storefront (home, category/PLP, product/PDP, cart, checkout)

**Goals**

1. **Consistency** — every screen renders from the same tokens and state rules; no local visual exceptions.
2. **Accessibility** — every interactive component is operable by keyboard, pointer, and touch and passes WCAG 2.2 AA.
3. **Fast delivery** — components are spec'd once, with states, edge cases, and acceptance criteria that can be implemented and QA'd without re-litigating design.

**How to use this document**

- Implementers read §2 (tokens) first, then §3 (components), then verify against §4–§7.
- "Must" statements are non-negotiable gates. "Should" statements are strong recommendations.
- Component code must reference semantic tokens only (never raw values). Raw values appear only in the token definitions in §2.

---

## 2. Design tokens and foundations

### 2.1 Typography

| Token | Value | Weight | Line height | Usage |
|---|---|---|---|---|
| `font.family.primary` | Kanit | — | — | All text |
| `font.family.stack` | Kanit, sans-serif, sans-serif | — | — | Fallback stack |
| `font.size.xs` | 10px | 400 | 16px | Captions, meta, legal |
| `font.size.sm` | 10.5px | 400 | 16px | Secondary meta, tags |
| `font.size.md` | 12px | 400 | 18px | List text, labels, body-small |
| `font.size.lg` | 13px | 400 | 20px | Body text, descriptions |
| `font.size.xl` | 13.5px | 500 | 20px | Emphasized body, prices |
| `font.size.2xl` | 16px | 600 | 24px | Section headings, card titles |
| `font.size.3xl` | 20px | 600 | 28px | Page titles, hero |
| `font.size.base` | 16px | 400 | 24px | Default body reading size |
| `font.weight.base` | 400 | — | — | Default weight |
| `font.weight.medium` | 500 | — | — | Interactive labels, emphasis |
| `font.weight.semibold` | 600 | — | — | Headings, prices, strong emphasis |
| `font.lineHeight.base` | 24px | — | — | Default line height |

**Typography rules**

- Text must use `font.family.stack`; do not set a different family anywhere.
- Sizes must come only from the `font.size.*` scale. Do not introduce raw px/rem.
- Line heights must come from the tier's line-height value; do not override per-component.
- `font.size.base` (16px) is the body reading token. `font.size.2xl` also resolves to 16px but is a semantic heading tier and may carry `font.weight.semibold`. Do not remap either token's value locally.
- Emphasis must use weight or case, never color alone (see §4.3).
- Long text must truncate (single-line ellipsis) or clamp (max 2–3 lines) using the tier's line height; do not clip mid-glyph.

### 2.2 Color

Semantic tokens are the only references allowed in component guidance.

| Token | Value | Role |
|---|---|---|
| `color.text.primary` | #ffffff | Primary text, headings, icons |
| `color.text.secondary` | #c20000 | Brand/action accent, sale, destructive emphasis |
| `color.text.tertiary` | #a3a3a3 | Secondary text, meta, hints |
| `color.text.inverse` | #f5f5f5 | Text on raised/overlay surfaces |
| `color.surface.base` | #000000 | Page background |
| `color.surface.raised` | #0c0c0d | Cards, panels, inputs, menus |
| `color.border.default` | oklch(1 0 0 / 0.1) | Default 1px borders and dividers |
| `color.focus.ring` | oklab(0.552 0.00439355 -0.015385 / 0.5) | Keyboard focus indicator |

**Contrast constraints (WCAG 2.2 AA)**

| Pairing | Contrast | Allowed usage |
|---|---|---|
| `color.text.primary` on `color.surface.base` | ≈ 21:1 | All text and icons |
| `color.text.primary` on `color.surface.raised` | ≈ 19.7:1 | All text and icons |
| `color.text.tertiary` on `color.surface.base` / `raised` | ≈ 8:1 | Normal text (passes AA and AAA) |
| `color.text.inverse` on `color.surface.raised` | ≈ 19:1 | Text on raised/overlay surfaces |
| `color.text.secondary` on `color.surface.base` / `raised` | ≈ 3.3:1 | **Large text only** (≥24px regular or ≥18.66px bold). Never normal-size text. |

**Color rules**

- `color.text.secondary` (#c20000) must only be used for large text (see table) or as a decorative accent that is not the sole carrier of meaning. Price or "sale" semantics must always include a non-color cue (e.g., strikethrough, "Sale" label, percentage).
- Disabled content must use `color.text.tertiary` on `color.surface.raised` (never a lower-opacity white) so disabled text stays ≥4.5:1.
- Borders must use `color.border.default`. Do not approximate it with arbitrary alpha whites.
- Focus indicators must use `color.focus.ring` (§4.2).

### 2.3 Spacing

| Token | Value | Usage |
|---|---|---|
| `space.1` | 4px | Icon-to-label gap, micro gaps |
| `space.2` | 6px | Tight internal gaps, badge padding |
| `space.3` | 8px | List item gaps, field gaps |
| `space.4` | 12px | Card padding, control padding |
| `space.5` | 14px | Button padding, section-internal gaps |
| `space.6` | 16px | Card gutters, column gaps |
| `space.7` | 18px | Block spacing between groups |
| `space.8` | 64px | Section-level vertical rhythm only |

**Spacing rules**

- Use only `space.*` tokens. No raw px margins/padding in components.
- `space.8` (64px) is a macro/section token — it must only separate major page sections, never inline element gaps.
- Touch targets must use spacing that yields ≥44×44px hit areas (§4.4).

### 2.4 Radius, shadow, motion

| Token | Value | Usage |
|---|---|---|
| `radius.xs` | 8px | Inputs, small controls |
| `radius.sm` | 10px | Cards, menus, toasts |
| `radius.md` | 16px | Large panels, modals |
| `radius.lg` | 33554400px | Pill radius (badges, chips, toggles, fully-rounded buttons) |

| Shadow | Value | Usage |
|---|---|---|
| `shadow.1` | rgba(0,0,0,0.5) 0px 2px 8px -2px | Card resting elevation |
| `shadow.2` | rgba(0,0,0,0.5) 0px 1px 3px 0px, rgba(0,0,0,0.3) 0px 1px 2px 0px | Compact elements |
| `shadow.3` | inset white/black composite | Controls with inset depth |
| `shadow.4` | layered subtle | Floating surfaces, popovers |

| Motion | Value | Usage |
|---|---|---|
| `motion.duration.instant` | 150ms | Micro state feedback (hover color, press) |
| `motion.duration.fast` | 180ms | Toggles, accordions, drawer |
| `motion.duration.normal` | 200ms | Modals, panels, page transitions |

**Radius/shadow/motion rules**

- `radius.lg` is the pill token: use it for anything that must be fully rounded regardless of size.
- Use the shadow token matching the element's elevation role; do not hand-write shadows.
- All motion must honor `prefers-reduced-motion: reduce` — when set, durations must resolve to 0ms and transform-based entrances must be disabled.
- Note: `motion.duration.instant` is 150ms, the shortest available step; it is not a literal zero. For true no-motion, rely on the reduced-motion override.

---

## 3. Component-level rules

### 3.0 Shared state contract

Every interactive component must implement these states with the following token mappings.

| State | Required visual/behavior |
|---|---|
| **Default** | `color.text.primary` on `color.surface.raised`; `color.border.default`; `radius` per component |
| **Hover** | `color.surface.raised` lightened via a consistent elevation step (do not use raw alpha); pointer cursor |
| **Focus-visible** | `color.focus.ring` outline, 2px, 2px offset, visible against adjacent surface (§4.2) |
| **Active** | `motion.duration.instant` press: scale 0.98 (touch/pointer) or background step; visible state change |
| **Disabled** | `color.text.tertiary` text; `color.border.default`; `cursor: not-allowed`; removed from tab order unless `aria-disabled` used for discoverability |
| **Loading** | Inline spinner (SVG, `aria-hidden`) replacing or preceding the label; `aria-busy="true"`; action disabled during load; label should stay present when space allows |
| **Error** | Error text `color.text.secondary` at ≥ `font.size.lg` (see §4.3 contrast rule) or a size that passes 4.5:1 via a token pair; icon + text; linked via `aria-describedby` |

---

### 3.1 Buttons — density: 16 per page

**Anatomy:** label (required, descriptive) · optional leading icon · optional trailing chevron · loading spinner slot.

**Variants**

| Variant | Background | Text | Border | Primary use |
|---|---|---|---|---|
| Primary | `color.text.secondary` (#c20000) with white `color.text.inverse` label | — | `radius.sm` | Main CTA (Add to cart, Buy now) |
| Secondary | `color.surface.raised` | `color.text.primary` | `color.border.default` | Secondary actions |
| Ghost | transparent | `color.text.primary` | none | Inline/low-emphasis actions |
| Destructive | `color.text.secondary` outline or soft fill | `color.text.secondary` | `color.border.default` | Remove, delete |
| Icon-only | `color.surface.raised` | `color.text.primary` | `color.border.default` | Compact controls (must carry `aria-label`) |

**States:** all seven from §3.0. Primary loading keeps the white label color and swaps icon for spinner; never render a blank button while loading.

**Spacing & type**

- Padding: `space.5` horizontal, `space.3` vertical; label `font.size.lg`, `font.weight.medium`.
- Gap between label and icon: `space.1`.

**Interactions**

- **Keyboard:** `Enter` and `Space` activate. `Space` must not activate on keyup-scroll; prevent default scroll on Space.
- **Pointer:** hover/active states from §3.0.
- **Touch:** minimum hit area 44×44px even when visual size is smaller (expand the tap target, not the visual).

**Edge cases**

- Long labels: single-line ellipsis at the component width; never wrap a primary CTA to two lines.
- Icon-only buttons must have a descriptive `aria-label` (e.g., "Remove item", not "X").
- Disabled destructive buttons still show the label; do not hide meaning.

**Accessibility acceptance criteria (§4):** A1, A2, A3, A4, A6.

---

### 3.2 Links — density: 18 per page

**Anatomy:** text label (required) · optional external icon · focus ring.

**Variants**

| Variant | Style | Use |
|---|---|---|
| Inline | `color.text.secondary` (large/emphasized only per §2.2) or `color.text.primary` with underline; underline on hover | In-paragraph links |
| Standalone | `color.text.primary`, underlined, `font.size.lg` | Product links, "View all" |
| Nav | `color.text.primary`, no underline; `aria-current` when active | Header/footer nav |

**States:** default, hover (underline/color step), focus-visible (ring), active, disabled (only when the target is truly unavailable), visited should be visually consistent with default unless a product decision requires otherwise. Links do not use "loading" or "error" states except when the link itself triggers an action (then it must follow §3.1 loading rules).

**Interactions**

- **Keyboard:** `Enter` follows. Focus must be visible (§4.2).
- **Pointer:** cursor pointer; hover must not rely on color alone (underline is the cue).
- **Touch:** target ≥44×44px; underline cue present by default (no hover dependency on touch).

**Edge cases**

- External links must append an external-link icon and include the domain or "opens in new tab" in the accessible name.
- Long URLs must use descriptive link text, never the raw URL as the visible label.
- A link must be distinguishable from body text by more than color (underline or icon).

**Accessibility acceptance criteria:** A1, A2, A3, A5, A8.

---

### 3.3 Cards — density: 24 per page

**Anatomy:** media region (image/placeholder) · body (title, meta, price) · action region (button/link) · optional badge · loading skeleton · error/empty state.

**Variants**

| Variant | Purpose |
|---|---|
| Product card | Image, title, price, rating, quick-add |
| Action card | Icon, title, description, CTA |
| Media card | Full-bleed image with overlay title |

**States**

- **Default:** `color.surface.raised`, `color.border.default`, `radius.sm`, `shadow.1`.
- **Hover:** `shadow.1` → `shadow.4`; optional subtle lift (translateY -2px, `motion.duration.instant`).
- **Focus-visible:** ring on the focusable element (link/button), not just a card outline.
- **Loading:** skeleton blocks (image + 2 title lines + price) with shimmer; `aria-busy` on the grid region.
- **Error:** broken-image fallback (neutral `color.surface.raised` + alt text); if the whole card fails, show a compact error card with a retry action.

**Interactions**

- **Keyboard:** the card's primary target (whole-card link or nested link/button) must be focusable; nested interactive elements must each be individually focusable. Do not make the entire card a single `<button>` if it contains other interactive children.
- **Pointer:** hover elevation; click target = interactive child.
- **Touch:** tap the interactive child; ensure 44×44px targets.

**Image & content rules**

- Images must use a consistent aspect ratio (define per template, e.g., 1:1) and `object-fit: cover`.
- Every image must have meaningful `alt` text, or `alt=""` if purely decorative; product images must name the product.
- Titles truncate to 2 lines (clamp), prices never truncate.
- Long product names must not push layout; use line-clamp and keep the price row fixed.

**Empty state:** when a grid has no results, render the empty-state pattern (§3.7) instead of an empty area.

**Accessibility acceptance criteria:** A1, A2, A3, A4, A6, A7, A9.

---

### 3.4 Lists — density: 8 per page

**Anatomy:** list container · list items (leading icon/thumb · primary text · secondary text · trailing action) · optional dividers.

**Variants**

| Variant | Use |
|---|---|
| Default | Static rows of content |
| Selectable | Single/multi select with radio/checkbox semantics |
| Meta rows | Label/value pairs (specs, order details) |

**States:** default, hover, focus-visible (item is focusable only when interactive), active/selected (`color.focus.ring` or a `color.surface.raised` step + check indicator), disabled, empty.

**Interactions**

- **Keyboard:** for selectable lists, `Arrow Up/Down` moves focus, `Home/End` jumps, `Space` selects, `Enter` activates. `role="listbox"`/`option` with `aria-selected`, or native radio/checkbox groups.
- **Pointer:** hover highlight; click selects/activates.
- **Touch:** row tap target ≥44px tall.

**Edge cases**

- Long secondary text truncates to one line with ellipsis; primary text may wrap to 2 lines.
- Empty state must appear when the list is empty (§3.7).
- Dividers must use `color.border.default`.

**Accessibility acceptance criteria:** A1, A2, A3, A4, A9, A10.

---

### 3.5 Navigation — density: 2 per page

**Anatomy:** header nav (brand · links · cart/search) · tabs · breadcrumb · pagination.

**Variants & states**

- **Header nav:** links use the Nav link variant; the active item must set `aria-current="page"` and a visible non-color cue (underline). Mobile must collapse into a menu button with `aria-expanded`.
- **Tabs:** `role="tablist"`/`tab`/`tabpanel`, `aria-selected`, arrow-key navigation per WAI-ARIA tab pattern.
- **Breadcrumb:** `nav` with `aria-label="Breadcrumb"`; current page marked `aria-current="page"`; separators `aria-hidden`.
- **Pagination:** `nav` with `aria-label="Pagination"`; current page `aria-current="page"`; prev/next have descriptive labels ("Go to page 2", not "›").

**Interactions**

- **Keyboard:** all nav targets focusable; tabs use arrows + `Home/End`; pagination uses Tab order.
- **Pointer/touch:** 44×44px targets; active states per §3.2/§3.1.

**Edge cases**

- Overflow: collapse non-primary nav links behind the mobile menu; never overflow the viewport horizontally.
- Two navigation regions per page maximum (header + one secondary) to match density expectations.

**Accessibility acceptance criteria:** A1, A2, A3, A5, A8, A10.

---

### 3.6 Form controls (search, text input, select, checkbox, radio, quantity stepper)

**Anatomy:** visible label (required) · control · helper/error text · focus ring.

**States:** default, hover, focus-visible (ring), active, disabled, loading (submit-only), error (invalid).

**Rules**

- Every control must have a visible label; placeholders must never replace labels.
- Error state must show inline error text (icon + message) linked with `aria-describedby` and set `aria-invalid="true"`.
- Required fields must use a visible indicator plus `required`/`aria-required`, not color alone.
- Checkbox/radio must be native inputs or implement the ARIA pattern with correct `checked`/`aria-checked` and arrow-key navigation.
- Quantity stepper must have "Decrease quantity" and "Increase quantity" accessible labels and keep the numeric value announced.

**Interactions:** keyboard (`Tab`, arrows for select/stepper, `Space` for checkbox), pointer, touch (44×44px, `space.4` padding on inputs, `radius.xs`).

**Edge cases:** long values scroll within the input; error text wraps without shifting layout (reserve the helper row).

**Accessibility acceptance criteria:** A1, A2, A3, A4, A6, A11.

---

### 3.7 Feedback & status (badge, price, rating, toast, error/success message, skeleton, empty state)

| Pattern | Rules |
|---|---|
| Badge | `radius.lg` pill, `font.size.xs`/`sm`, text on `color.surface.raised`; meaning must include a non-color cue (icon or text). |
| Price | `font.size.xl`/`2xl`, `font.weight.semibold`, `color.text.primary`; sale price uses `color.text.secondary` only at large size (§2.2) plus a strikethrough original and/or "Sale" label. |
| Rating | Icon + numeric value; `aria-label` like "Rated 4.5 out of 5"; never icons alone. |
| Toast | `role="status"` (info/success) or `role="alert"` (error), `aria-live`, auto-dismiss should be ≥4s with a visible countdown; action to dismiss. |
| Inline error/success | Error `color.text.secondary` + icon; success `color.text.primary` + check icon; linked to the control via `aria-describedby`. |
| Skeleton | Shimmer blocks matching real layout; `aria-busy` on the container; must not be focusable. |
| Empty state | Icon + title + one-sentence instruction + optional action; must be inside the container it represents. |

**Accessibility acceptance criteria:** A1, A3, A6, A7, A9.

---

## 4. Accessibility requirements and testable acceptance criteria

Target: WCAG 2.2 AA. Each criterion is verifiable.

- **A1 — Keyboard operability.** *PASS if* every interactive element is reachable and operable with Tab/Shift+Tab and the component's documented keys, and no keyboard trap exists. *FAIL if* any action is mouse-only.
- **A2 — Visible focus.** *PASS if* `:focus-visible` shows a ≥2px `color.focus.ring` indicator with ≥3:1 contrast against the adjacent `color.surface.base`/`raised`. *FAIL if* focus is suppressed (`outline: none` without replacement).
- **A3 — Contrast.** *PASS if* all normal text meets 4.5:1 and all large text meets 3:1 on its surface, per the §2.2 table. *FAIL if* `color.text.secondary` is used at normal text sizes.
- **A4 — Target size.** *PASS if* all pointer/touch targets are ≥44×44px (24px minimum per WCAG 2.2 with adequate spacing). *FAIL if* an icon-only control is <24px with no spacing exception.
- **A5 — Link identification.** *PASS if* links are distinguishable by more than color (underline or icon). *FAIL if* links rely on hover color only.
- **A6 — Labels & names.** *PASS if* every control has a programmatic accessible name (visible label, `aria-label`, or descriptive text). *FAIL if* placeholders serve as labels or icon buttons lack names.
- **A7 — Image text alternatives.** *PASS if* informative images have meaningful `alt` and decorative images have `alt=""`. *FAIL if* product images have empty or filename alt text.
- **A8 — Current location.** *PASS if* the current nav item, tab, page, or breadcrumb step sets `aria-current`. *FAIL if* active state is color-only.
- **A9 — Status & empty states.** *PASS if* toasts/errors use `role="status"`/`alert` + `aria-live`, and empty/loading states are announced via `aria-busy` or visible text. *FAIL if* dynamic updates are silent.
- **A10 — Semantic structure.** *PASS if* lists, nav, tabs, and tables use correct semantics/roles with the WAI-ARIA authoring pattern. *FAIL if* `div role="button"` replaces a native button without full behavior.
- **A11 — Forms.** *PASS if* errors set `aria-invalid` + `aria-describedby` and required fields use `required`/`aria-required`. *FAIL if* validation errors are color-only or unattached.

---

## 5. Content and tone standards

**Tone:** concise, confident, implementation-focused. Prefer verbs and outcomes over vague nouns.

**Labels**

- Buttons/links must state the outcome: "Add to cart", "Checkout", "View all products".
- Must not use ambiguous labels: "Click here", "Submit", "OK", "More", "Learn more".

| ✅ Do | ❌ Don't |
|---|---|
| "Add to cart" | "Submit" |
| "Remove item" | "X" |
| "Go to page 2" | "›" |
| "Search products" | "Search" (placeholder-only) |

**Error messages**

- Must say what happened and how to recover: "We couldn't process your payment. Check your card details and try again."
- Must not expose raw codes alone: avoid "Error 500" without guidance.

**Empty states**

- Icon + "No results for 'sneakers'" + "Try a different search or browse categories" + optional action.

**Numbers, price, currency**

- Prices use the store currency symbol and 2 decimals; sale prices show original (strikethrough) + sale value and a non-color "Sale" cue.
- Large numbers use locale separators. Never truncate prices.

---

## 6. Anti-patterns and prohibited implementations

- ❌ Raw hex/px in component code — use semantic tokens only.
- ❌ `outline: none` or hidden focus indicators.
- ❌ `color.text.secondary` at normal text sizes (fails 4.5:1).
- ❌ Disabled text via reduced-opacity white (use `color.text.tertiary`).
- ❌ Placeholders as labels; icon-only buttons without accessible names.
- ❌ `div`/`span` with `onClick` acting as buttons, links, or listboxes.
- ❌ One-off spacing, typography, or radius values.
- ❌ Color-only state indication (active, selected, error, sale).
- ❌ Whole-card `<button>` wrapping nested interactive elements.
- ❌ Auto-dismissing error toasts (errors must persist until acknowledged).
- ❌ Motion that ignores `prefers-reduced-motion`.

---

## 7. QA checklist

**Tokens**

- [ ] All component code references `font.*`, `color.*`, `space.*`, `radius.*`, `shadow.*`, `motion.*` tokens only.
- [ ] No raw hex values appear outside §2 definitions.
- [ ] `space.8` used only for section-level rhythm.

**States**

- [ ] Every interactive component implements default, hover, focus-visible, active, disabled.
- [ ] Buttons/actions implement loading (with `aria-busy`) and error where applicable.

**Keyboard / pointer / touch**

- [ ] Tab order is logical; every action is keyboard-operable (A1).
- [ ] Focus-visible ring is visible and ≥3:1 (A2).
- [ ] Touch targets ≥44×44px (A4).
- [ ] Tabs, lists, and menus follow WAI-ARIA patterns (A10).

**Content & a11y**

- [ ] Contrast passes per §2.2 (A3); `color.text.secondary` is large-text only.
- [ ] Links distinguishable beyond color (A5); labels descriptive (A6).
- [ ] Images have correct `alt` (A7); `aria-current` set on active nav (A8).
- [ ] Dynamic updates announced via `aria-live`/`role=status|alert` (A9).
- [ ] Forms set `aria-invalid`/`aria-describedby`/`required` (A11).

**Edge cases**

- [ ] Long content truncates/clamps; prices never truncate.
- [ ] Empty states rendered for empty lists and grids.
- [ ] Reduced-motion respected; error toasts do not auto-dismiss.

---

*End of guidance. Update tokens in §2 first when the brand evolves; component rules inherit automatically.*
