"use client";

import { useEffect, useState } from "react";

export type EligibilityReason =
  | "webgl"
  | "reduced-motion"
  | "save-data"
  | "low-end";

export type Eligibility = {
  checked: boolean;
  webgl: boolean;
  reducedMotion: boolean;
  saveData: boolean;
  lowEnd: boolean;
  reasons: EligibilityReason[];
};

type NavigatorWithHints = Navigator & {
  deviceMemory?: number;
  connection?: { saveData?: boolean };
};

function hasWebGL(): boolean {
  try {
    const canvas = document.createElement("canvas");
    const gl =
      canvas.getContext("webgl2") ??
      canvas.getContext("webgl") ??
      canvas.getContext("experimental-webgl");
    if (!gl) return false;
    // Release the probe context right away so it does not count against the
    // browser's WebGL context limit.
    const context = gl as WebGLRenderingContext;
    context.getExtension("WEBGL_lose_context")?.loseContext();
    return true;
  } catch {
    return false;
  }
}

export function detectEligibility(): Eligibility {
  const nav = navigator as NavigatorWithHints;
  const webgl = hasWebGL();
  const reducedMotion = window.matchMedia(
    "(prefers-reduced-motion: reduce)",
  ).matches;
  const saveData = Boolean(nav.connection?.saveData);

  const memory = nav.deviceMemory ?? 8;
  const cores = nav.hardwareConcurrency ?? 8;
  const coarse = window.matchMedia("(pointer: coarse)").matches;
  const small = window.innerWidth < 768;
  const lowEnd =
    memory <= 2 || cores <= 2 || (coarse && small && memory <= 4);

  const reasons: EligibilityReason[] = [];
  if (!webgl) reasons.push("webgl");
  if (reducedMotion) reasons.push("reduced-motion");
  if (saveData) reasons.push("save-data");
  if (lowEnd) reasons.push("low-end");

  return { checked: true, webgl, reducedMotion, saveData, lowEnd, reasons };
}

const INITIAL: Eligibility = {
  checked: false,
  webgl: true,
  reducedMotion: false,
  saveData: false,
  lowEnd: false,
  reasons: [],
};

/** Device capability checks, run on the client after mount. */
export function useEligibility(): Eligibility {
  const [state, setState] = useState<Eligibility>(INITIAL);

  useEffect(() => {
    const update = () => setState(detectEligibility());
    update();
    const query = window.matchMedia("(prefers-reduced-motion: reduce)");
    query.addEventListener("change", update);
    return () => query.removeEventListener("change", update);
  }, []);

  return state;
}
