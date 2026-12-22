"use client";

import {
  User,
  Lightbulb,
  Building2,
  Sparkles,
  Server,
  Network,
  Wifi,
  Gamepad2,
  Terminal,
} from "lucide-react";
import { useI18n } from "@/i18n/I18nProvider";

// Shared with immersive mode (outline). Kept unchanged in English.
export const ABOUT_INTRO =
  "I'm a curious software engineer passionate about backend development, networking, and systems programming.";

export const ABOUT_MINDSET =
  "I enjoy understanding how things work internally, exploring technical challenges, and building software that solves real problems.";

export const ABOUT_PERSPECTIVE =
  "My experience at Asteroidea, combined with personal projects, has helped me develop a practical, hands-on engineering mindset.";

export const ABOUT_INTERESTS = [
  { key: "backend", label: "Backend Engineering", icon: Server },
  { key: "distributed", label: "Distributed Systems", icon: Network },
  { key: "networking", label: "Networking", icon: Wifi },
  { key: "gamedev", label: "2D Game Development", icon: Gamepad2 },
  { key: "linux", label: "Linux & Systems Programming", icon: Terminal },
];

export const ABOUT_PARAGRAPHS = [
  { icon: User, title: "Introduction", content: ABOUT_INTRO },
  { icon: Lightbulb, title: "Engineering mindset", content: ABOUT_MINDSET },
  { icon: Building2, title: "Professional perspective", content: ABOUT_PERSPECTIVE },
  { icon: Sparkles, title: "Interests", content: ABOUT_INTERESTS.map((i) => i.label).join(", ") },
];

type BlockProps = {
  icon: React.ComponentType<{ className?: string }>;
  title: string;
  content: string;
};

const Block = ({ icon: Icon, title, content }: BlockProps) => (
  <div className="flex items-start gap-4">
    <div className="mt-0.5 shrink-0 rounded-[4px] border border-border bg-card p-2 text-signal-ink">
      <Icon className="h-4 w-4" aria-hidden="true" />
    </div>
    <div className="min-w-0">
      <h3 className="text-heading text-foreground">{title}</h3>
      <p className="mt-1.5 text-sm leading-relaxed text-muted-foreground sm:text-base">
        {content}
      </p>
    </div>
  </div>
);

const AboutSection = () => {
  const { t } = useI18n();

  return (
    <section
      id="about-section"
      className="min-h-screen w-full max-w-3xl mx-auto py-[clamp(5rem,10vh,7.5rem)] flex flex-col justify-center"
    >
      <div className="flex flex-col gap-10 lg:grid lg:grid-cols-[minmax(0,1fr)_minmax(0,1.25fr)] lg:items-start lg:gap-16">
        {/* Start rail: heading + pull-quote intro */}
        <div className="flex flex-col gap-6">
          <div className="flex items-center gap-3">
            <span
              aria-hidden="true"
              className="h-6 w-1 rounded-full bg-signal"
            />
            <h2 className="text-display-lg text-foreground">{t("about.heading")}</h2>
          </div>

          <p className="border-s-2 border-signal/40 ps-5 text-lg leading-relaxed text-foreground/90 sm:text-xl">
            {t("about.intro")}
          </p>
        </div>

        {/* End rail: details */}
        <div className="flex flex-col gap-8">
          <div className="space-y-6">
            <Block
              icon={Lightbulb}
              title={t("about.mindsetTitle")}
              content={t("about.mindset")}
            />
            <Block
              icon={Building2}
              title={t("about.perspectiveTitle")}
              content={t("about.perspective")}
            />
          </div>

          <div>
            <div className="flex items-center gap-2">
              <span
                aria-hidden="true"
                className="h-3 w-1 rounded-full bg-signal/60"
              />
              <h3 className="text-micro uppercase tracking-[0.18em] text-muted-foreground">
                {t("about.interestsLabel")}
              </h3>
            </div>
            <ul className="mt-3 flex flex-wrap gap-2">
              {ABOUT_INTERESTS.map(({ key, icon: Icon }) => {
                const label = t(`about.interests.${key}`);
                return (
                  <li key={key}>
                    <span className="inline-flex items-center gap-1.5 rounded-full border border-border bg-card px-3 py-1.5 text-xs text-foreground transition-colors duration-[var(--duration-fast)] ease-standard hover:border-signal/50">
                      <Icon
                        className="h-3.5 w-3.5 text-signal-ink"
                        aria-hidden="true"
                      />
                      {label}
                    </span>
                  </li>
                );
              })}
            </ul>
          </div>
        </div>
      </div>
    </section>
  );
};

export default AboutSection;
