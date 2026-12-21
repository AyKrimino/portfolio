"use client";

import Link from "next/link";
import { useEffect, useRef } from "react";
import { withBasePath } from "@/lib/base-path";
import { SKILLS } from "@/data/skills";
import { projects } from "@/data/projects";
import StationPanel from "./StationPanel";

const LEVEL_DOTS: Record<string, number> = {
  advanced: 3,
  intermediate: 2,
  beginner: 1,
};

const DOT_COLORS: Record<string, string> = {
  advanced: "bg-green-500",
  intermediate: "bg-yellow-400",
  beginner: "bg-gray-400",
};

function crossLinkedProjects(skillName: string) {
  const needle = skillName.trim().toLowerCase();
  return projects.filter((project) =>
    project.techStack.some((tech) => tech.trim().toLowerCase() === needle),
  );
}

export default function SkillsPanel({
  onClose,
  focusOnMount,
  highlightCategory,
}: {
  onClose: () => void;
  focusOnMount?: boolean;
  highlightCategory?: string | null;
}) {
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!highlightCategory || !containerRef.current) return;
    const el = containerRef.current.querySelector(
      `[data-category="${highlightCategory}"]`,
    ) as HTMLElement | null;
    if (el) {
      el.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  }, [highlightCategory]);

  return (
    <StationPanel
      id="immersive-panel-skills"
      title="Skills"
      onClose={onClose}
      focusOnMount={focusOnMount}
      normalHref="/#skills-section"
    >
      <div ref={containerRef} className="space-y-4">
        {SKILLS.map((category) => {
          const isHighlighted = highlightCategory === category.id;
          return (
            <section
              key={category.id}
              data-category={category.id}
              className={`space-y-2 rounded-[4px] p-2 transition-all duration-300 ${
                isHighlighted
                  ? "bg-signal/10 ring-1 ring-signal/40"
                  : ""
              }`}
            >
              <h3 className="text-sm font-semibold text-foreground">
                {category.label}
              </h3>
              <ul className="space-y-1.5">
                {category.items.map((item) => {
                  const filled = LEVEL_DOTS[item.level] ?? 1;
                  const linked = crossLinkedProjects(item.name);
                  return (
                    <li
                      key={item.id}
                      className="rounded-[4px] border border-border bg-background/60 px-3 py-2"
                    >
                      <div className="flex items-center justify-between gap-3">
                        <div className="flex min-w-0 items-center gap-2">
                          <span className="flex shrink-0 items-center gap-0.5">
                            {item.logos.map((logo, i) => (
                              // eslint-disable-next-line @next/next/no-img-element
                              <img
                                key={i}
                                src={withBasePath(`/${logo}`)}
                                alt=""
                                loading="lazy"
                                className="h-5 w-5"
                              />
                            ))}
                          </span>
                          <span className="truncate text-sm font-medium text-foreground">
                            {item.name}
                          </span>
                        </div>
                        <span
                          className="flex shrink-0 items-center gap-0.5"
                          aria-label={item.level}
                        >
                          {[0, 1, 2].map((i) => (
                            <span
                              key={i}
                              aria-hidden="true"
                              className={`h-1.5 w-1.5 rounded-full ${
                                i < filled
                                  ? DOT_COLORS[item.level]
                                  : "bg-muted-foreground/20"
                              }`}
                            />
                          ))}
                        </span>
                      </div>
                      {linked.length > 0 && (
                        <div className="mt-1.5 flex flex-wrap items-center gap-1.5">
                          <span className="text-xs text-muted-foreground">
                            Used in:
                          </span>
                          {linked.map((project) => (
                            <Link
                              key={project.slug}
                              href={`/projects/${project.slug}`}
                              className="text-xs font-medium text-signal-ink underline-offset-2 hover:underline"
                            >
                              {project.shortTitle || project.title}
                            </Link>
                          ))}
                        </div>
                      )}
                    </li>
                  );
                })}
              </ul>
            </section>
          );
        })}
      </div>
    </StationPanel>
  );
}
