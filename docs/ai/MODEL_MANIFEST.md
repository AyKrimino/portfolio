# Model Manifest

Models wanted for immersive mode (`/immersive`). Every entry MUST have a
procedural stand-in that ships first; a GLB in `public/models/<id>.glb` upgrades
it through `ModelOrFallback` with no other code change (config map holds scale,
offset, rotation, animation names).

Policy: procedural first. Models are only wanted where procedural geometry
cannot do it well. External models: direct file URL and verified permissive
license only, recorded in `CREDITS.md`; never scrape or bypass a login, API
key or captcha. User-provided GLBs: run `npx @gltf-transform/cli inspect`, then
`optimize` (meshopt, WebP textures), report before/after sizes and triangle
counts, fix pivot/scale/orientation, check animations, update this manifest
and `CREDITS.md`.

Budgets: total ≤ 5 MB across all GLBs; each ≤ 500 KB after optimization (mascot
may go up to 1 MB if justified); ≤ 50k triangles per model; textures WebP,
≤ 1024 px.

## Status summary

| id | Target path | Used at | Status | Size budget | Triangle budget |
| --- | --- | --- | --- | --- | --- |
| `gopher` | `public/models/gopher.glb` | Home station (mascot guide), small copy on About | stand-in (procedural) | ≤ 1 MB (justified) | ≤ 30k |
| `parking-barrier` | `public/models/parking-barrier.glb` | Projects — POSIFY diorama | stand-in (procedural) | ≤ 500 KB | ≤ 12k |
| `ticket-kiosk` | `public/models/ticket-kiosk.glb` | Projects — POSIFY diorama | stand-in (procedural) | ≤ 500 KB | ≤ 15k |
| `retro-terminal` | `public/models/retro-terminal.glb` | Projects — SysAct diorama | stand-in (procedural) | ≤ 500 KB | ≤ 12k |

Slice A added `ModelOrFallback` (`src/components/immersive/ModelOrFallback.tsx`)
and the config map (`src/components/immersive/model-config.ts`): all four ids
have `available: false` (no GLB in `public/models/` yet), so the procedural
stand-ins render and no network request is made. Set `available: true` after
adding the file and tuning scale/offset/rotation.

Slice B uses `ModelOrFallback id="gopher"` on the Home island: no GLB exists
(`available: false`), so the procedural gopher stand-in renders (3 instanced
draw calls) and no model request is made. Slice C adds the small gopher copy
on the About workbench through the same `ModelOrFallback id="gopher"` entry
(stand-in, no request); no new model id was added. Slice D uses
`ModelOrFallback id="parking-barrier"`, `id="ticket-kiosk"` (POSIFY diorama)
and `id="retro-terminal"` (SysAct diorama) with procedural stand-ins and no
request; the other four dioramas (open book, blackboard + desk, document
press, shop shelf + cart, coin box) are procedural only.

Everything else (arch, racks, desk, books, blackboard, open book, document
press, shop shelf, coin box, constellation, lectern, contact pedestal,
particles, mesh sea) is procedural only.

`@gltf-transform/cli` is a dev tool run with `npx`; it is not a dependency.

## gopher — Go gopher mascot (top priority)

- **id**: `gopher`
- **Used at**: Home station (main guide: idle, looks at cursor, waves when
  reached, squashes on click) and a smaller copy on About.
- **Style**: friendly Go gopher, chunky rounded body, big round eyes, two front
  teeth, small ears, short arms; matte low-poly look that matches the flat
  graphite + amber palette. Material colors are recolored in code (graphite
  body, warm paper belly, amber accents); avoid baked colors that fight the
  theme.
- **Rig / animation**: ideally an idle bob + wave. If the model has no rig,
  animate procedurally: whole-body bob and tilt, squash on click, look-at by
  rotating the root (or head node if named). Animation clip names are listed in
  the `ModelOrFallback` config map (`idle`, `wave`).
- **Suggested image-to-3D prompt**: "Cute stylized Go gopher mascot, standing
  upright, big round white eyes with black pupils, small round ears, two front
  teeth, short paws, smooth low-poly stylized forms, neutral pose, T-pose-like
  relaxed arms, clean top lighting, plain background, single character, game
  asset".
- **Reference image idea**: the existing `public/gophers/standing.svg` (front
  three-quarter view) plus one side/back turnaround sketch to guide image-to-3D.
- **Budget**: ≤ 1 MB GLB (justified: main mascot), ≤ 30k triangles, one
  1024 px WebP base-color texture or vertex colors only.
