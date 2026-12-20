"use client";

import Link from "next/link";
import { EDUCATION } from "@/data/education";
import StationPanel from "./StationPanel";

type Props = {
  onClose: () => void;
  focusOnMount?: boolean;
};

/** Education panel: both entries, in-progress pulse badge and POSIFY link. */
export default function EducationPanel({ onClose, focusOnMount }: Props) {
  return (
    <StationPanel
      id="immersive-panel-education"
      title="Education"
      onClose={onClose}
      focusOnMount={focusOnMount}
      normalHref="/#education-section"
    >
      <div className="space-y-4">
        {EDUCATION.map((edu) => {
          const isInProgress = edu.status === "in-progress";
          return (
            <article
              key={edu.id}
              className="rounded-[4px] border border-border bg-background/60 px-3 py-3"
            >
              <div className="flex flex-wrap items-start justify-between gap-2">
                <h3 className="text-sm font-semibold text-foreground">
                  {edu.degree} — {edu.fieldOfStudy}
                </h3>
                {isInProgress && (
                  <span className="inline-flex shrink-0 items-center gap-1.5 rounded-full bg-signal/15 px-2 py-0.5 text-xs font-medium text-signal-ink">
                    <span
                      aria-hidden="true"
                      className="h-1.5 w-1.5 rounded-full bg-signal animate-pulse-signal"
                    />
                    In Progress
                  </span>
                )}
              </div>
              <p className="mt-1 text-xs text-muted-foreground">{edu.period}</p>
              <p className="mt-1 text-sm font-medium text-foreground">
                {edu.institution}
              </p>
              <p className="text-xs text-muted-foreground">{edu.location}</p>

              {edu.description && (
                <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                  {edu.description}
                </p>
              )}

              {edu.skills && edu.skills.length > 0 && (
                <ul className="mt-3 flex flex-wrap gap-1.5">
                  {edu.skills.map((skill) => (
                    <li
                      key={skill}
                      className="rounded-full bg-secondary px-2.5 py-1 text-xs text-secondary-foreground/80"
                    >
                      {skill}
                    </li>
                  ))}
                </ul>
              )}

              {edu.relatedProjectSlug && (
                <Link
                  href={`/projects/${edu.relatedProjectSlug}`}
                  className="mt-3 inline-flex items-center gap-1 text-sm font-semibold text-signal-ink underline-offset-2 hover:underline"
                >
                  View POSIFY Case Study
                  <svg
                    aria-hidden="true"
                    viewBox="0 0 16 16"
                    className="h-4 w-4"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.5"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  >
                    <path d="M5 11L11 5M6 5h5v5" />
                  </svg>
                </Link>
              )}
            </article>
          );
        })}
      </div>
    </StationPanel>
  );
}
