/**
 * Build-time stand-in for ImmersiveEntry when NEXT_PUBLIC_HIDE_3D is true
 * (see next.config.ts). It keeps the immersive shell, three.js and
 * postprocessing out of the bundle.
 */
export default function ImmersiveEntryDisabled() {
  return null;
}
