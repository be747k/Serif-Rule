# SERIF & RULE — Design, Motion & Engineering Specification (`design.md`)

**Brand:** SERIF & RULE  
**Positioning:** Brand Systems, UI/UX & Bespoke Digital Storefronts  
**Location:** Mumbai, India (`Asia/Kolkata`)  
**Stack:** Next.js 16 (App Router), React 19, Tailwind CSS v4 (`@theme inline`), `motion` (`motion/react`), `lucide-react`, TypeScript

---

## 1. Visual Direction & Core Guardrails

**Aesthetic:** Apple-inspired Light Monochrome editorial system. Crisp white and cool surface planes alternate with stark pure-black showcase bands so project plates, typography, and scroll choreography carry the page without decorative clutter.

**Strict Guardrails:**
* **Zero gradients.** Flat solid surfaces and `1px` hairline structural rules only.
* **Zero gold text, zero em-dashes (`—`) in rendered UI copy, zero generic agency filler.**
* **Intentional shape contrast:**
  * Primary & secondary action buttons use crisp `rounded-full` pills (`Book a call`, `Explore selected work`, `Menu`, `Start a Project`, `Visit Live Site`, `Next Project`, `Inquire`, `Close`, `Send Inquiry`).
  * Project plates (`CardPlate`) use subtle `rounded-[6px]` outer frames with sharp inner hairline rules.
  * Metadata cells, deliverable rows, bottom-border inputs, focus toggle buttons, and detail-sheet structural grids stay sharp (`0px`–`1px` radius).
* **Tactile paper grain:** Fixed non-blocking SVG `feTurbulence` overlay (`baseFrequency="0.85"`, `numOctaves="3"`, `opacity-[0.02]`, `pointer-events-none`, `z-40`) in `src/app/layout.tsx`.
* **Favicon:** Sharp monochrome `32×32` SVG icon at `src/app/icon.svg` (prevents `/favicon.ico` 404s).

---

## 2. Color Tokens (Tailwind CSS v4)

Defined in `:root` and mapped via `@theme inline` inside `src/app/globals.css`:

| Token | CSS Variable | Hex | Usage |
| :--- | :--- | :--- | :--- |
| **Background** | `--color-background` | `#FFFFFF` | Primary light canvas (`Navbar`, `EditorialStage`, `ProjectDetailSheet`, `InquiryDrawer`) |
| **Surface** | `--color-surface` | `#F5F5F7` | Subtle elevated band (`ManifestoTrack`, detail metadata cells, poster mat, light cards) |
| **Border** | `--color-border` | `#D2D2D7` | `1px` structural hairlines, dividers, secondary pill outlines, form underlines |
| **Primary** | `--color-primary` | `#000000` | Primary pill CTAs, wordmark, Black Portal Reveal, full-bleed `Footer`, `OPEN` cursor fill |
| **Text Primary** | `--color-text-primary` | `#1D1D1F` | Headlines, illuminated manifesto words, primary UI copy |
| **Text Secondary** | `--color-text-secondary` | `#6E6E73` | Supporting copy, nav links, light-card muted metadata |
| **Text Muted** | `--color-text-muted` | `#86868B` | Mono eyebrows, indices, footer metadata, ghosted/dim words |
| **Secondary** | `--color-secondary` | `#86868B` | Alias for muted secondary UI |
| **Accent** | `--color-accent` | `#0071E3` | Hover CTA fill, State 2 globe badge, manifesto underlines & closing period, input focus border |
| **Info** | `--color-info` | `#5AC8FA` | Semantic info token |
| **Success** | `--color-success` | `#34C759` | Form capture confirmation status |
| **Warning** | `--color-warning` | `#FF9F0A` | Semantic warning token |
| **Error** | `--color-error` | `#FF3B30` | Form validation errors, State 1 coral shopping-bag hero badge |

