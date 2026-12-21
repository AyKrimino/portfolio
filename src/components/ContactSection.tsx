"use client";

import {
  ArrowRight,
  ArrowUpRight,
  Github,
  Linkedin,
  Mail,
  Phone,
  Send,
  type LucideIcon,
} from "lucide-react";
import CopyButton from "@/components/CopyButton";
import { useI18n } from "@/i18n/I18nProvider";

// Shared with immersive mode (outline + ContactPanel). Kept unchanged.
export const CONTACT_INTRO =
  "Let's connect. Whether you have a question, a project idea, or just want to say hi — my inbox is always open.";

export const LINK_ITEMS = [
  {
    id: "gmail",
    url: "mailto:ayoub.krimi14@gmail.com",
    label: "Email",
    detail: "ayoub.krimi14@gmail.com",
    IconComponent: Mail,
    external: false,
  },
  {
    id: "github",
    url: "https://github.com/AyKrimino",
    label: "GitHub",
    detail: "@AyKrimino",
    IconComponent: Github,
    external: true,
  },
  {
    id: "linkedin",
    url: "https://linkedin.com/in/ayoub-krimi",
    label: "LinkedIn",
    detail: "in/ayoub-krimi",
    IconComponent: Linkedin,
    external: true,
  },
];

const EMAIL = {
  detail: "ayoub.krimi14@gmail.com",
  href: "mailto:ayoub.krimi14@gmail.com",
};

type ContactChannel = {
  id: string;
  detail: string;
  href: string;
  external: boolean;
  IconComponent: LucideIcon;
  /** When true, the card shows a copy button for the detail text. */
  copyable?: boolean;
};

const CONTACT_CHANNELS: ContactChannel[] = [
  {
    id: "phone",
    detail: "+216 55 409 969",
    href: "tel:+21655409969",
    external: false,
    IconComponent: Phone,
    copyable: true,
  },
  {
    id: "telegram",
    detail: "@krimino",
    href: "https://t.me/krimino",
    external: true,
    IconComponent: Send,
  },
  {
    id: "github",
    detail: "@AyKrimino",
    href: "https://github.com/AyKrimino",
    external: true,
    IconComponent: Github,
  },
  {
    id: "linkedin",
    detail: "in/ayoub-krimi",
    href: "https://linkedin.com/in/ayoub-krimi",
    external: true,
    IconComponent: Linkedin,
  },
];

