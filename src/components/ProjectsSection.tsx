"use client";

import { useState } from "react";
import type { ComponentType } from "react";
import {
  Github,
  Star,
  Gamepad2,
  Database,
  Terminal,
  Code2,
  ChevronDown,
  ArrowUpRight,
  Sparkles,
} from "lucide-react";
import type { ShowcaseProject } from "@/data/projects-showcase";
import { useShowcaseProjects } from "@/i18n/content";
import { useI18n } from "@/i18n/I18nProvider";

const FLAGSHIP_ICONS: Record<string, ComponentType<{ className?: string }>> = {
  gotron: Gamepad2,
  kriminodb: Database,
  sysact: Terminal,
};

const FlagshipCard = ({ project }: { project: ShowcaseProject }) => {
  const { t } = useI18n();
  const Icon = FLAGSHIP_ICONS[project.slug] ?? Code2;

  return (
    <article className="group relative overflow-hidden rounded-[6px] border border-border bg-card p-5 transition-colors duration-[var(--duration-fast)] ease-standard hover:border-signal/40 sm:p-6">
      <div className="absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-signal/60 to-signal/10 opacity-0 transition-opacity duration-[var(--duration-base)] ease-standard group-hover:opacity-100" />

      <div className="flex items-start justify-between gap-4">
        <div className="flex items-center gap-3">
          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-[4px] border border-border bg-background text-signal-ink">
            <Icon className="h-4 w-4" aria-hidden="true" />
          </span>
          <div className="min-w-0">
            <h3 className="text-heading text-foreground">
              {project.shortTitle}
            </h3>
            {project.title !== project.shortTitle && (
              <p className="text-sm text-muted-foreground">
                {project.title}
              </p>
            )}
          </div>
        </div>

        <div className="flex shrink-0 flex-wrap items-center justify-end gap-1.5">
          {project.inDevelopment && (
            <span className="inline-flex items-center gap-1 rounded-full bg-signal/10 px-2.5 py-0.5 text-xs font-medium text-signal-ink">
              <span
                aria-hidden="true"
                className="h-1.5 w-1.5 rounded-full bg-signal animate-pulse-signal"
              />
              {t("projects.inDevelopment")}
            </span>
          )}
          {project.date && !project.inDevelopment && (
            <span className="text-xs text-muted-foreground">{project.date}</span>
          )}
        </div>
      </div>

      <p className="mt-4 text-sm leading-relaxed text-muted-foreground">
        {project.description}
      </p>

      {(project.practical || project.starsLabel) && (
        <div className="mt-3 flex flex-wrap items-center gap-1.5">
          {project.practical && (
            <span className="inline-flex items-center gap-1 rounded-full bg-secondary px-2.5 py-0.5 text-xs font-medium text-secondary-foreground/80">
              <Sparkles className="h-3 w-3" aria-hidden="true" />
              {t("projects.solvesRealProblem")}
            </span>
          )}
          {project.starsLabel && (
            <span className="inline-flex items-center gap-1 rounded-full bg-secondary px-2.5 py-0.5 text-xs font-medium text-secondary-foreground/80">
              <Star className="h-3 w-3 fill-current text-signal-ink" aria-hidden="true" />
              {project.starsLabel}
            </span>
          )}
        </div>
      )}

      <div className="mt-4 flex flex-wrap gap-1.5">
        {project.techStack.map((tech) => (
          <span
            key={tech}
            className="rounded-full border border-border bg-transparent px-2.5 py-1 text-xs text-foreground/80"
          >
            {tech}
          </span>
        ))}
      </div>

      <div className="mt-5 flex flex-wrap items-center gap-3 border-t border-border pt-4">
        <a
          href={project.github}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-1.5 text-sm font-medium text-muted-foreground transition-colors duration-[var(--duration-fast)] ease-standard hover:text-foreground"
        >
          <Github className="h-4 w-4" aria-hidden="true" />
          {t("projects.source")}
          <ArrowUpRight className="h-3.5 w-3.5 rtl:-scale-x-100" aria-hidden="true" />
        </a>
        {project.liveDemo && (
          <a
            href={project.liveDemo}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 text-sm font-medium text-muted-foreground transition-colors duration-[var(--duration-fast)] ease-standard hover:text-foreground"
          >
            {t("projects.liveDemo")}
          </a>
        )}
      </div>
    </article>
  );
};

