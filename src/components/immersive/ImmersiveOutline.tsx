"use client";

import Link from "next/link";
import type { MouseEvent } from "react";
import { ABOUT_PARAGRAPHS } from "@/components/AboutSection";
import { CONTACT_INTRO, LINK_ITEMS } from "@/components/ContactSection";
import { CASE_STUDIES } from "@/data/case-studies";
import { EDUCATION } from "@/data/education";
import { EXPERIENCE } from "@/data/experience";
import { projects } from "@/data/projects";
import { SKILLS } from "@/data/skills";
import { withBasePath } from "@/lib/base-path";

type Props = {
  /** Scrolls the immersive world to a station when a station anchor is used. */
  onJumpToStation: (stationId: string) => void;
};

/**
 * Visually hidden, DOM-only outline of every station's real content in
 * station order. Always in the DOM (crawlable, screen-reader readable) and
 * reuses the normal-mode copy and data files. All text lives here or in the
 * station panels, never in textures.
 */
export default function ImmersiveOutline({ onJumpToStation }: Props) {
  const jump =
    (id: string) =>
    (event: MouseEvent<HTMLAnchorElement>) => {
      event.preventDefault();
      onJumpToStation(id);
    };

  return (
    <div id="immersive-content" tabIndex={-1} className="sr-only">
      {/* 1 — Home */}
      <section id="hero-section" aria-labelledby="station-heading-home">
        <h2 id="station-heading-home">Home</h2>
        <p>Available for opportunities</p>
        <h1>Ayoub Krimi</h1>
        <p>
          Software Developer building high-concurrency distributed systems with{" "}
          <strong>Go</strong>, <strong>React</strong>, and{" "}
          <strong>Next.js</strong>
        </p>
        <a href="#projects-section" onClick={jump("projects-section")}>
          View Projects
        </a>
        <a href="#contact-section" onClick={jump("contact-section")}>
          Contact Me
        </a>
      </section>

      {/* 2 — About */}
      <section id="about-section">
        <h2>About</h2>
        {ABOUT_PARAGRAPHS.map((item) => (
          <div key={item.title}>
            <h3>{item.title}</h3>
            <p>{item.content}</p>
          </div>
        ))}
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={withBasePath("/theprimeagen.gif")}
          alt="The Primeagen"
          loading="lazy"
        />
        <p>The Primeagen energy I try to channel into my work.</p>
      </section>

      {/* 3 — Experience */}
      <section id="experience-section">
        <h2>Experience</h2>
        {EXPERIENCE.map((exp) => (
          <article key={exp.id}>
            <h3>{exp.role}</h3>
            {exp.isCurrent && <p>Current</p>}
            <p>
              {exp.period} · {exp.duration}
            </p>
            {exp.companyUrl ? (
              <a
                href={exp.companyUrl}
                target="_blank"
                rel="noopener noreferrer"
              >
                {exp.company}
              </a>
            ) : (
              <p>{exp.company}</p>
            )}
            <p>{exp.location}</p>
            <ul>
              {exp.highlights.map((point, index) => (
                <li key={index}>{point}</li>
              ))}
            </ul>
            <ul>
              {exp.techStack.map((tech) => (
                <li key={tech}>{tech}</li>
              ))}
            </ul>
          </article>
        ))}
      </section>

      {/* 4 — Education */}
      <section id="education-section">
        <h2>Education</h2>
        {EDUCATION.map((edu) => {
          const isInProgress = edu.status === "in-progress";
          return (
            <article key={edu.id}>
              <h3>
                {edu.degree} — {edu.fieldOfStudy}
              </h3>
              {isInProgress && <p>In Progress</p>}
              <p>{edu.period}</p>
              <p>{edu.institution}</p>
              <p>{edu.location}</p>
              {edu.description && <p>{edu.description}</p>}
              {edu.skills && edu.skills.length > 0 && (
                <ul>
                  {edu.skills.map((skill) => (
                    <li key={skill}>{skill}</li>
                  ))}
                </ul>
              )}
              {edu.relatedProjectSlug && (
                <Link href={`/projects/${edu.relatedProjectSlug}`}>
                  View POSIFY Case Study
                </Link>
              )}
            </article>
          );
        })}
      </section>

      {/* 5 — Projects (all seven, in data order) */}
      <section id="projects-section">
        <h2>Projects</h2>
        {projects.map((project) => {
          const caseStudy = CASE_STUDIES[project.slug];
          return (
            <article key={project.slug}>
              <h3>{project.shortTitle || project.title}</h3>
              {project.isFeatured && <p>Featured</p>}
              {caseStudy && <p>Deep Dive</p>}
              {project.isClosedSource && <p>Closed Source</p>}
              {project.date && <p>{project.date}</p>}
              <p>{project.description}</p>
              <ul>
                {project.techStack.map((tech, index) => (
                  <li key={index}>{tech}</li>
                ))}
              </ul>
              {project.links.github && (
                <a
                  href={project.links.github.trim()}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  Source
                </a>
              )}
              {project.links.liveDemo && (
                <a
                  href={project.links.liveDemo.trim()}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  Live Demo
                </a>
              )}
              {caseStudy && (
                <Link href={`/projects/${project.slug}`}>
                  View Case Study
                </Link>
              )}
            </article>
          );
        })}
      </section>

      {/* 6 — Skills */}
      <section id="skills-section">
        <h2>Skills</h2>
        {SKILLS.map((skill) => (
          <div key={skill.id}>
            <h3>{skill.label}</h3>
            <ul>
              {skill.items.map((item) => (
                <li key={item.id}>
                  <span>{item.name}</span>{" "}
                  <span aria-label={item.level}>
                    {[0, 1, 2].map((i) => (
                      <span key={i} aria-hidden="true" />
                    ))}
                  </span>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </section>

      {/* 7 — Resume */}
      <section id="resume-section">
        <h2>Resume</h2>
        <a
          href={withBasePath("/resume.pdf")}
          download="Ayoub_Krimi_Resume.pdf"
        >
          Download PDF
        </a>
      </section>

      {/* 8 — Contact */}
      <section id="contact-section">
        <h2>Contact</h2>
        <p>{CONTACT_INTRO}</p>
        {LINK_ITEMS.map((item) => (
          <p key={item.id}>
            <a
              href={item.url}
              target={item.external ? "_blank" : undefined}
              rel={item.external ? "noopener noreferrer" : undefined}
            >
              <span>{item.label}</span> <span>{item.detail}</span>
            </a>
          </p>
        ))}
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={withBasePath("/demo.gif")}
          alt="Portfolio demo"
          loading="lazy"
        />
      </section>
    </div>
  );
}
