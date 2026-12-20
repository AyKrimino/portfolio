# QA Checklist (manual)

Use this checklist to verify items that could not be tested in the cloud browser.
The cloud browser viewport is fixed at about 500x659 and cannot be resized, and
device emulation is not available.

## Viewport sizes

### 375 x 812 (mobile)
- [ ] Open `/immersive`. Expect: no horizontal scroll, HUD fits, bottom sheet
      opens above the HUD, touch targets >= 44 px.
- [ ] Scroll through all 8 stations. Expect: anchored labels visible, no panel
      opens on its own.
- [ ] Open the dock in peek, half, and full states. Expect: each snaps, content
      scrolls inside, scene still visible in peek.

### 768 x 1024 (tablet)
- [ ] Open `/immersive`. Expect: side dock on desktop layout or bottom sheet on
      mobile layout per breakpoint, no overlap with HUD.
- [ ] Mini-map and station menu work with touch.

### 1440 x 900 (desktop)
- [ ] Open `/immersive`. Expect: side dock on the right, scene on the left, camera
      keeps focused object visible.
- [ ] Keyboard: arrows, PageUp/PageDown, Home/End, Space, Esc all work.

## Reduced motion
- [ ] Enable `prefers-reduced-motion: reduce` in OS/browser.
- [ ] Open `/immersive`. Expect: notice appears, Continue anyway mounts a static
      scene, no idle motion, no parallax, no camera swoops, demand rendering.
- [ ] Screenshots 900 ms apart at one station are byte-identical.

## No WebGL
- [ ] Disable WebGL (or use a browser without it).
- [ ] Open `/immersive`. Expect: hard fallback notice, DOM content + outline
      visible, Exit to normal mode works, no canvas.

## Keyboard-only
- [ ] Tab through the page. Expect: skip link first, visible focus ring on every
      control, no focus trap except Credits/Settings modals.
- [ ] Open and close the dock with Enter/Space/Esc. Expect: focus returns to the
      trigger.
- [ ] Mini-map and station menu operable by keyboard.

## Content reachability
- [ ] All data strings from `src/data/*` appear in the immersive DOM (outline or
      dock). Compare with normal mode.

## Bundle
- [ ] `/` first-load JS unchanged vs v1.
- [ ] `/immersive` first-load JS growth <= 15 kB.
- [ ] Lazy 3D chunk <= 300 kB gzip (report actuals).
EOF
echo done