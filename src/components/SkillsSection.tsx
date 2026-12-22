"use client";

import { useI18n } from "@/i18n/I18nProvider";
import { useSkillCategories } from "@/i18n/content";

const SkillsSection = () => {
  const { t } = useI18n();
  const skillCategories = useSkillCategories();

  return (
    <section
      id="skills-section"
      className="min-h-screen w-full max-w-3xl mx-auto py-[clamp(5rem,10vh,7.5rem)] flex flex-col justify-center"
    >
      <div className="flex items-center gap-3 mb-6">
        <span aria-hidden="true" className="h-6 w-1 rounded-full bg-signal" />
        <h2 className="text-display-lg text-foreground">{t("skills.heading")}</h2>
      </div>

      <p className="mb-8 max-w-3xl text-sm leading-relaxed text-muted-foreground sm:text-base">
        {t("skills.intro")}
      </p>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {skillCategories.map((category) => {
          const CategoryIcon = category.icon;

          return (
            <article
              key={category.id}
              className="group relative overflow-hidden rounded-[6px] border border-border bg-card/60 p-4 transition-colors duration-[var(--duration-fast)] ease-standard hover:border-signal/30"
            >
              <div className="mb-3 flex items-center gap-2.5">
                <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-[4px] border border-border bg-background text-signal-ink">
                  <CategoryIcon className="h-4 w-4" aria-hidden="true" />
                </span>
                <h3 className="text-heading text-foreground">{category.label}</h3>
              </div>

              <ul className="flex flex-wrap gap-1.5">
                {category.items.map((item) => {
                  const ItemIcon = item.icon;

                  return (
                    <li key={item.id}>
                      <span className="inline-flex items-center gap-1.5 rounded-full border border-border bg-background/60 px-2.5 py-1 text-xs text-foreground/90 transition-colors duration-[var(--duration-fast)] ease-standard hover:border-signal/40">
                        {item.logo ? (
                          // eslint-disable-next-line @next/next/no-img-element
                          <img
                            src={item.logo}
                            alt=""
                            aria-hidden="true"
                            className="h-3.5 w-3.5 shrink-0"
                          />
                        ) : (
                          <ItemIcon
                            className="h-3.5 w-3.5 shrink-0 text-signal-ink"
                            aria-hidden="true"
                          />
                        )}
                        {item.name}
                      </span>
                    </li>
                  );
                })}
              </ul>
            </article>
          );
        })}
      </div>
    </section>
  );
};

export default SkillsSection;
