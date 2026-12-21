"use client";

import { useState } from "react";
import {
  User,
  Lightbulb,
  Building2,
  Sparkles,
  Server,
  Network,
  Wifi,
  Gamepad2,
  Terminal,
  ChevronDown,
} from "lucide-react";

export const ABOUT_INTRO =
  "I'm a curious software engineer passionate about backend development, networking, and systems programming.";

export const ABOUT_MINDSET =
  "I enjoy understanding how things work internally, exploring technical challenges, and building software that solves real problems.";

export const ABOUT_PERSPECTIVE =
  "My experience at Asteroidea, combined with personal projects, has helped me develop a practical, hands-on engineering mindset.";

export const ABOUT_INTERESTS = [
  { label: "Backend Engineering", icon: Server },
  { label: "Distributed Systems", icon: Network },
  { label: "Networking", icon: Wifi },
  { label: "2D Game Development", icon: Gamepad2 },
  { label: "Linux & Systems Programming", icon: Terminal },
];

export const ABOUT_PARAGRAPHS = [
  { icon: User, title: "Introduction", content: ABOUT_INTRO },
  { icon: Lightbulb, title: "Engineering mindset", content: ABOUT_MINDSET },
  { icon: Building2, title: "Professional perspective", content: ABOUT_PERSPECTIVE },
  { icon: Sparkles, title: "Interests", content: ABOUT_INTERESTS.map((i) => i.label).join(", ") },
];

type BlockProps = {
  icon: React.ComponentType<{ className?: string }>;
  title: string;
  content: string;
};

const Block = ({ icon: Icon, title, content }: BlockProps) => (
  <div className="flex items-start gap-4">
    <div className="mt-0.5 shrink-0 rounded-[4px] border border-border bg-card p-2 text-signal-ink">
      <Icon className="h-4 w-4" aria-hidden="true" />
    </div>
    <div className="min-w-0">
      <h3 className="text-heading text-foreground">{title}</h3>
      <p className="mt-1.5 text-sm leading-relaxed text-muted-foreground sm:text-base">
        {content}
      </p>
    </div>
  </div>
);

const AboutSection = () => {
  const [expanded, setExpanded] = useState(false);

  return (
    <section
      id="about-section"
      className="min-h-screen w-full max-w-3xl mx-auto py-[clamp(5rem,10vh,7.5rem)] flex flex-col justify-center"
    >
      <div className="flex flex-col gap-10 lg:grid lg:grid-cols-[minmax(0,1fr)_minmax(0,1.25fr)] lg:items-start lg:gap-16">
        {/* Left rail: heading + pull-quote intro */}
        <div className="flex flex-col gap-6">
          <div className="flex items-center gap-3">
            <span
              aria-hidden="true"
              className="h-6 w-1 rounded-full bg-signal"
            />
            <h2 className="text-display-lg text-foreground">About</h2>
          </div>

          <p className="border-l-2 border-signal/40 pl-5 text-lg leading-relaxed text-foreground/90 sm:text-xl">
            {ABOUT_INTRO}
          </p>

          <div className="relative mt-2 max-w-xs">
            <div className="overflow-hidden rounded-[6px] border border-border bg-card p-1.5">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="theprimeagen.gif"
                alt="The Primeagen"
                loading="lazy"
                className="h-auto w-full rounded-[4px] object-contain opacity-90"
              />
            </div>
            <p className="mt-2 text-micro text-muted-foreground">
              The Primeagen energy I try to channel into my work.
            </p>
          </div>
        </div>

        {/* Right rail: details */}
        <div className="flex flex-col gap-8">
          <div
            id="about-more"
            className={`grid transition-[grid-template-rows] duration-[var(--duration-slow)] ease-out ${
              expanded ? "grid-rows-[1fr]" : "grid-rows-[0fr]"
            }`}
          >
            <div className="overflow-hidden">
              <div className="space-y-6">
                <Block
                  icon={Lightbulb}
                  title="Engineering mindset"
                  content={ABOUT_MINDSET}
                />
                <Block
                  icon={Building2}
                  title="Professional perspective"
                  content={ABOUT_PERSPECTIVE}
                />
              </div>
            </div>
          </div>

          <button
            type="button"
            onClick={() => setExpanded((v) => !v)}
            aria-expanded={expanded}
            aria-controls="about-more"
            className="group inline-flex w-fit items-center gap-2 rounded-[4px] border border-border px-4 py-2 text-sm font-medium text-foreground transition-colors duration-[var(--duration-fast)] ease-standard hover:bg-accent focus-visible:outline-none"
          >
            <span>{expanded ? "Show less" : "Show more"}</span>
            <ChevronDown
              className={`h-4 w-4 transition-transform duration-[var(--duration-base)] ease-standard ${
                expanded ? "rotate-180" : ""
              }`}
              aria-hidden="true"
            />
          </button>

          <div>
            <div className="flex items-center gap-2">
              <span
                aria-hidden="true"
                className="h-3 w-1 rounded-full bg-signal/60"
              />
              <h3 className="text-micro uppercase tracking-[0.18em] text-muted-foreground">
                Interests
              </h3>
            </div>
            <ul className="mt-3 flex flex-wrap gap-2">
              {ABOUT_INTERESTS.map(({ label, icon: Icon }) => (
                <li key={label}>
                  <span className="inline-flex items-center gap-1.5 rounded-full border border-border bg-card px-3 py-1.5 text-xs text-foreground transition-colors duration-[var(--duration-fast)] ease-standard hover:border-signal/50">
                    <Icon
                      className="h-3.5 w-3.5 text-signal-ink"
                      aria-hidden="true"
                    />
                    {label}
                  </span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </section>
  );
};

export default AboutSection;