**Dark Band Tokens (`Portal Reveal` & `Footer`):**
* Surface: `#000000` (`data-surface="dark"`, triggers adaptive dark `Navbar` and light `MagneticCursor`)
* Hairline Rules: `#2C2C2E`
* Elevated Dark Card: `#0B0B0C` (submitted inquiry confirmation box)
* Primary Dark Text: `#FFFFFF`, Muted Dark Text: `#86868B`

**Alternating `CardPlate` Monochrome Pairs:**
* Odd/dark plates (`isDark: true`): `#000000` or `#1D1D1F` fill, `#FFFFFF` ink, `#86868B` muted, `#2C2C2E` / `#3A3A3C` border, `#FFFFFF` hover border, shadow `0 24px 48px rgba(0,0,0,0.22)`.
* Even/light plates (`isDark: false`): `#F5F5F7` fill, `#1D1D1F` ink, `#6E6E73` muted, `#D2D2D7` border, `#0071E3` hover border, shadow `0 18px 40px rgba(0,0,0,0.10)`.

**Accent Blue Governance (`#0071E3` / `#2997FF`):**
* **Restraint target:** Keep every page 95% monochrome (`#FFFFFF`, `#F5F5F7`, `#1D1D1F`, `#6E6E73`, `#86868B`, `#D2D2D7`, `#000000`). Blue functions strictly as a directional and live-status signal.
* **Light canvas accent (`#0071E3` on `#FFFFFF` / `#F5F5F7`):** Active scroll-spy chapter states (`border-l-2` + text), the fixed `2px` reading progress hairline under `Navbar`, inline text links (such as sidebar `LIVE URL` and hover titles on `Other case studies`), mono micro-indices (`01`, `02`, `03`), `4px × 4px` bullet markers, `6px` live status dots, and keyboard focus rings (`focus-visible:ring-[#0071E3]`).
* **Dark canvas accent (`#2997FF` on `#000000`):** Secondary inline links (such as `Or view all 6 builds →`), `6px` eyebrow micro-dots, and keyboard focus rings (`focus-visible:ring-[#2997FF]`) where `#0071E3` would lose crisp contrast on pure black.
* **Forbidden uses:** Do not use `#0071E3` or `#2997FF` for solid section backgrounds, full card fills, large display headlines, primary solid CTA button fills (primary pills stay `#000000` on light and `#FFFFFF` on dark), or pill-shaped metadata tags.

---

## 3. Typography System

Loaded via `next/font/google` in `src/app/layout.tsx` and bound on `<html>`:

* **Display & Editorial Serif (`--font-instrument-serif` → `font-serif`):** `Instrument_Serif` (weight `400`, normal & italic). Used for the `SERIF & RULE` wordmark, card `shortMark` plates, Practice Statement, Portal Reveal, Manifesto body, Detail Sheet titles, and Footer `"Let's talk."` + cropped wordmark.
* **UI & Body Sans (`--font-inter` → `font-sans`):** Apple native system stack falling back cleanly to `Inter` (`400`, `500`, `600`):
  ```css
  --font-sans: -apple-system, BlinkMacSystemFont, var(--font-inter), "SF Pro Display", "SF Pro Text", system-ui, sans-serif;
  ```
  *Note:* Export `Inter` as `--font-inter` (never `--font-sans`) so `@theme inline` never self-references.
* **Numeric Indices & Live Counters (`--font-jetbrains-mono` → `font-mono`):** `JetBrains_Mono` (`400`, `500`). Strictly reserved for numeric indices, years, and live counters at `12px+` with `tabular-nums`, never for long uppercase sentences or form labels.
* **Rendering:** `-webkit-font-smoothing: antialiased; -moz-osx-font-smoothing: grayscale; text-rendering: optimizeLegibility;` on `html, body`.

