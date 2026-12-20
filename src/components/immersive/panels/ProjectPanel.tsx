"use client";

import Link from "next/link";
import { useEffect, useRef } from "react";
import {
  ArrowUpRight,
  ExternalLink,
  Github,
  Lock,
  Star,
} from "lucide-react";
import { CASE_STUDIES } from "@/data/case-studies";
import { projects } from "@/data/projects";
import { cn } from "@/lib/utils";
import StationPanel from "./StationPanel";

type Props = {
  onClose: () => void;
  focusOnMount?: boolean;
  /** Show all 7 projects (true) or only the 4 featured ones (false). */
  showAll: boolean;
  onToggleShowAll: () => void;
  /** Diorama index focused in the scene, or null. */
  focusedIndex: number | null;
};

/**
 * Projects panel: the project cards from `src/data/projects.ts` (same badges,
 * chips and links as normal mode) with the Show all projects / Show less
 * toggle. Focusing a diorama highlights and scrolls to its card.
 */
export default function ProjectPanel({
  onClose,
  focusOnMount,
  showAll,
  onToggleShowAll,
  focusedIndex,
}: Props) {
  const bodyRef = useRef<HTMLDivElement>(null);
  const displayed = showAll
    ? projects
    : projects.filter((project) => project.isFeatured);

  useEffect(() => {
    if (focusedIndex === null) return;
    const slug = projects[focusedIndex]?.slug;
    if (!slug) return;
    const card = bodyRef.current?.querySelector<HTMLElement>(
      `[data-project-slug="${slug}"]`,
    );
    card?.scrollIntoView({ block: "nearest" });
  }, [focusedIndex, showAll]);

  return (
    <StationPanel
      id="immersive-panel-projects"
      title="Projects"
      onClose={onClose}
      focusOnMount={focusOnMount}
      normalHref="/#projects-section"
    >
      <div ref={bodyRef} className="space-y-3">
        {displayed.map((project) => {
          const index = projects.indexOf(project);
          const caseStudy = CASE_STUDIES[project.slug];
          const focused = focusedIndex === index;
          return (
            <article
              key={project.slug}
              data-project-slug={project.slug}
              className={cn(
                "rounded-[4px] border bg-background/60 px-3 py-3 transition-colors duration-[var(--duration-fast)] ease-standard",
                focused ? "border-signal" : "border-border",
              )}
            >
              <div className="flex items-start justify-between gap-2">
                <div className="flex min-w-0 flex-wrap items-center gap-1.5">
                  <h3 className="text-sm font-semibold text-foreground">
                    {project.shortTitle || project.title}
                  </h3>
                  {project.isFeatured && (
                    <span className="inline-flex items-center gap-1 rounded-full bg-secondary px-2 py-0.5 text-xs font-medium text-secondary-foreground/80">
                      <Star aria-hidden="true" className="h-3 w-3 fill-current" />
                      Featured
                    </span>
                  )}
                  {caseStudy && (
                    <span className="rounded-full bg-signal/15 px-2 py-0.5 text-xs font-medium text-signal-ink">
                      Deep Dive
                    </span>
                  )}
                  {project.isClosedSource && (
                    <span className="inline-flex items-center gap-1 rounded-full bg-secondary px-2 py-0.5 text-xs font-medium text-secondary-foreground/80">
                      <Lock aria-hidden="true" className="h-3 w-3" />
                      Closed Source
                    </span>
                  )}
                </div>
                {project.date && (
                  <span className="mt-0.5 shrink-0 text-xs text-muted-foreground">
                    {project.date}
                  </span>
                )}
              </div>
              {project.shortTitle && project.shortTitle !== project.title && (
                <p className="mt-0.5 text-xs text-muted-foreground">
                  {project.title}
                </p>
              )}

              <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                {project.description}
              </p>

              <ul className="mt-3 flex flex-wrap gap-1.5">
                {project.techStack.map((tech) => (
                  <li
                    key={tech}
                    className="rounded-full bg-secondary px-2.5 py-1 text-xs text-secondary-foreground/80"
                  >
                    {tech}
                  </li>
                ))}
              </ul>

              <div className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-1">
                {project.links.github && (
                  <a
                    href={project.links.github.trim()}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 text-sm font-medium text-muted-foreground hover:text-foreground"
                  >
                    <Github aria-hidden="true" className="h-4 w-4" />
                    Source
                  </a>
                )}
                {project.links.liveDemo && (
                  <a
                    href={project.links.liveDemo.trim()}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 text-sm font-medium text-muted-foreground hover:text-foreground"
                  >
                    <ExternalLink aria-hidden="true" className="h-4 w-4" />
                    Live Demo
                  </a>
                )}
                {caseStudy && (
                  <Link
                    href={`/projects/${project.slug}`}
                    className="inline-flex items-center gap-1 text-sm font-semibold text-signal-ink underline-offset-2 hover:underline"
                  >
                    View Case Study
                    <ArrowUpRight aria-hidden="true" className="h-4 w-4" />
                  </Link>
                )}
              </div>
            </article>
          );
        })}

        <div className="flex justify-center pt-1">
          <button
            type="button"
            onClick={onToggleShowAll}
            aria-expanded={showAll}
            className="inline-flex h-11 items-center justify-center rounded-[4px] border border-border px-4 text-sm font-medium text-foreground transition-colors duration-[var(--duration-fast)] ease-standard hover:bg-accent cursor-pointer"
          >
            {showAll ? "Show less" : "Show all projects"}
          </button>
        </div>
      </div>
    </StationPanel>
  );
}
