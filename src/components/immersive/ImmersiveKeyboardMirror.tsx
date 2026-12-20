"use client";

import { INTERACTABLES } from "@/lib/immersive-interactables";

type Props = {
  onInteract: (id: string) => void;
};

/**
 * Visually hidden DOM mirror of every interactable, in station order.
 * Keyboard users can Tab through and activate with Enter/Space, producing
 * the same result as a tap on the 3D object. The matching 3D object gets a
 * highlight via the existing focus styles.
 */
export default function ImmersiveKeyboardMirror({ onInteract }: Props) {
  const sorted = [...INTERACTABLES].sort(
    (a, b) => a.keyboardOrder - b.keyboardOrder,
  );

  return (
    <div className="sr-only" aria-label="Interactive objects">
      <ul>
        {sorted.map((item) => (
          <li key={item.id}>
            <button
              type="button"
              onClick={() => onInteract(item.id)}
              onKeyDown={(event) => {
                if (event.key === "Enter" || event.key === " ") {
                  event.preventDefault();
                  onInteract(item.id);
                }
              }}
            >
              {item.label}
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
}