**Typography Restraint & Anti-Clutter Policy:**
* **Minimum font size (`12px`):** Never use font sizes below `12px` (`text-[8px]` through `text-[11px]`) for rendered UI text. Use `14px` to `16px` for body copy and `12px` to `13px` for secondary metadata, form labels, captions, and breadcrumbs.
* **Readable UI labels:** Set functional labels (form fields, project metadata, filter tabs, breadcrumbs, copyright) in `12px` to `13px` `Inter` (`font-sans`, sentence or title case, normal tracking) using `#6E6E73` on light surfaces and `#A1A1A6` on dark surfaces.
* **Zero redundant eyebrows:** Never place a small uppercase eyebrow above a headline that already makes the section clear (for example, no eyebrow above `Work`, `Let's talk.`, `Want to see how every build runs?`, or the homepage hero headline).
* **Reserved monospace:** Use `JetBrains Mono` strictly for numeric indices (`01` to `06`), years (`2026`), and live counters (`01/06`, `00%` to `100%`) at `12px` or larger.

**Responsive Hero Typography (`src/app/globals.css`):**
* Desktop default: `.hero-block-pos` `top: clamp(78px, 10svh, 118px)`; `.hero-headline-size` `font-size: clamp(2.6rem, 5.4vw, 4.9rem); line-height: 1.06;`
* Mobile (`max-width: 639px`): `.hero-block-pos` `top: clamp(88px, 14.5svh, 146px)`; `.hero-headline-size` `font-size: clamp(2.25rem, 9.8vw, 3.25rem); line-height: 1.03;`
* Portrait Tablet (`640px`–`1120px`, `orientation: portrait`): `.hero-block-pos` `top: clamp(112px, 15svh, 176px)`; `.hero-headline-size` `font-size: clamp(3rem, 7.2vw, 4.6rem); line-height: 1.04;`

---

## 4. Motion, Scroll & Engineering Rules

* **Native scroll + 60fps RAF ref updates (no wheel hijacking):** Do NOT intercept wheel events with `preventDefault()`. Read native `window.scrollY` inside `requestAnimationFrame` and update DOM transforms, opacities, `clip-path`, and percentage `textContent` directly via refs (zero React re-renders per scroll frame).
* **Sticky scroll safety:** Always use `overflow-x: clip` (never `overflow: hidden`) on `html, body` so `position: sticky` inside `#story` and `#manifesto` works reliably.
* **Responsive inertia damping:**
  * Touch / mobile (`W < 640 || pointer: coarse`): snappy tracking (`EditorialStage` `syLerp = 0.32`, card `k = 0.26 + (5 - i) * 0.015`; `ManifestoTrack` direct `sy = window.scrollY`).
  * Desktop mouse/trackpad: smooth damped inertia (`EditorialStage` `syLerp = 0.15`, card `k = 0.16 + (5 - i) * 0.015`; `ManifestoTrack` `0.18`).
* **Signature easing:** `[0.22, 1, 0.36, 1]` (`SWAP_EASE`).
* **Import animations from `"motion/react"`** (never `"framer-motion"`). Add `"use client"` to interactive components.
* **Animation & Hydration Safety:**
  * Always pass `initial={false}` on `<AnimatePresence>` where initial content must be visible immediately.
  * Never wrap the app in `<MotionConfig reducedMotion="user">` around CSS-clipped transforms; read `prefers-reduced-motion: reduce` explicitly via `matchMedia` and render static visible fallbacks.
  * Use `useIsomorphicLayoutEffect` (`typeof window !== "undefined" ? useLayoutEffect : useEffect`) for DOM measurements to avoid SSR warnings.
  * **Width-glide gotcha (Motion 15 + React 19):** Switching `<motion.span>` between `style={{ width: "auto" }}` + `animate={undefined}` on SSR and `style={undefined}` + `animate={{ width: number }}` on mount caused a post-hydration initial-width collapse on State 0. Fix: animate the outer `<span>`'s **inline CSS `width` + `transition`** (guarded by `if (raw <= 0) return`) and reserve `<AnimatePresence initial={false}>` strictly for inner overlapping cross-slide `<motion.span>` elements.