const ContactSection = () => {
  const { t } = useI18n();

  return (
    <section
      id="contact-section"
      className="min-h-screen w-full max-w-3xl mx-auto py-[clamp(5rem,10vh,7.5rem)] flex flex-col justify-center"
    >
      <div className="flex items-center gap-3 mb-4">
        <span aria-hidden="true" className="h-6 w-1 rounded-full bg-signal" />
        <h2 className="text-display-lg text-foreground">{t("contact.heading")}</h2>
      </div>

      <p className="mb-8 max-w-2xl text-sm leading-relaxed text-muted-foreground sm:text-base">
        {t("contact.lead")}
      </p>

      {/* Primary action — email */}
      <div className="group relative flex flex-col gap-5 overflow-hidden rounded-[6px] border border-border bg-card p-5 transition-colors duration-[var(--duration-fast)] ease-standard hover:border-signal/40 sm:flex-row sm:items-center sm:justify-between sm:p-6">
        <div
          aria-hidden="true"
          className="absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-signal/60 to-signal/10 opacity-0 transition-opacity duration-[var(--duration-base)] ease-standard group-hover:opacity-100"
        />

        <div className="flex min-w-0 items-center gap-4">
          <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-[4px] border border-border bg-background text-signal-ink transition-colors duration-[var(--duration-fast)] ease-standard group-hover:border-signal/40">
            <Mail className="h-5 w-5" aria-hidden="true" />
          </span>
          <div className="min-w-0">
            <p className="text-micro uppercase tracking-[0.18em] text-muted-foreground">
              {t("contact.emailLabel")}
            </p>
            <div className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-1">
              <a
                href={EMAIL.href}
                className="break-all rounded-[4px] text-base font-semibold text-foreground transition-colors duration-[var(--duration-fast)] ease-standard hover:text-signal-ink sm:text-heading"
              >
                <bdi dir="ltr">{EMAIL.detail}</bdi>
              </a>
              <CopyButton
                value={EMAIL.detail}
                label={t("contact.copyEmailLabel")}
              />
            </div>
          </div>
        </div>

        <a
          href={EMAIL.href}
          className="group/cta inline-flex min-h-11 items-center justify-center gap-2 self-start rounded-[4px] bg-primary px-4 py-2.5 text-sm font-medium text-primary-foreground transition-colors duration-[var(--duration-fast)] ease-standard hover:bg-signal hover:text-signal-foreground sm:self-center"
        >
          {t("contact.sendEmail")}
          <ArrowRight
            className="h-4 w-4 transition-transform duration-[var(--duration-base)] ease-standard group-hover/cta:translate-x-0.5 rtl:rotate-180 rtl:group-hover/cta:-translate-x-0.5"
            aria-hidden="true"
          />
        </a>
      </div>

      {/* Other channels */}
      <div className="mt-6 mb-3 flex items-center gap-2.5">
        <span
          aria-hidden="true"
          className="h-4 w-1 rounded-full bg-signal/60"
        />
        <h3 className="text-micro uppercase tracking-[0.18em] text-muted-foreground">
          {t("contact.otherChannels")}
        </h3>
      </div>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        {CONTACT_CHANNELS.map((item) => {
          const Icon = item.IconComponent;
          const label = t(`contact.channels.${item.id}.label`);

          return (
            <div
              key={item.id}
              className="group relative flex min-h-16 items-center gap-3 rounded-[6px] border border-border bg-card/60 p-3.5 transition-colors duration-[var(--duration-fast)] ease-standard hover:border-signal/40 hover:bg-accent sm:p-4"
            >
              <a
                href={item.href}
                target={item.external ? "_blank" : undefined}
                rel={item.external ? "noopener noreferrer" : undefined}
                className="flex min-w-0 flex-1 items-center gap-3 rounded-[4px] after:absolute after:inset-0"
              >
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-[4px] border border-border bg-background text-signal-ink transition-colors duration-[var(--duration-fast)] ease-standard group-hover:border-signal/40">
                  <Icon className="h-4 w-4" aria-hidden="true" />
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block text-sm font-medium text-foreground">
                    {label}
                  </span>
                  <span className="block truncate text-xs text-muted-foreground">
                    <bdi dir="ltr">{item.detail}</bdi>
                  </span>
                </span>
                {item.external && (
                  <>
                    <ArrowUpRight
                      className="h-4 w-4 shrink-0 text-muted-foreground transition-colors duration-[var(--duration-fast)] ease-standard group-hover:text-signal-ink rtl:-scale-x-100"
                      aria-hidden="true"
                    />
                    <span className="sr-only">
                      {" "}
                      {t("contact.opensInNewTab")}
                    </span>
                  </>
                )}
              </a>
              {item.copyable && (
                <CopyButton
                  value={item.detail}
                  label={t(`contact.channels.${item.id}.copyLabel`)}
                  className="relative z-10"
                />
              )}
            </div>
          );
        })}
      </div>

      {/* Sign-off terminal node */}
      <div
        aria-hidden="true"
        className="mt-10 flex flex-col items-center self-center"
      >
        <span className="h-10 w-px bg-border" />
        <span className="flex h-3 w-3 items-center justify-center rounded-full border border-signal/60 bg-background">
          <span className="h-1.5 w-1.5 rounded-full bg-signal animate-pulse-signal" />
        </span>
      </div>
    </section>
  );
};

export default ContactSection;
