"use client";

import dynamic from "next/dynamic";
import Link from "next/link";
import { useState } from "react";
import {
  ArrowLeft,
  Lock,
  Building2,
  Calendar,
  Download,
  FileText,
  ExternalLink,
} from "lucide-react";
import { Card, CardContent } from "./ui/card";
import { Button } from "./ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "./ui/dialog";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "./ui/tabs";
import { ThemeToggle } from "./ThemeToggle";
import type { Project } from "@/types/projects";
import type { ProjectCaseStudy, CaseStudyDocument } from "@/types/case-study";
import { withBasePath } from "@/lib/base-path";
import { useI18n } from "@/i18n/I18nProvider";

const PDFViewer = dynamic(() => import("./PDFViewer"), { ssr: false });

interface CaseStudyViewProps {
  project: Project;
  caseStudy: ProjectCaseStudy;
}

const DOCUMENT_KEY_BY_SLUG: Record<string, string> = {
  report: "report",
  "presentation-0": "presentation0",
  "presentation-1": "presentation1",
};

const CaseStudyView = ({ project, caseStudy }: CaseStudyViewProps) => {
  const [activeScreenshot, setActiveScreenshot] = useState<number | null>(
    null,
  );
  const { t, tr } = useI18n();

  const contentBase = `caseStudy.${caseStudy.slug}`;
  const documents: (CaseStudyDocument & { key: string })[] = [
    ...(caseStudy.media.reportDocument
      ? [{ ...caseStudy.media.reportDocument, key: "report" }]
      : []),
    ...(caseStudy.media.presentations ?? []).map((doc, idx) => ({
      ...doc,
      key: `presentation-${idx}`,
    })),
  ];

  const localizedProjectTitle = tr(`${contentBase}.title`, project.title);
  const screenshots = caseStudy.media.screenshots ?? [];

  return (
    <div className="min-h-screen">
      <header className="sticky top-0 z-40 backdrop-blur-xl bg-background/80 border-b border-border/50">
        <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-3 flex items-center justify-between">
          <Link
            href="/#projects-section"
            className="inline-flex items-center gap-1.5 text-sm font-medium text-muted-foreground hover:text-foreground transition-colors"
          >
            <ArrowLeft className="h-4 w-4 rtl:rotate-180" />
            {t("caseStudy.backToProjects")}
          </Link>
          <ThemeToggle />
        </div>
      </header>

      <main className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16">
        {/* Hero */}
        <div className="mb-10">
          <div className="flex flex-wrap items-center gap-2 mb-4">
            {project.isClosedSource && (
              <span className="flex items-center gap-1 text-xs font-medium text-muted-foreground bg-muted/50 px-2.5 py-1 rounded-full">
                <Lock className="h-3 w-3" />
                {t("caseStudy.closedSource")}
              </span>
            )}
            {caseStudy.company && (
              <span className="flex items-center gap-1 text-xs font-medium text-muted-foreground bg-muted/50 px-2.5 py-1 rounded-full">
                <Building2 className="h-3 w-3" />
                {caseStudy.company}
              </span>
            )}
            <span className="flex items-center gap-1 text-xs font-medium text-muted-foreground bg-muted/50 px-2.5 py-1 rounded-full">
              <Calendar className="h-3 w-3" />
              {tr(`${contentBase}.period`, caseStudy.period)}
            </span>
          </div>

          <h1 className="text-3xl sm:text-4xl font-bold tracking-tight mb-3 bg-gradient-to-r from-foreground to-foreground/60 bg-clip-text text-transparent">
            {localizedProjectTitle}
          </h1>
          <p className="text-base sm:text-lg text-muted-foreground leading-relaxed">
            {tr(`${contentBase}.tagline`, caseStudy.tagline)}
          </p>
          <p className="text-sm text-muted-foreground/80 mt-2">
            {tr(`${contentBase}.role`, caseStudy.role)}
          </p>
        </div>

        {/* Confidentiality note */}
        {caseStudy.confidentialNote && (
          <div className="flex gap-3 p-4 rounded-xl border border-border/60 bg-muted/20 mb-10">
            <Lock className="h-4 w-4 shrink-0 mt-0.5 text-muted-foreground" />
            <p className="text-sm text-muted-foreground leading-relaxed">
              {tr(`${contentBase}.confidentialNote`, caseStudy.confidentialNote)}
            </p>
          </div>
        )}

        {/* Overview */}
        <section className="mb-12">
          <h2 className="text-xl font-semibold mb-4">{t("caseStudy.overview")}</h2>
          <div className="space-y-3">
            {caseStudy.overview.map((p, idx) => (
              <p
                key={idx}
                className="text-sm sm:text-base text-muted-foreground leading-relaxed"
              >
                {tr(`${contentBase}.overview.${idx}`, p)}
              </p>
            ))}
          </div>
          <div className="flex flex-wrap gap-1.5 mt-5">
            {caseStudy.techStack.map((tech) => (
              <span
                key={tech}
                className="text-xs px-2.5 py-1 rounded-full bg-secondary text-secondary-foreground/80"
              >
                {tech}
              </span>
            ))}
          </div>
        </section>

        {/* Highlights */}
        <section className="mb-12">
          <h2 className="text-xl font-semibold mb-4">{t("caseStudy.whatIDid")}</h2>
          <Card className="border-border/60">
            <CardContent className="pt-6">
              <ul className="space-y-3">
                {caseStudy.highlights.map((point, idx) => (
                  <li
                    key={idx}
                    className="flex gap-2.5 text-sm sm:text-base text-muted-foreground leading-relaxed"
                  >
                    <span className="mt-2 h-1 w-1 rounded-full bg-foreground/40 shrink-0" />
                    {tr(`${contentBase}.highlights.${idx}`, point)}
                  </li>
                ))}
              </ul>
            </CardContent>
          </Card>
        </section>

        {/* Architecture */}
        {caseStudy.architecture && caseStudy.architecture.length > 0 && (
          <section className="mb-12">
            <h2 className="text-xl font-semibold mb-4">{t("caseStudy.architecture")}</h2>
            <div className="space-y-3">
              {caseStudy.architecture.map((p, idx) => (
                <p
                  key={idx}
                  className="text-sm sm:text-base text-muted-foreground leading-relaxed"
                >
                  {tr(`${contentBase}.architecture.${idx}`, p)}
                </p>
              ))}
            </div>
          </section>
        )}

        {/* Challenges */}
        {caseStudy.challenges && caseStudy.challenges.length > 0 && (
          <section className="mb-12">
            <h2 className="text-xl font-semibold mb-4">
              {t("caseStudy.challenges")}
            </h2>
            <div className="space-y-4">
              {caseStudy.challenges.map((challenge, idx) => (
                <Card
                  key={challenge.title}
                  className="border-border/60 hover:border-border transition-colors duration-300"
                >
                  <CardContent className="pt-6">
                    <h3 className="text-base font-semibold mb-2">
                      {tr(`${contentBase}.challenges.${idx}.title`, challenge.title)}
                    </h3>
                    <p className="text-sm text-muted-foreground leading-relaxed">
                      {tr(
                        `${contentBase}.challenges.${idx}.description`,
                        challenge.description,
                      )}
                    </p>
                  </CardContent>
                </Card>
              ))}
            </div>
          </section>
        )}

        {/* Development activity */}
        <section className="mb-12">
          <h2 className="text-xl font-semibold mb-4">
            {t("caseStudy.activeDevelopmentTitle")}
          </h2>
          <Card className="border-border/60">
            <CardContent className="pt-6">
              <p className="text-sm sm:text-base text-muted-foreground leading-relaxed mb-4">
                {t("caseStudy.activeDevelopmentBody")}
              </p>
              <div className="rounded-xl overflow-hidden border border-border/60">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={withBasePath("/case-studies/posify/gitlab-activity.png")}
                  alt={t("caseStudy.activityAlt")}
                  className="w-full h-auto"
                />
              </div>
            </CardContent>
          </Card>
        </section>

        {/* Video demo */}
        {withBasePath(caseStudy.media.videoSrc || "") && (
          <section className="mb-12">
            <h2 className="text-xl font-semibold mb-4">{t("caseStudy.demo")}</h2>
            <div className="rounded-xl overflow-hidden border border-border/60 bg-black">
              <video
                controls
                preload="none"
                poster={caseStudy.media.videoPoster}
                className="w-full h-auto"
              >
                <source src={caseStudy.media.videoSrc} type="video/mp4" />
                {t("caseStudy.videoUnsupported")}
              </video>
            </div>
          </section>
        )}

        {/* Screenshots */}
        {screenshots.length > 0 && (
          <section className="mb-12">
            <h2 className="text-xl font-semibold mb-4">{t("caseStudy.screenshots")}</h2>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
              {screenshots.map((shot, idx) => (
                <button
                  key={withBasePath(shot.src)}
                  onClick={() => setActiveScreenshot(idx)}
                  className="group relative aspect-video rounded-lg overflow-hidden border border-border/60 hover:border-border transition-colors cursor-pointer"
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={withBasePath(shot.src)}
                    alt={tr(`${contentBase}.screenshotAlts.${idx}`, shot.alt)}
                    className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
                  />
                </button>
              ))}
            </div>

            <Dialog
              open={activeScreenshot !== null}
              onOpenChange={(open) => !open && setActiveScreenshot(null)}
            >
              <DialogContent className="w-[95vw] max-w-6xl!">
                {activeScreenshot !== null && (
                  <>
                    <DialogHeader>
                      <DialogTitle>
                        {tr(
                          `${contentBase}.screenshotAlts.${activeScreenshot}`,
                          screenshots[activeScreenshot].alt,
                        )}
                      </DialogTitle>
                    </DialogHeader>
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={withBasePath(screenshots[activeScreenshot].src)}
                      alt={tr(
                        `${contentBase}.screenshotAlts.${activeScreenshot}`,
                        screenshots[activeScreenshot].alt,
                      )}
                      className="w-full h-auto rounded-lg"
                    />
                    {screenshots[activeScreenshot].caption && (
                      <p className="text-sm text-muted-foreground text-center">
                        {screenshots[activeScreenshot].caption}
                      </p>
                    )}
                  </>
                )}
              </DialogContent>
            </Dialog>
          </section>
        )}

        {/* Documents: report + presentations */}
        {documents.length > 0 && (
          <section className="mb-4">
            <h2 className="text-xl font-semibold mb-4">
              {t("caseStudy.reportPresentations")}
            </h2>
            <Tabs defaultValue={documents[0].key}>
              <TabsList className="flex-wrap h-auto">
                {documents.map((doc) => {
                  const docKey = DOCUMENT_KEY_BY_SLUG[doc.key];
                  const docLabel = docKey
                    ? tr(
                        `${contentBase}.documentLabels.${docKey}`,
                        doc.label,
                      )
                    : doc.label;
                  return (
                    <TabsTrigger key={doc.key} value={doc.key}>
                      <FileText className="h-3.5 w-3.5 me-1.5" />
                      {docLabel}
                    </TabsTrigger>
                  );
                })}
              </TabsList>

              {documents.map((doc) => {
                const docKey = DOCUMENT_KEY_BY_SLUG[doc.key];
                const docLabel = docKey
                  ? tr(`${contentBase}.documentLabels.${docKey}`, doc.label)
                  : doc.label;
                return (
                  <TabsContent key={doc.key} value={doc.key} className="mt-4">
                    <PDFViewer file={withBasePath(doc.src)} downloadFileName={doc.downloadName} />
                    <div className="flex justify-center mt-4">
                      <a href={withBasePath(doc.src)} download={doc.downloadName}>
                        <Button variant="outline" size="sm">
                          <Download className="h-4 w-4" />
                          {t("caseStudy.downloadDoc", { label: docLabel })}
                        </Button>
                      </a>
                    </div>
                  </TabsContent>
                );
              })}
            </Tabs>
          </section>
        )}

        {/* Footer CTA */}
        <div className="flex flex-col sm:flex-row items-center justify-center gap-3 mt-16 pt-10 border-t border-border/50">
          <Link href="/#contact-section">
            <Button className="w-full sm:w-auto">
              {t("caseStudy.getInTouch")}
              <ExternalLink className="h-4 w-4" />
            </Button>
          </Link>
          <Link href="/#projects-section">
            <Button variant="outline" className="w-full sm:w-auto">
              <ArrowLeft className="h-4 w-4 rtl:rotate-180" />
              {t("caseStudy.backToProjects")}
            </Button>
          </Link>
        </div>
      </main>
    </div>
  );
};

export default CaseStudyView;
