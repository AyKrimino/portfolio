"use client";

import { ABOUT_PARAGRAPHS } from "@/components/AboutSection";
import { withBasePath } from "@/lib/base-path";
import StationPanel from "./StationPanel";

type Props = {
  onClose: () => void;
  focusOnMount?: boolean;
};

/** About panel: the four About paragraphs and the framed GIF (DOM image). */
export default function AboutPanel({ onClose, focusOnMount }: Props) {
  return (
    <StationPanel
      id="immersive-panel-about"
      title="About"
      onClose={onClose}
      focusOnMount={focusOnMount}
      normalHref="/#about-section"
    >
      <div className="space-y-4">
        {ABOUT_PARAGRAPHS.map((item) => (
          <div key={item.title}>
            <h3 className="text-sm font-semibold text-foreground">
              {item.title}
            </h3>
            <p className="mt-1 text-sm leading-relaxed text-muted-foreground">
              {item.content}
            </p>
          </div>
        ))}
      </div>

      <figure className="mt-5">
        <div className="overflow-hidden rounded-[4px] border border-border bg-muted p-1.5">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={withBasePath("/theprimeagen.gif")}
            alt="The Primeagen"
            loading="lazy"
            className="h-auto w-full rounded-[2px] object-contain"
          />
        </div>
        <figcaption className="mt-2 text-center text-xs text-muted-foreground">
          The Primeagen energy I try to channel into my work.
        </figcaption>
      </figure>
    </StationPanel>
  );
}