* **Pointer-events hygiene:** Keep scroll-faded hero containers `pointer-events-none`, toggle CTA wrappers back to `pointer-events-none` once `rawP >= 0.06`, and keep `aria-hidden` overlays non-interactive.

---

## 5. Active Homepage Architecture & File Map

Orchestrated by `src/components/HomeExperience.tsx`:

### A. Fixed Adaptive Header (`src/components/Navbar.tsx`)
* Height `72px` desktop / `64px` mobile, `backdrop-blur-md`, `1px` bottom hairline.
* **Left:** `SERIF & RULE` (`Instrument Serif`, `22px`, italic `&`) + muted `EST. 2026` mono label (`hidden sm:inline`).
* **Center (`md:flex`):** `Work`, `Practice`, `Manifesto`, `Contact` (`14px font-medium`). Smooth scroll offsets:
  * `Work` → `story.offsetTop + span * 0.48` (Sweeping Arc)
  * `Practice` → `story.offsetTop + span * 0.16` (Practice Statement)
  * `Manifesto` → `#manifesto`
  * `Contact` → `#contact`
* **Right:** `Book a call` pill (`bg-[#000000] text-[#FFFFFF] hover:bg-[#0071E3]`) + mobile `Menu` pill opening a hairline-divided dropdown drawer (`01`–`04`).
* **Adaptive dark/light surface logic (`checkSurface`):**
  1. `footer.getBoundingClientRect().top <= 72` → dark mode (`bg-[#000000]/85 border-[#2C2C2E]`).
  2. `manifesto.getBoundingClientRect().top <= 72` → light mode (`bg-[#FFFFFF]/[0.88] border-[#D2D2D7]`).
  3. `#story` portal check: `p >= 0.83 && (window.innerWidth < 768 || p <= 0.96)` → dark mode. On mobile, this keeps the header dark over the unpinning Black Portal right until `#manifesto` touches `y = 72px`.

### B. Pinned Conversion Hero & 6-Card Choreography (`src/components/EditorialStage.tsx`)
Outer runway: `id="story"`, `relative h-[380vh] w-full max-lg:h-[310vh]`, sticky `100svh` viewport stage.

* **Conversion Hero Headline (inside sticky stage, exits immediately on pixel 1):**
  * **Eyebrow:** Single-line on mobile (`MUMBAI · BRAND, UI/UX & STOREFRONTS`, `whitespace-nowrap`), full line on `sm+` (`MUMBAI · BRAND SYSTEMS, UI/UX & BESPOKE DIGITAL STOREFRONTS`).
  * **3 Cycling States (`3800ms` interval, paused when `document.visibilityState !== "visible"`, `rawP > 0.08`, or `prefers-reduced-motion`):**
    1. `We build storefronts` / `that` `[#FF3B30 ShoppingBag]` `convert.`
    2. `We build websites` / `that` `[#0071E3 Globe]` `perform.`
    3. `We build identities` / `that` `[#1D1D1F Sparkles]` `endure.`
  * **`KineticWord`:** Invisible `w-max` sizer `<span>` measured via `useIsomorphicLayoutEffect`, `resize`, and `document.fonts.ready`; smooth inline CSS width glide (`620ms cubic-bezier(0.22, 1, 0.36, 1)`); overlapping simultaneous `<AnimatePresence initial={false}>` blur-slide (`y: "88%" → "0%" → "-88%"`, `filter: blur(5px) → 0 → blur(5px)`), `0.07s` wave stagger on Line 2. Both lines use identical `h-[1.18em] leading-[1.06]` flex rows for `0.00px` baseline alignment.
  * **`PersistentHeroBadge`:** Permanently mounted tilted `-6deg` rounded-square (`0.94em × 0.94em`, `rounded-[0.22em]`) morphing `backgroundColor` over `0.55s` with a tactile WAAPI pulse (`rotate(-6deg) scale(1)` → `rotate(-10deg) scale(0.92)` → `rotate(-5deg) scale(1.03)` → `rotate(-6deg) scale(1)`) while swapping only the white `lucide-react` icon inside via overlapping `<AnimatePresence initial={false}>`.
  * **Dual Pill CTAs (`mt-6 sm:mt-5`):** `Book a call →` (opens `InquiryDrawer`) and `Explore selected work` (scrolls to `p = 0.48`).