const BeyondCard = ({ project }: { project: ShowcaseProject }) => {
  const [expanded, setExpanded] = useState(false);
  const { t } = useI18n();

  return (
    <article className="group relative overflow-hidden rounded-[6px] border border-border bg-card/60 p-4 transition-colors duration-[var(--duration-fast)] ease-standard hover:border-signal/30">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <h3 className="text-base font-semibold text-foreground">
            {project.shortTitle}
          </h3>
          {project.title !== project.shortTitle && (
            <p className="text-micro text-muted-foreground">
              {project.title}
            </p>
          )}
        </div>
        {project.inDevelopment && (
          <span className="inline-flex items-center gap-1 rounded-full bg-signal/10 px-2 py-0.5 text-[10px] font-medium text-signal-ink">
            {t("projects.inDevShort")}
          </span>
        )}
      </div>

      <div className="mt-2 flex flex-wrap gap-1">
        {project.techStack.map((tech) => (
          <span
            key={tech}
            className="rounded-full bg-secondary px-2 py-0.5 text-[10px] text-secondary-foreground/80"
          >
            {tech}
          </span>
        ))}
      </div>

      <div
        id={`beyond-${project.slug}`}
        className={`grid transition-[grid-template-rows] duration-[var(--duration-slow)] ease-out ${
          expanded ? "grid-rows-[1fr]" : "grid-rows-[0fr]"
        }`}
      >
        <div className="overflow-hidden">
          <p className="mt-3 text-xs leading-relaxed text-muted-foreground">
            {project.description}
          </p>
          {project.starsLabel && (
            <p className="mt-2 inline-flex items-center gap-1 text-xs text-signal-ink">
              <Star className="h-3 w-3 fill-current" aria-hidden="true" />
              {project.starsLabel}
            </p>
          )}
        </div>
      </div>

      <div className="mt-3 flex items-center justify-between gap-2">
        <button
          type="button"
          onClick={() => setExpanded((v) => !v)}
          aria-expanded={expanded}
          aria-controls={`beyond-${project.slug}`}
          className="inline-flex items-center gap-1 text-xs font-medium text-muted-foreground transition-colors duration-[var(--duration-fast)] ease-standard hover:text-foreground"
        >
          {expanded ? t("projects.showLess") : t("projects.showMore")}
          <ChevronDown
            className={`h-3 w-3 transition-transform duration-[var(--duration-base)] ease-standard ${
              expanded ? "rotate-180" : ""
            }`}
            aria-hidden="true"
          />
        </button>

        <a
          href={project.github}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-1 text-xs font-medium text-muted-foreground transition-colors duration-[var(--duration-fast)] ease-standard hover:text-foreground"
        >
          <Github className="h-3.5 w-3.5" aria-hidden="true" />
          {t("projects.source")}
        </a>
      </div>
    </article>
  );
};

const ProjectsSection = () => {
  const { t } = useI18n();
  const { flagship, beyond } = useShowcaseProjects();

  return (
    <section
      id="projects-section"
      className="min-h-screen w-full max-w-3xl mx-auto py-[clamp(5rem,10vh,7.5rem)] flex flex-col justify-center"
    >
      <div className="flex items-center gap-3 mb-10">
        <span aria-hidden="true" className="h-6 w-1 rounded-full bg-signal" />
        <h2 className="text-display-lg text-foreground">{t("projects.heading")}</h2>
      </div>

      <p className="mb-8 max-w-2xl text-sm leading-relaxed text-muted-foreground sm:text-base">
        {t("projects.intro")}
      </p>

      {/* Flagship projects */}
      <div className="space-y-6">
        <FlagshipCard project={flagship[0]} />
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
          <FlagshipCard project={flagship[1]} />
          <FlagshipCard project={flagship[2]} />
        </div>
      </div>

      {/* Beyond my core stack */}
      <div className="mt-12">
        <div className="mb-5 flex items-center gap-3">
          <span
            aria-hidden="true"
            className="h-4 w-1 rounded-full bg-signal/60"
          />
          <h3 className="text-heading text-foreground">
            {t("projects.beyondHeading")}
          </h3>
        </div>
        <p className="mb-5 max-w-2xl text-xs leading-relaxed text-muted-foreground sm:text-sm">
          {t("projects.beyondIntro")}
        </p>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {beyond.map((project) => (
            <BeyondCard key={project.slug} project={project} />
          ))}
        </div>
      </div>
    </section>
  );
};

export default ProjectsSection;