- **Target path**: `public/models/gopher.glb`
- **Status**: stand-in (procedural: capsule/rounded-box body, sphere eyes,
  box teeth, sphere ears, capsule arms; emissive amber accents).
- **License notes**: user-provided model preferred (own work). If from an
  external source, verify license and add to `CREDITS.md`. The Go gopher design
  itself is associated with the Go project / Renee French; a user-made original
  model or a clearly licensed "gopher-inspired" model is safest.

## parking-barrier — POSIFY diorama

- **id**: `parking-barrier`
- **Used at**: Projects station, POSIFY diorama (interactive: barrier arm lifts
  on click).
- **Style**: parking lot barrier gate — base cabinet, pivoting arm with red/white
  stripes replaced by graphite/amber bands (recolored in code), small status
  light. Simple hard-surface, low-poly.
- **Rig / animation**: arm as a separate node named `arm` (or a clip `lift`);
  the procedural fallback lifts its arm by rotation. If no arm node exists, the
  stand-in stays active for the animation.
- **Suggested image-to-3D prompt**: "Low-poly parking barrier gate, rectangular
  base cabinet with rounded edges, long horizontal striped boom arm, small
  indicator light on top, clean hard-surface game asset, neutral pose, plain
  background, front three-quarter view".
- **Reference image idea**: generic parking barrier photo/diagram (base box +
  horizontal arm), no brand logos.
- **Budget**: ≤ 500 KB, ≤ 12k triangles, one 512–1024 px WebP texture or flat
  colors.
- **Target path**: `public/models/parking-barrier.glb`
- **Status**: stand-in (procedural: box base, rounded box arm, emissive light).
- **License notes**: user-provided or CC0 (e.g. Poly Haven / Kenney).
  No logos or real brand marks.

## ticket-kiosk — POSIFY diorama

- **id**: `ticket-kiosk`
- **Used at**: Projects station, POSIFY diorama.
- **Style**: parking ticket kiosk / payment terminal — slim pedestal, angled
  screen, ticket slot, card pad, small button row. Low-poly hard surface.
- **Rig / animation**: screen glow and ticket slot are emissive in code; no rig
  needed. Optional clip `print` for a ticket slip; fallback slides a small
  plane out.
- **Suggested image-to-3D prompt**: "Low-poly parking ticket kiosk, slim
  pedestal base, tilted front panel with small screen, ticket slot and keypad,
  clean hard-surface game asset, neutral pose, plain background, front
  three-quarter view".
- **Reference image idea**: generic pay-station / ticket kiosk photo (angled
  front panel, slot, pad).
- **Budget**: ≤ 500 KB, ≤ 15k triangles, one 512–1024 px WebP texture or flat
  colors.
- **Target path**: `public/models/ticket-kiosk.glb`
- **Status**: stand-in (procedural: pedestal box, tilted screen plane with
  emissive material, slot and keypad boxes).
- **License notes**: user-provided or CC0. No logos.

## retro-terminal — SysAct diorama

- **id**: `retro-terminal`
- **Used at**: Projects station, SysAct diorama (terminal screen shows amber
  scan lines; click wakes it and runs a short blink animation).
- **Style**: retro CRT terminal — beige/graphite monitor box with rounded
  corners, inset dark screen, chunky keyboard wedge in front. Low-poly.
- **Rig / animation**: screen as a separate node or material slot (recolored
  emissive in code). Optional clip `boot`; fallback plays an emissive flicker.
- **Suggested image-to-3D prompt**: "Low-poly retro CRT computer terminal,
  rounded monitor with inset dark screen, attached chunky keyboard, single
  unit, clean hard-surface game asset, neutral pose, plain background, front
  three-quarter view".
- **Reference image idea**: generic 1980s CRT terminal photo (monitor + wedge
  keyboard).
- **Budget**: ≤ 500 KB, ≤ 12k triangles, one 512–1024 px WebP texture or flat
  colors.
- **Target path**: `public/models/retro-terminal.glb`
- **Status**: stand-in (procedural: rounded box monitor, inset screen plane with
  emissive scan-line shader, wedge box keyboard with instanced keys).
- **License notes**: user-provided or CC0. No brand logos.

## Adding or changing a model

1. Put the optimized GLB at `public/models/<id>.glb`.
2. Update the `ModelOrFallback` config map entry (scale, offset, rotation,
   animation names, tier LOD notes).
3. Record source, author, URL, license, date and modifications in `CREDITS.md`.
4. Update the status in this file and report before/after size and triangle
   count in `PROGRESS.md`.
