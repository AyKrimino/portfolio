"use client";

import { EXPERIENCE } from "@/data/experience";
import { cn } from "@/lib/utils";
import StationPanel from "./StationPanel";

type Props = {
  onClose: () => void;
  focusOnMount?: boolean;
  /** Id of the expanded role (one at a time), or null when all are closed. */
  expandedId: string | null;
  onToggle: (id: string) => void;
};

function Chevron({ open }: { open: boolean }) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 16 16"
      className={cn(
        "mt-0.5 h-4 w-4 shrink-0 text-muted-foreground transition-transform duration-[var(--duration-fast)] ease-standard",
        open && "rotate-180",
      )}
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M4 6l4 4 4-4" />
    </svg>
  );
}

/**
 * Experience panel: both roles from the data file. Each role is a rack panel
 * that expands to show its highlights and tech chips.
 */
export default function ExperiencePanel({
  onClose,
  focusOnMount,
  expandedId,
  onToggle,
}: Props) {
  return (
    <StationPanel
      id="immersive-panel-experience"
      title="Experience"
      onClose={onClose}
      focusOnMount={focusOnMount}
      normalHref="/#experience-section"
    >
      <div className="space-y-3">
        {EXPERIENCE.map((exp) => {
          const expanded = expandedId === exp.id;
          const regionId = `immersive-exp-${exp.id}`;
          return (
            <article
              key={exp.id}
              className="rounded-[4px] border border-border bg-background/60"
            >
              <h3 className="m-0">
                <button
                  type="button"
                  onClick={() => onToggle(exp.id)}
                  aria-expanded={expanded}
                  aria-controls={regionId}
                  className="flex w-full items-start justify-between gap-3 rounded-[4px] px-3 py-3 text-left transition-colors duration-[var(--duration-fast)] ease-standard hover:bg-accent cursor-pointer"
                >
                  <span className="min-w-0">
                    <span className="block text-sm font-semibold text-foreground">
                      {exp.role}
                    </span>
                    <span className="mt-0.5 block text-xs text-muted-foreground">
                      {exp.period} · {exp.duration}
                    </span>
                  </span>
                  <Chevron open={expanded} />
                </button>
              </h3>

              <div
                id={regionId}
                hidden={!expanded}
                className="border-t border-border px-3 py-3"
              >
                <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
                  {exp.isCurrent && (
                    <span className="inline-flex items-center gap-1 rounded-full bg-signal/15 px-2 py-0.5 text-xs font-medium text-signal-ink">
                      Current
                    </span>
                  )}
                  {exp.companyUrl ? (
                    <a
                      href={exp.companyUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-sm font-medium text-foreground underline-offset-2 hover:underline"
                    >
                      {exp.company}
                    </a>
                  ) : (
                    <span className="text-sm font-medium text-foreground">
                      {exp.company}
                    </span>
                  )}
                </div>
                <p className="mt-1 text-xs text-muted-foreground">
                  {exp.location}
                </p>

                <ul className="mt-3 space-y-2">
                  {exp.highlights.map((point, index) => (
                    <li
                      key={index}
                      className="flex gap-2 text-sm leading-relaxed text-muted-foreground"
                    >
                      <span
                        aria-hidden="true"
                        className="mt-2 h-1 w-1 shrink-0 rounded-full bg-foreground/40"
                      />
                      {point}
                    </li>
                  ))}
                </ul>

                <ul className="mt-3 flex flex-wrap gap-1.5">
                  {exp.techStack.map((tech) => (
                    <li
                      key={tech}
                      className="rounded-full bg-secondary px-2.5 py-1 text-xs text-secondary-foreground/80"
                    >
                      {tech}
                    </li>
                  ))}
                </ul>
              </div>
            </article>
          );
        })}
      </div>
    </StationPanel>
  );
}