* **Dynamic Responsive 6-Card Fan Geometry (`getLayoutMetrics` + `fanPose`):**
  * Breakpoints: `isMobile = W < 640`, `isPortraitTablet = W >= 640 && W <= 1120 && Hh > W`, `isCompact = isMobile || isPortraitTablet`.
  * **`heroBottom` measurement:** Transform-invariant `el.offsetTop + el.offsetHeight` on `heroBlockRef`, updated via `useIsomorphicLayoutEffect`, `resize`, `ResizeObserver`, and `document.fonts.ready`. `availH = Math.max(220, Hh - 52 - resolvedHeroBottom)`.
  * **Card width (`cw`, `aspect-[3/4]` so `ch = cw * 4 / 3`):**
    * `isMobile`: `clamp(Math.min(W * 0.54, (availH * 0.72) / 1.34), 156, 232)`
    * `isPortraitTablet`: `clamp(Math.min(W * 0.22, (availH * 0.68) / 1.34), 150, 210)`
    * Desktop laptop (`Hh < 820`): `clamp(Math.min(W / 1440, Hh / 880) * 194, 146, 198)`
    * Desktop tall (`Hh >= 820`): `clamp(Math.min(W / 1440, Hh / 860) * 204, 164, 214)`
  * **Vertical anchor:**
    * Compact: `fanCenterY = heroBottom + availH * (isMobile ? 0.48 : 0.47)`. Mobile horizontal arc step derived mathematically from `W`, `cw`, `ch`, and `R = W * 1.25` (max `±10deg` rotation) so all 6 enlarged cards fit cleanly inside viewport margins.
    * Desktop: `yCenter = Math.max(Hh < 820 ? Hh * 0.75 : Hh * 0.73, 382 + ch / 2)` guarantees zero CTA overlap even on shorter laptop heights.
  * **Hover pull-out:** Lifts card `-26px`, halves rotation, scales `1.045×`, raises `zIndex: 95`, highlights border (`#0071E3` light / `#FFFFFF` dark).
  * **Card headers:** Always show `{index}` + concise `{shortPlatform}` (`whitespace-nowrap shrink-0`, zero ellipsis truncation).

* **Scroll Phase Timings (`rawP: 0.00 → 1.00`):**
  1. **Hero Exit:** `0.00 → 0.09` desktop (`0.00 → 0.07` compact). Fades/lifts hero & `SCROLL TO EXPLORE ↓` on pixel 1; disables hero CTA pointer events at `0.06`.
  2. **Perimeter Scatter (`pScat`):** `0.00 → 0.14` (immediate pixel-1 glide). Compact places 3 cards top, 3 bottom (`s = Math.min(0.56, (Hh * 0.18) / ch)` on mobile) leaving center clear.
  3. **Practice Statement:** Enters `0.06 → 0.14`, holds `0.14 → 0.24`, exits `0.24 → 0.29`. Copy: *"No packages. No presets. Only what your brand needs."* + pill `Start a Project`.
  4. **Center Pile (`pPile`):** `0.26 → 0.37`.
  5. **Sweeping Exhibition Arc (`pArc` + `pRot`):** Enters `0.37 → 0.45`, sweeps `01`–`06` across `0.45 → 0.78` with WAAPI Mask-Slide Caption Stack (`title`, `sub`, `index / 06 CLICK ANY CARD TO INSPECT`). Mobile uses `stepAng = 0.5`, `s = 0.82 + focus * 0.2`.
  6. **Black Portal Reveal (`pSky`):** `0.78 → 0.92` (`clip-path: inset(...)` expands `#000000` crosshair portal with *"Not just visuals."* / *"Systems built to run."* entering `0.84 → 0.93`).
  7. **Handoff Veil (`portalDimRef`):** Desktop fades `#F5F5F7` veil `0.95 → 1.0`. **Mobile (`< 768px`) keeps `opacity: 0`** so the `#000000` Portal meets `#manifesto` with zero blank screen gap.

