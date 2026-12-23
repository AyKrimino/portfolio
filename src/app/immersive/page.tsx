import type { Metadata } from "next";
import ImmersiveEntry from "@/components/immersive/ImmersiveEntry";
import ImmersiveDisabled from "@/components/immersive/ImmersiveDisabled";
import { IMMERSIVE_ENABLED } from "@/lib/features";

const TITLE = "Ayoub Krimi — Immersive 3D Mode";
const DESCRIPTION =
    "An interactive 3D tour of Ayoub Krimi's portfolio: projects, experience, skills, resume and contact in a scroll-driven Signal Archipelago. Normal mode stays one click away.";
const CANONICAL = "https://aykrimino.github.io/portfolio/";

export const metadata: Metadata = IMMERSIVE_ENABLED
    ? {
          title: TITLE,
          description: DESCRIPTION,
          alternates: {
              canonical: CANONICAL,
          },
          openGraph: {
              title: TITLE,
              description: DESCRIPTION,
              url: `${CANONICAL}immersive/`,
              siteName: "Ayoub Krimi Portfolio",
              locale: "en_US",
              type: "website",
          },
      }
    : {
          robots: {
              index: false,
              follow: false,
          },
      };

export default function ImmersivePage() {
    if (!IMMERSIVE_ENABLED) return <ImmersiveDisabled />;
    return <ImmersiveEntry />;
}
