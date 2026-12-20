import type { Metadata } from "next";
import ImmersiveEntry from "@/components/immersive/ImmersiveEntry";

const TITLE = "Ayoub Krimi — Immersive 3D Mode";
const DESCRIPTION =
    "An interactive 3D tour of Ayoub Krimi's portfolio: projects, experience, skills, resume and contact in a scroll-driven Signal Archipelago. Normal mode stays one click away.";
const CANONICAL = "https://aykrimino.github.io/portfolio/";

export const metadata: Metadata = {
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
};

export default function ImmersivePage() {
    return <ImmersiveEntry />;
}
