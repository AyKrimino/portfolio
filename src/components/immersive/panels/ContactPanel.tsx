"use client";

import { ArrowUpRight } from "lucide-react";
import { CONTACT_INTRO, LINK_ITEMS } from "@/components/ContactSection";
import { withBasePath } from "@/lib/base-path";
import StationPanel from "./StationPanel";

export default function ContactPanel({
  onClose,
  focusOnMount,
}: {
  onClose: () => void;
  focusOnMount?: boolean;
}) {
  return (
    <StationPanel
      id="immersive-panel-contact"
      title="Contact"
      onClose={onClose}
      focusOnMount={focusOnMount}
      normalHref="/#contact-section"
    >
      <p className="text-sm text-muted-foreground">{CONTACT_INTRO}</p>

      <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-3">
        {LINK_ITEMS.map((item) => {
          const Icon = item.IconComponent;
          return (
            <a
              key={item.id}
              href={item.url}
              target={item.external ? "_blank" : undefined}
              rel={item.external ? "noopener noreferrer" : undefined}
              className="group relative overflow-hidden rounded-[4px] border border-border bg-background/60 p-4 text-center transition-colors duration-[var(--duration-fast)] ease-standard hover:bg-accent"
            >
              <div className="mx-auto mb-2 inline-flex h-10 w-10 items-center justify-center rounded-full bg-primary/10 text-primary">
                <Icon className="h-5 w-5" />
              </div>
              <h3 className="text-sm font-semibold text-foreground">
                {item.label}
              </h3>
              <p className="text-xs text-muted-foreground">{item.detail}</p>
              {item.external && (
                <ArrowUpRight className="absolute right-2 top-2 h-4 w-4 text-muted-foreground opacity-0 transition-opacity group-hover:opacity-100" />
              )}
            </a>
          );
        })}
      </div>

      <div className="mx-auto mt-4 max-w-sm">
        <div className="overflow-hidden rounded-[4px] border border-border bg-muted/10 p-1.5">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={withBasePath("/demo.gif")}
            alt="Portfolio demo"
            loading="lazy"
            className="h-auto w-full rounded-[2px] object-contain"
          />
        </div>
      </div>
    </StationPanel>
  );
}