### C. Pinned Scroll-to-Reveal Manifesto (`src/components/ManifestoTrack.tsx`)
* Outer runway: `id="manifesto"`, `h-[230vh] max-md:h-[165vh] bg-[#F5F5F7] border-y border-[#D2D2D7]`.
* Sticky stage: `h-[100svh] flex-col justify-between pt-[96px] pb-10` on desktop; `max-md:justify-start max-md:pt-[80px] max-md:pb-7` on mobile (tight `28px` gap below header, `36px` above capability strip, zero empty vertical gulf).
* **Top Strip:** `MANIFESTO` left; live scrubbed `00%`–`100%` (`tabular-nums`, ref `textContent`) + `64px` hairline progress bar (`scaleX(mp)`) right.
* **Statement (25 words, `Instrument Serif`):**
  > "Designing interfaces that *hold attention.* Crafting *Shopify storefronts,* *custom web architecture,* and *editorial brand systems* that turn visitors into customers through typography, craft, and engineering."
  * `hold attention.` draws `1px` `#0071E3` hairline underlines as illuminated; closing period after `engineering` is `#0071E3`.
  * Opacity scrubs `0.16 → 1.0` across `wStart = 0.04 + (i / N) * 0.76`, `wEnd = wStart + 0.08`.
  * Mobile-only `entryLead = window.innerHeight * 0.45` begins illuminating opening words immediately as `#manifesto` rises from under the Black Portal (desktop keeps `entryLead = 0`, starting at `00%`).
* **Bottom Capability Strip:** `01 SHOPIFY OS 2.0`, `02 NEXT.JS & VERCEL`, `03 BRAND DIRECTION` illuminate sequentially (`0.25 → 1.0`) across `mp = 0.78 → 0.96`.
* **Reduced Motion:** `h-auto py-20`, non-sticky, all words & capabilities at `opacity: 1`.

### D. Full-Bleed Black Footer (`src/components/Footer.tsx`)
* `id="contact"`, `data-surface="dark"`, `bg-[#000000] text-[#FFFFFF] border-t border-[#2C2C2E]`.
* Left: `"Let's talk."`, direct `mailto:hello@serifandrule.com`, hydration-safe live Mumbai IST clock, social links (`IG`, `LI`, `GH`), copyright.
* Right: Bottom-border-only inquiry form (`Name`, `Email`, rectangular selectable `Project Focus` toggles, `Brief`), `#FF3B30` validation error, `#34C759` local capture state, pill `Send Inquiry` button.
* Bottom anchor: Giant edge-to-edge cropped `SERIF & RULE` wordmark (`clamp(3.2rem, 16vw, 19rem)`, italic `#86868B` `&`).

---

## 6. Interactive Overlays & Custom Cursor

* **Case Study Detail Sheet (`src/components/ProjectDetailSheet.tsx`):**
  * Expands directly from the clicked card's live `getBoundingClientRect()` via WAAPI `clip-path: inset(...)` (`900ms cubic-bezier(.76,0,.18,1)`), with masked line reveals and ESC / `Close` pill collapse.
  * Pure-SVG (`viewBox="0 0 600 800"`) `feTurbulence` + `feDisplacementMap` ink-bleed poster reveal matching each card's color pair (or real `image` when set).
  * Sharp 3-cell metadata strip (`YEAR`, `PLATFORM`, `ROLE`), synopsis, numbered deliverables, and pill actions (`Visit Live Site`, `Next Project`, `Inquire`).
