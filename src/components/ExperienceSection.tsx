"use client";

import { useState } from "react";
import { Card, CardHeader, CardTitle, CardContent } from "./ui/card";
import {
  MapPin,
  Calendar,
  Server,
  Plane,
  ChevronDown,
} from "lucide-react";
import { useI18n } from "@/i18n/I18nProvider";

const EXPERIENCE_COMPANY = "Asteroidea";
const EXPERIENCE_COMPANY_URL = "https://asteroidea.co/";

const CONTRIBUTION_KEYS = [0, 1, 2, 3].map((i) => `experience.contributions.${i}`);
const MORE_CONTRIBUTION_KEYS = [0, 1, 2, 3].map(
  (i) => `experience.moreContributions.${i}`,
);

const TECH_STACK = [
  "Go",
  "PostgreSQL",
  "NATS",
  "React",
  "Tailwind CSS",
  "Docker",
  "REST APIs",
  "SSE",
  "Linux",
];

const TECH_LOGOS: Record<string, string> = {
  Go: "golang-logo.svg",
  PostgreSQL: "postgres-logo.svg",
  React: "reactjs-logo.svg",
  Docker: "docker-logo.svg",
  NATS: "nats-logo.png",
  Linux: "linux-logo.svg",
};

const ExperienceSection = () => {
  const [expanded, setExpanded] = useState(false);
  const { t } = useI18n();

  return (
    <section
      id="experience-section"
      className="min-h-screen w-full max-w-3xl mx-auto py-[clamp(5rem,10vh,7.5rem)] flex flex-col justify-center"
    >
      <div className="flex items-center gap-3 mb-10">
        <span
          aria-hidden="true"
          className="h-6 w-1 rounded-full bg-signal"
        />
        <h2 className="text-display-lg text-foreground">{t("experience.heading")}</h2>
      </div>

      <div className="relative">
        <div
          className="absolute start-[15px] top-2 bottom-2 w-px bg-border sm:start-[19px]"
          aria-hidden="true"
        />

        <div className="space-y-10">
          <div className="relative ps-10 sm:ps-14">
            <span
              className="absolute start-0 top-1.5 flex h-8 w-8 items-center justify-center rounded-full border-2 border-green-500 bg-background"
              aria-hidden="true"
            >
              <span className="relative flex h-2.5 w-2.5">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-green-400 opacity-75" />
                <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-green-500" />
              </span>
            </span>

            <Card className="group relative overflow-hidden border-border/60 hover:border-border transition-colors duration-300">
              <div className="absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-primary/60 to-primary/20 opacity-0 group-hover:opacity-100 transition-opacity duration-300" />

              <CardHeader>
                <div className="flex items-start justify-between gap-4 flex-wrap">
                  <div className="flex items-center gap-3 flex-wrap">
                    <CardTitle className="text-lg sm:text-xl">
                      {t("experience.role")}
                    </CardTitle>
                    <span className="flex items-center gap-1 text-xs font-medium text-green-600 dark:text-green-400 bg-green-500/10 px-2 py-0.5 rounded-full">
                      {t("experience.current")}
                    </span>
                  </div>
                  <span className="shrink-0 text-xs text-muted-foreground mt-1">
                    {t("experience.period")}
                  </span>
                </div>

                <div className="flex flex-wrap items-center gap-x-3 gap-y-1 mt-1">
                  <a
                    href={EXPERIENCE_COMPANY_URL}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-sm font-medium text-foreground hover:underline"
                  >
                    {EXPERIENCE_COMPANY}
                  </a>
                  <span className="flex items-center gap-1 text-xs text-muted-foreground">
                    <MapPin className="h-3 w-3" />
                    {t("experience.location")}
                  </span>
                  <span className="flex items-center gap-1 text-xs text-muted-foreground">
                    <Calendar className="h-3 w-3" />
                    {t("experience.period")}
                  </span>
                </div>
              </CardHeader>

              <CardContent className="pt-0 space-y-6">
                <p className="text-sm text-muted-foreground leading-relaxed">
                  {t("experience.description")}
                </p>

                <div className="rounded-[6px] border border-signal/30 bg-signal/5 p-4">
                  <div className="flex items-center gap-2">
                    <Server
                      className="h-4 w-4 text-signal-ink"
                      aria-hidden="true"
                    />
                    <span className="text-micro uppercase tracking-[0.18em] text-muted-foreground">
                      {t("experience.achievementLabel")}
                    </span>
                  </div>
                  <p className="mt-2 text-2xl font-semibold text-foreground">
                    {t("experience.achievementTitle")}
                  </p>
                  <div className="mt-2 flex flex-wrap items-center gap-2">
                    <span className="inline-flex items-center gap-1 text-xs font-medium text-green-600 dark:text-green-400 bg-green-500/10 px-2 py-0.5 rounded-full">
                      {t("experience.inProduction")}
                    </span>
                    <span className="inline-flex items-center gap-1 text-xs font-medium text-muted-foreground bg-muted/50 px-2 py-0.5 rounded-full">
                      <Plane className="h-3 w-3 rtl:-scale-x-100" aria-hidden="true" />
                      {t("experience.planned")}
                    </span>
                  </div>
                  <p className="mt-2 text-xs text-muted-foreground leading-relaxed">
                    {t("experience.plannedNote")}
                  </p>
                </div>

                <div>
                  <h3 className="text-micro uppercase tracking-[0.18em] text-muted-foreground mb-3">
                    {t("experience.contributionsLabel")}
                  </h3>
                  <ul className="space-y-2">
                    {CONTRIBUTION_KEYS.map((key) => (
                      <li
                        key={key}
                        className="flex gap-2 text-sm text-muted-foreground leading-relaxed"
                      >
                        <span className="mt-2 h-1 w-1 rounded-full bg-foreground/40 shrink-0" />
                        {t(key)}
                      </li>
                    ))}
                  </ul>

                  <div
                    id="experience-more"
                    className={`grid transition-[grid-template-rows] duration-[var(--duration-slow)] ease-out ${
                      expanded ? "grid-rows-[1fr]" : "grid-rows-[0fr]"
                    }`}
                  >
                    <div className="overflow-hidden">
                      <ul className="space-y-2 mt-2">
                        {MORE_CONTRIBUTION_KEYS.map((key) => (
                          <li
                            key={key}
                            className="flex gap-2 text-sm text-muted-foreground leading-relaxed"
                          >
                            <span className="mt-2 h-1 w-1 rounded-full bg-foreground/40 shrink-0" />
                            {t(key)}
                          </li>
                        ))}
                      </ul>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => setExpanded((v) => !v)}
                    aria-expanded={expanded}
                    aria-controls="experience-more"
                    className="group mt-4 inline-flex w-fit items-center gap-2 rounded-[4px] border border-border px-4 py-2 text-sm font-medium text-foreground transition-colors duration-[var(--duration-fast)] ease-standard hover:bg-accent focus-visible:outline-none"
                  >
                    <span>
                      {expanded
                        ? t("experience.showLess")
                        : t("experience.showMore")}
                    </span>
                    <ChevronDown
                      className={`h-4 w-4 transition-transform duration-[var(--duration-base)] ease-standard ${
                        expanded ? "rotate-180" : ""
                      }`}
                      aria-hidden="true"
                    />
                  </button>
                </div>

                <div>
                  <h3 className="text-micro uppercase tracking-[0.18em] text-muted-foreground mb-3">
                    {t("experience.technologiesLabel")}
                  </h3>
                  <div className="flex flex-wrap gap-1.5">
                    {TECH_STACK.map((tech) => (
                      <span
                        key={tech}
                        className="inline-flex items-center gap-1 text-xs px-2.5 py-1 rounded-full bg-secondary text-secondary-foreground/80"
                      >
                        {TECH_LOGOS[tech] && (
                          // eslint-disable-next-line @next/next/no-img-element
                          <img
                            src={TECH_LOGOS[tech]}
                            alt=""
                            className="w-3.5 h-3.5"
                          />
                        )}
                        {tech}
                      </span>
                    ))}
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </section>
  );
};

export default ExperienceSection;
