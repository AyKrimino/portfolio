"use client";

import Link from "next/link";
import { ArrowDown, ArrowRight, Box, Terminal } from "lucide-react";
import { setStoredMode } from "@/lib/immersive-storage";
import HeroTopology from "./three/HeroTopology";
import { useI18n } from "@/i18n/I18nProvider";
import { IMMERSIVE_ENABLED } from "@/lib/features";

const TECH_LOGOS = [
  { path: "golang-logo.svg", alt: "Go" },
  { path: "typescript-logo.svg", alt: "TypeScript" },
  { path: "reactjs-logo.svg", alt: "React" },
  { path: "nextjs-logo.svg", alt: "Next.js" },
  { path: "docker-logo.svg", alt: "Docker" },
  { path: "postgres-logo.svg", alt: "PostgreSQL" },
  { path: "redis-logo.svg", alt: "Redis" },
  { path: "python-logo.svg", alt: "Python" },
  { path: "linux-logo.svg", alt: "Linux" },
  { path: "github-logo.svg", alt: "GitHub" },
  { path: "git-logo.svg", alt: "Git" },
  { path: "neovim-logo.svg", alt: "Neovim" },
];

const HeroSection = () => {
  const { t } = useI18n();

  return (
    <section
      id="hero-section"
      className="relative flex min-h-screen flex-col justify-center gap-10 overflow-hidden py-[clamp(4rem,9vh,7rem)]"
    >
      {/* Topology backdrop: subtle, masked so copy stays clear */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 select-none opacity-50 dark:opacity-60"
        style={{
          maskImage:
            "radial-gradient(closest-side at 60% 42%, transparent 0%, transparent 26%, #000 74%)",
          WebkitMaskImage:
            "radial-gradient(closest-side at 60% 42%, transparent 0%, transparent 26%, #000 74%)",
        }}
      >
        <HeroTopology />
      </div>

      <div className="relative z-10 grid w-full gap-10 lg:grid-cols-[minmax(0,1.15fr)_minmax(0,0.85fr)] lg:items-center lg:gap-12">
        {/* Identity column */}
        <div className="flex flex-col gap-6 sm:gap-7">
          <span className="inline-flex w-fit items-center gap-2 rounded-full border border-border bg-background/70 px-3 py-1 text-label text-muted-foreground backdrop-blur-sm">
            <span aria-hidden="true" className="relative flex h-2 w-2">
              <span className="absolute inline-flex h-full w-full rounded-full bg-signal/40 animate-pulse-signal" />
              <span className="relative inline-flex h-2 w-2 rounded-full bg-signal" />
            </span>
            {t("hero.status")}
          </span>

          <div className="flex flex-col gap-2">
            <p className="font-mono text-label uppercase tracking-[0.18em] text-muted-foreground">
              Ayoub Krimi
            </p>
            <h1 className="text-display-xl text-foreground">
              {t("hero.roleLine1")}
              <br />
              <span className="text-muted-foreground">{t("hero.roleLine2")}</span>
            </h1>
          </div>

          <p className="max-w-xl text-base leading-relaxed text-muted-foreground sm:max-w-2xl sm:text-lg lg:text-xl">
            {t("hero.intro")}
          </p>

          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1.5 rounded-[4px] border border-border bg-card px-3 py-1 font-mono text-micro uppercase tracking-[0.14em] text-foreground">
              <span aria-hidden="true" className="h-1.5 w-1.5 rounded-full bg-signal" />
              {t("hero.focusBadge")}
            </span>
          </div>

          <div className="flex flex-col items-start gap-3 pt-2 sm:flex-row sm:items-center sm:gap-4">
            <a
              href="#projects-section"
              className="group inline-flex h-11 items-center gap-2 rounded-[4px] bg-primary px-5 text-sm font-medium text-primary-foreground transition-colors duration-[var(--duration-fast)] ease-standard hover:bg-primary/90"
            >
              {t("hero.viewProjects")}
              <ArrowRight className="h-4 w-4 transition-transform duration-[var(--duration-fast)] ease-standard group-hover:translate-x-0.5 rtl:rotate-180 rtl:group-hover:-translate-x-0.5" />
            </a>
            <a
              href="#contact-section"
              className="group inline-flex h-11 items-center gap-2 rounded-[4px] border border-border px-5 text-sm font-medium text-foreground transition-colors duration-[var(--duration-fast)] ease-standard hover:bg-accent"
            >
              {t("hero.contactMe")}
            </a>
            {IMMERSIVE_ENABLED && (
              <Link
                href="/immersive"
                onClick={() => setStoredMode("3d")}
                className="group inline-flex h-11 items-center gap-2 rounded-[4px] px-2 text-sm font-medium text-muted-foreground transition-colors duration-[var(--duration-fast)] ease-standard hover:text-foreground"
              >
                <Box className="h-4 w-4 transition-colors duration-[var(--duration-fast)] group-hover:text-foreground" />
                {t("hero.explore3d")}
              </Link>
            )}
          </div>
        </div>

        {/* System status panel */}
        <div className="relative">
          <div className="rounded-[6px] border border-border bg-card/80 p-5 font-mono text-sm backdrop-blur-sm sm:p-6">
            <div className="flex items-center justify-between border-b border-border pb-3">
              <span className="flex items-center gap-2 text-muted-foreground">
                <Terminal className="h-4 w-4 text-signal" aria-hidden="true" />
                {t("hero.panelTitle")}
              </span>
              <span className="flex items-center gap-1.5 text-micro uppercase tracking-[0.14em] text-muted-foreground">
                <span aria-hidden="true" className="h-1.5 w-1.5 rounded-full bg-signal animate-pulse-signal" />
                {t("hero.online")}
              </span>
            </div>
            <dl className="mt-4 space-y-3">
              <div className="flex flex-col gap-0.5 sm:flex-row sm:items-baseline sm:gap-3">
                <dt className="w-24 shrink-0 text-micro uppercase tracking-[0.14em] text-muted-foreground">
                  {t("hero.roleLabel")}
                </dt>
                <dd className="text-foreground">{t("hero.roleFull")}</dd>
              </div>
              <div className="flex flex-col gap-0.5 sm:flex-row sm:items-baseline sm:gap-3">
                <dt className="w-24 shrink-0 text-micro uppercase tracking-[0.14em] text-muted-foreground">
                  {t("hero.focusLabel")}
                </dt>
                <dd className="text-foreground">{t("hero.focusBadge")}</dd>
              </div>
              <div className="flex flex-col gap-0.5 sm:flex-row sm:items-baseline sm:gap-3">
                <dt className="w-24 shrink-0 text-micro uppercase tracking-[0.14em] text-muted-foreground">
                  {t("hero.availabilityLabel")}
                </dt>
                <dd className="text-foreground">{t("hero.status")}</dd>
              </div>
            </dl>
            <div className="mt-5 border-t border-border pt-3 text-micro text-muted-foreground">
              <bdi dir="ltr">
                <span aria-hidden="true" className="text-signal">$</span> {t("hero.command")}
              </bdi>
            </div>
          </div>
        </div>
      </div>

      {/* Tech logos marquee */}
      <div className="relative z-10 mt-2 w-full">
        <div className="flex w-max animate-marquee-reverse gap-2 hover:[animation-play-state:paused] sm:gap-3 md:gap-4">
          {[...TECH_LOGOS, ...TECH_LOGOS].map((logo, index) => (
            <div
              key={`${logo.path}-${index}`}
              className="flex shrink-0 items-center justify-center p-1"
            >
              <img
                src={logo.path}
                alt={logo.alt}
                loading="lazy"
                className="aspect-square h-8 w-8 object-contain opacity-40 grayscale transition duration-[var(--duration-base)] ease-out hover:opacity-90 hover:grayscale-0 sm:h-10 sm:w-10 md:h-12 md:w-12"
              />
            </div>
          ))}
        </div>
      </div>

      <div className="absolute bottom-6 left-1/2 z-10 flex -translate-x-1/2 flex-col items-center gap-1.5 sm:bottom-8">
        <span className="text-micro uppercase tracking-[0.2em] text-muted-foreground">
          {t("hero.scroll")}
        </span>
        <ArrowDown className="h-3.5 w-3.5 animate-pulse-signal text-muted-foreground sm:h-4 sm:w-4" />
      </div>
    </section>
  );
};

export default HeroSection;
