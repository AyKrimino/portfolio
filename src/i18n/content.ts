"use client";

import { useMemo } from "react";
import { useI18n } from "./I18nProvider";
import {
  BEYOND_PROJECTS,
  FLAGSHIP_PROJECTS,
  type ShowcaseProject,
} from "@/data/projects-showcase";
import { SKILL_CATEGORIES } from "@/data/skills-showcase";
import { EDUCATION_SHOWCASE } from "@/data/education-showcase";

/**
 * Localized views over the showcase data files. Base data files keep the
 * English content, links, logos and icons; text is resolved from the locale
 * JSON files by slug/id and falls back to the English data value.
 */

function localizeProject(
  project: ShowcaseProject,
  tr: (key: string, fallback: string) => string,
): ShowcaseProject {
  const base = `projects.items.${project.slug}`;
  return {
    ...project,
    title: tr(`${base}.title`, project.title),
    description: tr(`${base}.description`, project.description),
    date: project.date ? tr(`${base}.date`, project.date) : undefined,
    starsLabel: project.starsLabel
      ? tr(`${base}.starsLabel`, project.starsLabel)
      : undefined,
  };
}

export function useShowcaseProjects() {
  const { tr } = useI18n();
  return useMemo(
    () => ({
      flagship: FLAGSHIP_PROJECTS.map((p) => localizeProject(p, tr)),
      beyond: BEYOND_PROJECTS.map((p) => localizeProject(p, tr)),
    }),
    [tr],
  );
}

export function useSkillCategories() {
  const { tr } = useI18n();
  return useMemo(
    () =>
      SKILL_CATEGORIES.map((category) => ({
        ...category,
        label: tr(`skills.categories.${category.id}`, category.label),
        items: category.items.map((item) => ({
          ...item,
          name: tr(`skills.items.${item.id}`, item.name),
        })),
      })),
    [tr],
  );
}

export function useEducationShowcase() {
  const { tr } = useI18n();
  return useMemo(
    () =>
      EDUCATION_SHOWCASE.map((edu) => {
        const base = `education.items.${edu.id}`;
        return {
          ...edu,
          degree: tr(`${base}.degree`, edu.degree),
          fieldOfStudy: tr(`${base}.fieldOfStudy`, edu.fieldOfStudy),
          institution: tr(`${base}.institution`, edu.institution),
          location: tr(`${base}.location`, edu.location),
          period: tr(`${base}.period`, edu.period),
          description: tr(`${base}.description`, edu.description),
          topics: edu.topics.map((topic) => ({
            ...topic,
            name: tr(`${base}.topics.${topic.name}`, topic.name),
          })),
        };
      }),
    [tr],
  );
}
