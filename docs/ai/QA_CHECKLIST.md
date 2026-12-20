# QA Checklist (Immersive v3)

Manual verification steps for the immersive mode (`/immersive`) that cannot be
automated. Each item has concrete steps and expected results.

Branch: `feat/immersive-v3`. Never touch `main`.

## 1. Viewport and device emulation

### 1.1 Mobile (375 x 812)
- **Steps**: Open `/immersive` in Chrome DevTools device emulation at 375x812.
- **Expected**: Scene renders, HUD fits, panels open as bottom sheets above HUD,
  station action buttons visible and tappable, no horizontal overflow, no
  console errors.

### 1.2 Tablet (768 x 1024)
- **Steps**: Open `/immersive` at 768x1024.
- **Expected**: Medium tier, panels open on the right side, mini-map works,
  no overflow.

### 1.3 Desktop (1440 x 900)
- **Steps**: Open `/immersive` at 1440x900.
- **Expected**: High tier (if device signals allow), panels on the right,
  hover highlights work, cursor parallax active.

### 1.4 Resize during session
- **Steps**: Start at 1440, resize to 375, then back to 1440.
- **Expected**: Layout adapts, no crashes, tier may change on reload only
  (tier is chosen once on mount).

## 2. Reduced motion

### 2.1 Forced reduced motion
- **Steps**: Set `prefers-reduced-motion: reduce` in DevTools, reload `/immersive`.
- **Expected**: Notice appears recommending normal mode. "Continue anyway" mounts
  the scene with demand rendering. Characters are static (no wandering). Camera
  jumps between stations (no swoops). No idle animations. Panels still open/close.

### 2.2 Toggle during session
- **Steps**: Load normally, then toggle reduced motion in DevTools.
- **Expected**: The `change` event is handled; motion stops. (May require reload
  for full effect depending on implementation.)

## 3. Disabled WebGL

### 3.1 No WebGL context
- **Steps**: Override `getContext` to return null (or use a browser without WebGL),
  open `/immersive`.
- **Expected**: Hard fallback notice appears. No canvas. DOM content and panels
  are reachable. "Exit to normal mode" works. No console errors from WebGL.

## 4. Touch interaction

### 4.1 Tap on content object
- **Steps**: On a touch device or with touch emulation, tap a project diorama.
- **Expected**: Camera focuses the diorama, object squashes, particle burst fires,
  panel opens with the project description.

### 4.2 Tap on station zone
- **Steps**: Tap empty floor in a station area (not on an object).
- **Expected**: Station's section description opens in the dock/sheet. Ripple
  fires.

### 4.3 Tap on decorative prop
- **Steps**: Tap a decorative prop (tree, rock, etc.).
- **Expected**: Prop wobbles, particle puff fires. No panel opens. No description.

### 4.4 Tap on character
- **Steps**: Tap a gopher or Tux.
- **Expected**: Character jumps/squashes. Speech bubble appears with a dev-humor
  line. No panel opens.

### 4.5 Drag vs tap
- **Steps**: Touch and drag on the canvas. Then tap without moving.
- **Expected**: Drag scrolls the page (Tour mode) or moves camera (Explore mode).
  Tap interacts. No false triggers.

### 4.6 Tap on empty space
- **Steps**: Tap empty space with no objects nearby.
- **Expected**: Ripple only. No panel. No description.

### 4.7 Hit target size
- **Steps**: Try to tap a small object (skill node) on a phone.
- **Expected**: The invisible hit proxy makes it easy to hit. Effective target
  feels at least 44 px.

## 5. Keyboard navigation

### 5.1 Tab through interactables
- **Steps**: Load `/immersive`, press Tab repeatedly.
- **Expected**: Focus moves through HUD, station actions, panel controls, and the
  DOM mirror list in station order. Every interactable is reachable.

### 5.2 Activate with Enter/Space
- **Steps**: Focus an interactable in the DOM mirror list, press Enter or Space.
- **Expected**: Same result as a tap (camera focus, panel open, reaction).

### 5.3 Escape closes panel
- **Steps**: Open a panel, press Escape.
- **Expected**: Panel closes. Focus returns to the invoking action button.

### 5.4 Arrow keys step stations
- **Steps**: Focus on body, press ArrowDown repeatedly.
- **Expected**: Camera moves to next station each press. Panel closes on station
  change.

### 5.5 Focus highlight on 3D object
- **Steps**: Focus an interactable button, observe the 3D scene.
- **Expected**: The corresponding 3D object gets a visible highlight ring.

