import * as THREE from "three";

/** Resolve a CSS color string (oklch, rgb, …) to a THREE.Color via a 1×1 canvas. */
export function resolveCssColor(cssValue: string, fallback: string): THREE.Color {
  const color = new THREE.Color(fallback);
  const value = cssValue.trim();
  if (!value) return color;

  try {
    const canvas = document.createElement("canvas");
    canvas.width = 1;
    canvas.height = 1;
    const ctx = canvas.getContext("2d", { willReadFrequently: true });
    if (!ctx) return color;
    ctx.fillStyle = "#000000";
    ctx.fillStyle = value;
    ctx.fillRect(0, 0, 1, 1);
    const data = ctx.getImageData(0, 0, 1, 1).data;
    color.setRGB(data[0] / 255, data[1] / 255, data[2] / 255, THREE.SRGBColorSpace);
  } catch {
    // keep fallback
  }
  return color;
}

export type ScenePalette = {
  /** Sky / fog / background. */
  sky: THREE.Color;
  /** Main body color (graphite objects in both themes). */
  surface: THREE.Color;
  /** Lighter body panels. */
  surfaceAlt: THREE.Color;
  /** Hairlines, rims, sea grid. */
  edge: THREE.Color;
  /** Amber signal accent (emissive). */
  signal: THREE.Color;
  /** Warm tan (mascot body). */
  warm: THREE.Color;
  /** Near-white paper (belly, eyes, teeth). */
  paper: THREE.Color;
  /** Near-black (pupils, nose). */
  ink: THREE.Color;
};

/** Read the scene palette from the CSS custom properties of the active theme. */
export function readPalette(isDark: boolean): ScenePalette {
  const root =
    document.querySelector<HTMLElement>(".immersive") ?? document.documentElement;
  const styles = getComputedStyle(root);
  const read = (name: string) => styles.getPropertyValue(name);
  const sky = resolveCssColor(read("--background"), isDark ? "#0b0d0c" : "#f7f5ef");
  const signal = resolveCssColor(read("--signal"), isDark ? "#f0b45e" : "#d18f3f");
  const warm = resolveCssColor(read("--chart-4"), isDark ? "#a68a62" : "#c8a67a");

  return {
    sky,
    surface: isDark
      ? resolveCssColor(read("--card"), "#151816")
      : resolveCssColor(read("--foreground"), "#1d211c"),
    surfaceAlt: isDark
      ? resolveCssColor(read("--secondary"), "#262b27")
      : resolveCssColor(read("--muted-foreground"), "#4b534d"),
    edge: resolveCssColor(read("--muted-foreground"), isDark ? "#bdc4bc" : "#59615b"),
    signal,
    warm,
    paper: isDark
      ? resolveCssColor(read("--foreground"), "#f2eee2")
      : resolveCssColor(read("--card"), "#fdfbf5"),
    ink: new THREE.Color(isDark ? "#0a0c0b" : "#121412"),
  };
}
