"use client";

import { GraduationCap, MapPin } from "lucide-react";
import { useI18n } from "@/i18n/I18nProvider";
import { useEducationShowcase } from "@/i18n/content";

const EducationSection = () => {
  const { t } = useI18n();
  const education = useEducationShowcase();

  return (
    <section
      id="education-section"
      className="min-h-screen w-full max-w-3xl mx-auto py-[clamp(5rem,10vh,7.5rem)] flex flex-col justify-center"
    >
      <div className="flex items-center gap-3 mb-10">
        <span aria-hidden="true" className="h-6 w-1 rounded-full bg-signal" />
        <h2 className="text-display-lg text-foreground">{t("education.heading")}</h2>
      </div>

      <div className="relative">
        <div
          className="absolute start-[15px] top-2 bottom-2 w-px bg-border sm:start-[19px]"
          aria-hidden="true"
        />

        <div className="space-y-8">
          {education.map((edu) => {
            const isInProgress = edu.status === "in-progress";

            return (
              <article key={edu.id} className="relative ps-10 sm:ps-14">
                <span
                  className={`absolute start-0 top-1.5 flex h-8 w-8 items-center justify-center rounded-full border-2 bg-background ${
                    isInProgress ? "border-green-500" : "border-border"
                  }`}
                  aria-hidden="true"
                >
                  {isInProgress ? (
                    <span className="relative flex h-2.5 w-2.5">
                      <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-green-400 opacity-75" />
                      <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-green-500" />
                    </span>
                  ) : (
                    <GraduationCap className="h-3.5 w-3.5 text-muted-foreground" />
                  )}
                </span>

                <div className="group relative overflow-hidden rounded-[6px] border border-border bg-card p-5 transition-colors duration-[var(--duration-fast)] ease-standard hover:border-signal/40 sm:p-6">
                  <div className="absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-signal/60 to-signal/10 opacity-0 transition-opacity duration-[var(--duration-base)] ease-standard group-hover:opacity-100" />

                  <div className="flex items-start justify-between gap-4 flex-wrap">
                    <div className="min-w-0">
                      <h3 className="text-heading text-foreground">
                        {edu.degree} — {edu.fieldOfStudy}
                      </h3>
                      {isInProgress && (
                        <span className="mt-2 inline-flex items-center gap-1 rounded-full bg-green-500/10 px-2.5 py-0.5 text-xs font-medium text-green-600 dark:text-green-400">
                          <span
                            aria-hidden="true"
                            className="h-1.5 w-1.5 rounded-full bg-green-500 animate-pulse"
                          />
                          {t("education.inProgress")}
                        </span>
                      )}
                    </div>
                    <span className="shrink-0 text-xs text-muted-foreground mt-1">
                      {edu.period}
                    </span>
                  </div>

                  <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1">
                    <span className="text-sm font-medium text-foreground">
                      {edu.institution}
                    </span>
                    <span className="flex items-center gap-1 text-xs text-muted-foreground">
                      <MapPin className="h-3 w-3" />
                      {edu.location}
                    </span>
                  </div>

                  <p className="mt-4 text-sm leading-relaxed text-muted-foreground">
                    {edu.description}
                  </p>

                  {edu.topics.length > 0 && (
                    <div className="mt-4">
                      <h4 className="text-micro uppercase tracking-[0.18em] text-muted-foreground mb-2">
                        {t("education.topicsLabel")}
                      </h4>
                      <ul className="flex flex-wrap gap-1.5">
                        {edu.topics.map((topic) => {
                          const Icon = topic.icon;
                          return (
                            <li key={topic.name}>
                              <span className="inline-flex items-center gap-1.5 rounded-full border border-border bg-background/60 px-2.5 py-1 text-xs text-foreground/90">
                                {topic.logo ? (
                                  // eslint-disable-next-line @next/next/no-img-element
                                  <img
                                    src={topic.logo}
                                    alt=""
                                    aria-hidden="true"
                                    className="h-3.5 w-3.5 shrink-0"
                                  />
                                ) : (
                                  <Icon
                                    className="h-3.5 w-3.5 shrink-0 text-signal-ink"
                                    aria-hidden="true"
                                  />
                                )}
                                {topic.name}
                              </span>
                            </li>
                          );
                        })}
                      </ul>
                    </div>
                  )}
                </div>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
};

export default EducationSection;