* **Inquiry Drawer (`src/components/InquiryDrawer.tsx`):** Right slide-over (`max-w-lg`, `#FFFFFF`, `1px` left `#D2D2D7` border, body scroll lock, ESC close, local validation/capture states matching Footer).
* **Magnetic Cursor (`src/components/MagneticCursor.tsx`):**
  * Strictly gated to `(hover: hover) and (pointer: fine)` and `e.pointerType === "mouse"`; immediately disables itself on touch/pen input so tablets/phones never show stray circles.
  * Auto-inverts over `[data-surface="dark"]`, morphs into solid `#000000` `OPEN` circle over `[data-cursor="open"]`, refreshes target via `document.elementFromPoint` 60ms after clicks so `OPEN` never lingers over opened modals.

---

## 7. Portfolio Data & Real Image Drop-In (`src/data/projects.ts`)

| Index | ID | `title` | `shortMark` | `shortPlatform` (Card) | `platform` (Detail Sheet) | Live URL |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| `01` | `huzayms` | `HUZAYM'S ELIXIRS` | `Huzaym's` | `SHOPIFY` | `Shopify OS 2.0` | `https://huzayms.com` |
| `02` | `al-zaid` | `Al Zaid Perfumes` | `Al Zaid` | `DAWN` | `Shopify Dawn` | — |
| `03` | `anitygravity` | `Anitygravity` | `Anitygravity` | `VESSEL` | `Shopify Vessel` | — |
| `04` | `airsystems` | `Airsystems Engineers` | `Airsystems` | `VERCEL` | `Vercel / Web` | — |
| `05` | `b2b-platform` | `B2B Operations Web App` | `Operations` | `NEXT.JS` | `Vercel / Next.js` | — |
| `06` | `client-portfolio` | `Client Portfolio` | `Portfolio` | `MOTION` | `Next.js & GSAP` | — |

**Adding real screenshots:** Place portrait `3:4` images in `public/images/projects/<id>.jpg` and uncomment the `image?:` line on that project in `src/data/projects.ts`. Both `CardPlate` and the `ProjectDetailSheet` SVG ink-bleed poster swap seamlessly with zero layout shift.

---

## 8. Dev Environment & Verification Checklist

* **LAN Dev Config (`next.config.ts`):** Keep `allowedDevOrigins` populated (e.g. `["192.168.0.106", "192.168.*.*", "localhost", "127.0.0.1"]`) so HMR and client JS chunks load when testing on phones over LAN.
* **Project Path Hygiene:** Keep folder name free of `&` (renamed to `serif-and-rule`) because Windows `cmd.exe` `.bin` shims break on `&` in directory paths.
* **Verification Matrix (run before every release):**
  1. `npm run typecheck` (`0` TypeScript errors) and `npm run build` (clean production build).
  2. Live browser check with `0` console errors, `0` hydration warnings, `0` HTTP 4xx/5xx responses.
  3. Viewports:
     * **Mobile:** `375×667` (iPhone SE), `412×924` (Pixel 10), `440×956` (iPhone 16 Pro Max) — single-line eyebrow, zero card/CTA/cue overlap, zero horizontal overflow, dark Navbar across Black Portal handoff into `#manifesto`, tight `28px`/`36px` mobile manifesto spacing.
     * **Portrait Tablet:** `768×1024` (iPad Mini) — balanced hero fan inside margins, zero overflow.
     * **Laptop / Desktop:** `1280×720`, `1366×768`, `1440×900` — `0.00px` hero headline baseline diff across all 3 cycling states, `0px` post-hydration collapse, smooth `KineticWord` width glide + `PersistentHeroBadge` morph, zero card header truncation, `>= 80px` CTA-to-card clearance, `00%` start on desktop `#manifesto`, clean `ProjectDetailSheet` + `InquiryDrawer` interactions.
