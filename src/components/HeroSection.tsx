"use client";

import Link from "next/link";
import { ArrowDown, ArrowRight, Box, Sparkles } from "lucide-react";
import { setStoredMode } from "@/lib/immersive-storage";
import HeroTopology from "./three/HeroTopology";

const GOPHERS = [
  { path: "gamer.svg", alt: "gopher gamer" },
  { path: "gotham.svg", alt: "gotham gopher" },
  { path: "lifting-1TB.svg", alt: "lifting 1TB gopher" },
  { path: "power-to-the-linux.svg", alt: "power to the linux gopher" },
  { path: "standing.svg", alt: "standing gopher" },
  { path: "surfing-js.svg", alt: "surfing JavaScript gopher" },
  { path: "vim-go.svg", alt: "vim-go gopher" },
  { path: "witch-learning.svg", alt: "witch learning gopher" },
  { path: "with-C-book.svg", alt: "gopher with C book" },
  { path: "zorro.svg", alt: "zorro gopher" },
];

const TECH_LOGOS = [
  { path: "golang-logo.svg", alt: "Go" },
  { path: "typescript-logo.svg", alt: "TypeScript" },
  { path: "reactjs-logo.svg", alt: "React" },
  { path: "nextjs-logo.svg", alt: "Next.js" },
  { path: "docker-logo.svg", alt: "Docker" },
  { path: "postgres-logo.svg", alt: "PostgreSQL" },
  { path: "redis-logo.svg", alt: "Redis" },
  { path: "python-logo.svg", alt: "Python" },
  { path: "linux-logo.svg", alt: "Linux" },
  { path: "github-logo.svg", alt: "GitHub" },
  { path: "git-logo.svg", alt: "Git" },
  { path: "neovim-logo.svg", alt: "Neovim" },
];

const HeroSection = () => {
  return (
    <section
      id="hero-section"
      className="relative flex min-h-screen flex-col items-center justify-center gap-6 overflow-hidden py-[clamp(5rem,10vh,7.5rem)] text-center sm:gap-8"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 select-none opacity-70 dark:opacity-80"
        style={{
          maskImage:
            "radial-gradient(closest-side at 50% 44%, transparent 0%, transparent 30%, #000 78%)",
          WebkitMaskImage:
            "radial-gradient(closest-side at 50% 44%, transparent 0%, transparent 30%, #000 78%)",
        }}
      >
        <HeroTopology />
      </div>

      <div className="relative z-10 flex flex-col items-center gap-5 sm:gap-6">
        <span className="inline-flex items-center gap-2 rounded-full border border-border bg-background/60 px-3 py-1 text-label text-muted-foreground">
          <span aria-hidden="true" className="relative flex h-2 w-2">
            <span className="absolute inline-flex h-full w-full rounded-full bg-signal/40 animate-pulse-signal" />
            <span className="relative inline-flex h-2 w-2 rounded-full bg-signal" />
          </span>
          Available for opportunities
        </span>

        <h1 className="text-display-xl text-foreground">Ayoub Krimi</h1>

        <p className="max-w-xl text-base leading-relaxed text-muted-foreground sm:max-w-2xl sm:text-lg lg:text-xl">
          Software Developer building high-concurrency distributed systems with{" "}
          <span className="font-semibold text-foreground">Go</span>,{" "}
          <span className="font-semibold text-foreground">React</span>, and{" "}
          <span className="font-semibold text-foreground">Next.js</span>
        </p>

        <div className="flex flex-col items-center gap-3 pt-2 sm:flex-row sm:gap-4">
          <a
            href="#projects-section"
            className="group inline-flex h-11 items-center gap-2 rounded-[4px] bg-primary px-5 text-sm font-medium text-primary-foreground transition-colors duration-[var(--duration-fast)] ease-standard hover:bg-primary/90"
          >
            View Projects
            <ArrowRight className="h-4 w-4 transition-transform duration-[var(--duration-fast)] ease-standard group-hover:translate-x-0.5" />
          </a>
          <a
            href="#contact-section"
            className="group inline-flex h-11 items-center gap-2 rounded-[4px] border border-border px-5 text-sm font-medium text-foreground transition-colors duration-[var(--duration-fast)] ease-standard hover:bg-accent"
          >
            <Sparkles className="h-4 w-4 text-muted-foreground transition-colors duration-[var(--duration-fast)] group-hover:text-foreground" />
            Contact Me
          </a>
          <Link
            href="/immersive"
            onClick={() => setStoredMode("3d")}
            className="group inline-flex h-11 items-center gap-2 rounded-[4px] border border-border px-5 text-sm font-medium text-foreground transition-colors duration-[var(--duration-fast)] ease-standard hover:bg-accent"
          >
            <Box className="h-4 w-4 text-muted-foreground transition-colors duration-[var(--duration-fast)] group-hover:text-foreground" />
            Explore in 3D
          </Link>
        </div>
      </div>

      <div className="relative z-10 w-full sm:mt-2">
        <div className="flex w-max animate-marquee gap-2 hover:[animation-play-state:paused] sm:gap-3 md:gap-4">
          {[...GOPHERS, ...GOPHERS].map((gopher, index) => (
            <div
              key={`${gopher.path}-${index}`}
              className="flex shrink-0 items-center justify-center p-1"
            >
              <img
                src={gopher.path}
                alt={gopher.alt}
                loading="lazy"
                className="aspect-square h-10 w-10 object-contain opacity-80 transition duration-[var(--duration-base)] ease-out hover:-translate-y-0.5 hover:opacity-100 sm:h-12 sm:w-12 md:h-16 md:w-16"
              />
            </div>
          ))}
        </div>
      </div>

      <div className="relative z-10 w-full max-w-3xl">
        <div className="flex w-max animate-marquee-reverse gap-2 hover:[animation-play-state:paused] sm:gap-3 md:gap-4">
          {[...TECH_LOGOS, ...TECH_LOGOS].map((logo, index) => (
            <div
              key={`${logo.path}-${index}`}
              className="flex shrink-0 items-center justify-center p-1"
            >
              <img
                src={logo.path}
                alt={logo.alt}
                loading="lazy"
                className="aspect-square h-8 w-8 object-contain opacity-50 grayscale transition duration-[var(--duration-base)] ease-out hover:-translate-y-0.5 hover:opacity-100 hover:grayscale-0 sm:h-10 sm:w-10 md:h-12 md:w-12"
              />
            </div>
          ))}
        </div>
      </div>

      <div className="absolute bottom-6 left-1/2 z-10 flex -translate-x-1/2 flex-col items-center gap-1.5 sm:bottom-10">
        <span className="text-micro uppercase tracking-[0.2em] text-muted-foreground">
          Scroll
        </span>
        <ArrowDown className="h-3.5 w-3.5 animate-pulse-signal text-muted-foreground sm:h-4 sm:w-4" />
      </div>
    </section>
  );
};

export default HeroSection;
