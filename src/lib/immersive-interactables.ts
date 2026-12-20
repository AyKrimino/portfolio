import data from "./immersive-interactables.json";

export type InteractableEntityType =
  | "station"
  | "project"
  | "role"
  | "education"
  | "skill"
  | "resume"
  | "contact"
  | "decoration"
  | "secret";

export type TapBehavior =
  | "open-panel"
  | "focus-camera"
  | "filter-skill"
  | "open-link"
  | "react-only"
  | "react-and-bubble"
  | "discover-secret";

export type HitShape = "box" | "sphere" | "cylinder" | "plane";

export type HitProxy = { shape: HitShape; size: "small" | "medium" | "large" };

export type CameraFocus = {
  position: [number, number, number];
  target: [number, number, number];
} | null;

export type Interactable = {
  id: string;
  entityType: InteractableEntityType;
  entityId: string | null;
  descriptionSource: string | null;
  tapBehavior: TapBehavior;
  cameraFocus: CameraFocus;
  animation: string;
  feedback: string[];
  hitProxy: HitProxy;
  keyboardOrder: number;
  station: number;
  label: string;
};

export const INTERACTABLES: Interactable[] = data as Interactable[];

export function getInteractable(id: string): Interactable | undefined {
  return INTERACTABLES.find((item) => item.id === id);
}

export function interactablesByStation(station: number): Interactable[] {
  return INTERACTABLES.filter((item) => item.station === station).sort(
    (a, b) => a.keyboardOrder - b.keyboardOrder,
  );
}

export function contentInteractables(): Interactable[] {
  return INTERACTABLES.filter(
    (item) => item.entityType !== "decoration" && item.entityType !== "secret",
  );
}
