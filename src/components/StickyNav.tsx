"use client";

import { useEffect, useState } from "react";
import { Sheet, SheetContent, SheetTrigger, SheetClose } from "./ui/sheet";
import { Menu } from "lucide-react";
import { ThemeToggle } from "./ThemeToggle";
import ModeToggle from "./ModeToggle";
import { LanguageSwitcher, LanguageSwitcherGroup } from "./LanguageSwitcher";
import { useI18n } from "@/i18n/I18nProvider";
import { IMMERSIVE_ENABLED } from "@/lib/features";

const NAV_ITEMS = [
  { id: "hero-section", key: "home" },
  { id: "about-section", key: "about" },
  { id: "experience-section", key: "experience" },
  { id: "projects-section", key: "projects" },
  { id: "skills-section", key: "skills" },
  { id: "education-section", key: "education" },
  { id: "resume-section", key: "resume" },
  { id: "contact-section", key: "contact" },
] as const;

export default function StickyNav() {
  const [active, setActive] = useState<string>("hero-section");
  const [scrolled, setScrolled] = useState(false);
  const { t, dir } = useI18n();

  useEffect(() => {
    const observers: IntersectionObserver[] = [];
    const options = { root: null, rootMargin: "-40% 0px -40% 0px", threshold: 0 };
    NAV_ITEMS.forEach((item) => {
      const el = document.getElementById(item.id);
      if (!el) return;
      const io = new IntersectionObserver((entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) setActive(item.id);
        });
      }, options);
      io.observe(el);
      observers.push(io);
    });

    const handleScroll = () => setScrolled(window.scrollY > 20);
    handleScroll();
    window.addEventListener("scroll", handleScroll, { passive: true });

    return () => {
      observers.forEach((o) => o.disconnect());
      window.removeEventListener("scroll", handleScroll);
    };
  }, []);

  return (
    <header className="fixed inset-x-0 top-0 z-50">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <nav
          className={`
            flex h-[52px] md:h-14 items-center justify-between
            border-b transition-colors duration-[var(--duration-base)] ease-standard
            ${scrolled
              ? "bg-background/85 border-border backdrop-blur-md"
              : "bg-transparent border-transparent"
            }
          `}
        >
          <div className="hidden md:flex flex-1" />

          <ul className="hidden md:flex items-center gap-0.5">
            {NAV_ITEMS.map((item) => (
              <li key={item.id} className="h-14">
                <a
                  href={`#${item.id}`}
                  className={`relative flex h-full items-center whitespace-nowrap px-1 text-sm font-medium transition-colors duration-[var(--duration-fast)] ease-standard lg:px-3 ${
                    active === item.id
                      ? "text-foreground"
                      : "text-muted-foreground hover:text-foreground"
                  }`}
                  aria-current={active === item.id ? "true" : undefined}
                >
                  {t(`nav.${item.key}`)}
                  {active === item.id && (
                    <span
                      aria-hidden="true"
                      className="absolute inset-x-2 bottom-0 h-0.5 bg-signal"
                    />
                  )}
                </a>
              </li>
            ))}
          </ul>

          <div className="hidden md:flex flex-1 items-center justify-end gap-1">
            <LanguageSwitcher />
            {IMMERSIVE_ENABLED && (
              <>
                <span className="lg:hidden">
                  <ModeToggle mode="normal" compact />
                </span>
                <span className="hidden lg:inline-flex">
                  <ModeToggle mode="normal" />
                </span>
              </>
            )}
            <ThemeToggle />
          </div>

          <div className="flex md:hidden items-center justify-between w-full">
            <Sheet>
              <SheetTrigger asChild>
                <button
                  type="button"
                  aria-label={t("nav.openNavigation")}
                  className="inline-flex h-10 w-10 items-center justify-center rounded-[4px] text-foreground transition-colors duration-[var(--duration-fast)] ease-standard hover:bg-accent cursor-pointer"
                >
                  <Menu className="h-5 w-5" />
                </button>
              </SheetTrigger>
              <SheetContent
                side={dir === "rtl" ? "right" : "left"}
                closeLabel={t("nav.close")}
                className={`w-64 bg-background ${
                  dir === "rtl"
                    ? "border-s border-border"
                    : "border-e border-border"
                }`}
              >
                <div className="mt-12 flex flex-col gap-1">
                  {NAV_ITEMS.map((item) => (
                    <SheetClose key={item.id} asChild>
                      <a
                        href={`#${item.id}`}
                        className={`relative flex items-center rounded-[4px] px-3 py-2.5 text-sm font-medium transition-colors duration-[var(--duration-fast)] ease-standard ${
                          active === item.id
                            ? "bg-accent text-foreground"
                            : "text-muted-foreground hover:bg-accent hover:text-foreground"
                        }`}
                        aria-current={active === item.id ? "true" : undefined}
                      >
                        {active === item.id && (
                          <span
                            aria-hidden="true"
                            className="absolute inset-y-2 start-0 w-0.5 bg-signal"
                          />
                        )}
                        {t(`nav.${item.key}`)}
                      </a>
                    </SheetClose>
                  ))}
                  <div className="mt-4 border-t border-border pt-4">
                    <LanguageSwitcherGroup />
                  </div>
                  {IMMERSIVE_ENABLED && (
                    <div className="mt-4 border-t border-border pt-4">
                      <ModeToggle mode="normal" />
                    </div>
                  )}
                </div>
              </SheetContent>
            </Sheet>
            <div className="flex items-center gap-1">
              <LanguageSwitcher />
              {IMMERSIVE_ENABLED && <ModeToggle mode="normal" compact />}
              <ThemeToggle />
            </div>
          </div>
        </nav>
      </div>
    </header>
  );
}
