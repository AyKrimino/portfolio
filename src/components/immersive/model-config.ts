/**
 * Model config map for ModelOrFallback. Every wanted GLB is listed here with
 * its target path and transform; `available: false` means no GLB file exists
 * yet, so the procedural stand-in renders and no network request is made.
 * When a GLB arrives at public/models/<id>.glb, set available to true and
 * tune scale/offset/rotation. See docs/ai/MODEL_MANIFEST.md.
 */
export type ModelId =
  | "gopher"
  | "parking-barrier"
  | "ticket-kiosk"
  | "retro-terminal";

export type ModelTier = "low" | "medium" | "high";

export type ModelConfig = {
  id: ModelId;
  /** Public path (basePath is applied in ModelOrFallback). */
  file: string;
  /** True only when the GLB exists in public/models/. */
  available: boolean;
  scale: number;
  offset: [number, number, number];
  rotation: [number, number, number];
  /** Clip names by role; procedural stand-ins are used when a model has no rig. */
  animations?: Record<string, string>;
  /** Optional per-tier overrides (scale and hidden part names). */
  tierLod?: Partial<Record<ModelTier, { scale?: number; hide?: string[] }>>;
};

export const MODEL_CONFIG: Record<ModelId, ModelConfig> = {
  gopher: {
    id: "gopher",
    file: "/models/gopher.glb",
    available: false,
    scale: 1,
    offset: [0, 0, 0],
    rotation: [0, 0, 0],
    animations: { idle: "idle", wave: "wave" },
  },
  "parking-barrier": {
    id: "parking-barrier",
    file: "/models/parking-barrier.glb",
    available: false,
    scale: 1,
    offset: [0, 0, 0],
    rotation: [0, 0, 0],
    animations: { lift: "lift" },
  },
  "ticket-kiosk": {
    id: "ticket-kiosk",
    file: "/models/ticket-kiosk.glb",
    available: false,
    scale: 1,
    offset: [0, 0, 0],
    rotation: [0, 0, 0],
    animations: { print: "print" },
  },
  "retro-terminal": {
    id: "retro-terminal",
    file: "/models/retro-terminal.glb",
    available: false,
    scale: 1,
    offset: [0, 0, 0],
    rotation: [0, 0, 0],
    animations: { boot: "boot" },
  },
};
