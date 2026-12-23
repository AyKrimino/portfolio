/**
 * Build-time feature flags.
 *
 * This is a static export (GitHub Pages), so NEXT_PUBLIC_* values are inlined
 * when `next build` runs, not read at runtime. Set NEXT_PUBLIC_HIDE_3D in
 * `.env.production` (or `.env.local` for local dev) to switch the immersive 3D
 * mode on or off. This is the only file that reads the env variable.
 */
export const IMMERSIVE_ENABLED = process.env.NEXT_PUBLIC_HIDE_3D !== "true";