## 6. Screen reader

### 6.1 Outline readable
- **Steps**: Use a screen reader on `/immersive`.
- **Expected**: The sr-only outline is read in station order. All content strings
  are present. Station headings are announced.

### 6.2 Panel announced
- **Steps**: Open a panel with a screen reader active.
- **Expected**: Panel content is announced. Focus moves into the panel. Close
  button is reachable.

## 7. Performance

### 7.1 Draw calls per tier
- **Steps**: Open `/immersive` at each tier. Check `renderer.info.render.calls`.
- **Expected**: High <= 200, Medium <= 120, Low <= 60 (approximate).

### 7.2 Triangle count
- **Steps**: Check `renderer.info.render.triangles`.
- **Expected**: High <= 150k, Medium <= 80k, Low <= 40k (approximate).

### 7.3 Frame time
- **Steps**: Monitor FPS in DevTools Performance tab during scroll and interaction.
- **Expected**: Stable 60 fps on high/medium, 30+ fps on low. No frame drops
  during character animation or particle bursts.

### 7.4 Bundle size
- **Steps**: Run `npm run build`, check output.
- **Expected**: `/` bundle unchanged from v2. `/immersive` first-load within
  ~10 kB growth. Lazy 3D chunk under ~350 kB gzip.

## 8. Content reachability

### 8.1 All data strings in DOM
- **Steps**: Run the coverage check script (if available) or manually search
  the page source for key strings.
- **Expected**: All project titles, descriptions, experience highlights, skill
  names, education entries, contact links, and resume link are present in the
  DOM (outline or panels).

### 8.2 Deep links
- **Steps**: Open `/immersive#projects-section`, `/immersive#contact-section`,
  `/immersive#projects/posify`.
- **Expected**: Camera scrolls to the correct station. Panel opens for the linked
  station. Project deep link focuses the correct diorama.

## 9. Discoverability

### 9.1 Coachmark
- **Steps**: First visit to `/immersive` (clear localStorage first).
- **Expected**: "Tap objects to explore" coachmark appears once. Dismissed state
  persists. Does not reappear on reload.

### 9.2 Show interactive objects
- **Steps**: Click "Show interactive objects" button.
- **Expected**: All touchable objects pulse/highlight for ~3 seconds, then return
  to normal.

### 9.3 Idle shimmer
- **Steps**: Observe the scene at rest.
- **Expected**: Important content objects have a subtle shimmer. Decoration does
  not shimmer.

## 10. Secrets and discoveries

### 10.1 Hidden gopher
- **Steps**: Find and tap a hidden gopher.
- **Expected**: Sparkle/particle effect. Discovery counter increments. Message
  appears (e.g. "You found a hidden gopher!").

### 10.2 Golden gopher
- **Steps**: Find and tap the golden gopher.
- **Expected**: Special effect. Discovery counter increments. Distinct from
  regular hidden gopher.

### 10.3 No repeat discovery
- **Steps**: Tap the same secret again.
- **Expected**: No duplicate count. No repeated message (or a "already found"
  message).

## 11. Character behaviors

### 11.1 Wandering
- **Steps**: Observe characters over 30 seconds.
- **Expected**: Characters move along paths within their zone. Movement is smooth.

### 11.2 Character interaction
- **Steps**: Tap two characters near each other.
- **Expected**: They react to each other (high-five, slide, scuttle). Speech
  bubbles may appear.

### 11.3 Speech bubble variety
- **Steps**: Tap the same character 5 times.
- **Expected**: Different speech bubble lines each time (no repeats back to back).

### 11.4 Tux ice slide
- **Steps**: Observe Tux near the ice patch.
- **Expected**: Tux slides on the ice patch. Animation plays.

### 11.5 Ferris scuttle
- **Steps**: Observe Ferris near the Rust skill node.
- **Expected**: Ferris scuttles sideways. Waves a claw.

## 12. Credits

### 12.1 Credits panel lists mascots
- **Steps**: Open Credits panel.
- **Expected**: Go gopher (Renee French, CC BY 3.0), Tux (Larry Ewing),
  Ferris (Karen Rustad Tolva, CC0) listed with "to verify" if licenses
  are unconfirmed.

### 12.2 CREDITS.md updated
- **Steps**: Read `docs/ai/CREDITS.md`.
- **Expected**: All three mascots listed with author, source, license, and
  "to verify" status if applicable.
