# Credits and Asset Licenses (immersive mode)

Register of every external asset used by immersive mode. Keep this file
current whenever an asset is added or replaced.

## Rules

- Prefer procedural geometry (no asset, no license question). Most of the
  immersive world is procedural.
- External models/textures/HDRIs: only from clearly licensed sources that give
  a direct file URL (e.g. Poly Haven, Kenney, Quaternius, Smithsonian Open
  Access, NASA). Verify the license before use. Avoid unclear or restrictive
  licenses (no NC, no ND, no "editorial only").
- If the network is blocked, or a site needs a login, API key or captcha, or
  the URL is not a direct link: log it below and use the procedural stand-in.
  Do not loop, scrape or work around it.
- User-provided GLBs: record the user as author/source and the license the user
  states; if none is stated, mark "user-provided, license to be confirmed".
- Attribution required → show it in the in-app Credits panel of 3D mode.
  Attribution not required → keep the record here anyway.
- No runtime CDN fetches. All assets are self-hosted under `public/` and loaded
  with basePath-aware paths (`withBasePath`).
- Textures are WebP, ≤ 1024 px. Model payload ≤ 5 MB total, ≤ 500 KB each
  (mascot ≤ 1 MB), ≤ 50k triangles per model.

## Register

| Asset | Type | Where used | Author / source | URL | License | Attribution required | Date added | Modifications |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| _(none yet)_ | — | — | — | — | — | — | — | — |

All immersive-mode geometry is currently procedural (see
`IMMERSIVE_PLAN.md` and `MODEL_MANIFEST.md`). No external files have been
downloaded.

## Existing normal-mode assets in 3D DOM panels

These are existing project assets, not new downloads; they stay in `public/`
and appear in immersive DOM panels, never as textures:

- Gopher SVGs (`public/gophers/*.svg`), tech/skill logos (`public/*-logo.*`) —
  existing repo assets.
- `theprimeagen.gif` (About panel) and `demo.gif` (Contact panel) — existing
  repo assets.
- `resume.pdf`, `pdf.worker.min.mjs` — existing repo assets.

## Attempted downloads / blocked sources

| Date | Source | Reason not used | Fallback |
| --- | --- | --- | --- |
| — | — | — | — |

## In-app Credits panel

The 3D mode Credits panel lists every register entry above whose
"Attribution required" column is "yes" (and may list all entries for
transparency). Entries are added only when assets are added.

## Planned external assets (not yet downloaded)

These are approved for use in v2 if the non-commercial license is acceptable.
They are not downloaded yet and are not in the register above.

| Asset | Type | Planned use | Author / source | URL | License | Notes |
| --- | --- | --- | --- | --- | --- | --- |
| `BLUE_GOPHER.png` | PNG | Base guide sprite / reference | Ashley McNamara (gophers) | https://github.com/ashleymcnamara/gophers | CC BY-NC-SA 4.0 | Non-commercial, share-alike, attribution |
| `GOPHER_LAPTOP.png` | PNG | About station NPC | Ashley McNamara (gophers) | https://github.com/ashleymcnamara/gophers | CC BY-NC-SA 4.0 | Non-commercial, share-alike, attribution |
| `TEACHING_GOPHER.png` | PNG | Education NPC | Ashley McNamara (gophers) | https://github.com/ashleymcnamara/gophers | CC BY-NC-SA 4.0 | Non-commercial, share-alike, attribution |

If these are downloaded, convert to WebP where useful, self-host under
`public/gophers/`, add basePath-aware paths, and move the rows into the
register above with attribution in the in-app Credits panel.

## Planned v3 mascots (not yet built, licenses to verify)

| Asset | Type | Planned use | Author / source | URL | License | Notes |
| --- | --- | --- | --- | --- | --- | --- |
| Go gopher design | Design reference | Gopher component colors and shape | Renee French | https://go.dev/blog/gopher | CC BY 3.0 (to verify) | Procedural 3D stand-in; design credit only |
| Tux (Linux penguin) | Design reference | Tux character, procedural | Larry Ewing | https://isc.tamu.edu/~lewing/linux/ | Credit requested (to verify) | Procedural 3D stand-in; design credit only |
| Ferris the crab | Design reference | Ferris cameo, procedural | Karen Rustad Tolva | https://rustacean.net/ | CC0 (to verify) | Procedural 3D stand-in; design credit only |

These are design references for procedural geometry, not downloaded files.
Licenses are marked "to verify" because online verification was not performed
in Phase 0. If verification fails, the designs will be adjusted to avoid
trademark issues.

## Procedural mascots

| Asset | Type | Where used | Author / source | URL | License | Attribution required | Date added | Modifications |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Go gopher (procedural) | 3D mesh | Home station | Renee French (original character) | https://go.dev/blog/gopher | CC BY 3.0 (to verify) | yes | 2026-12 | Procedural stand-in |
| Tux (procedural) | 3D mesh | Experience station | Larry Ewing (original character) | https://isc.tamu.edu/~lewing/linux/ | to verify | yes | 2026-12 | Procedural stand-in |
| Ferris (procedural) | 3D mesh | Skills station | Karen Rustad Tolva (original character) | https://rustacean.net/ | CC0 (to verify) | no | 2026-12 | Procedural stand-in |
