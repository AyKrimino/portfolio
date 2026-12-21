"use client";

import dynamic from "next/dynamic";
import { useI18n } from "@/i18n/I18nProvider";

const PDFViewer = dynamic(() => import("./PDFViewer"), { ssr: false });

// Per-language resume file. All locales use the English resume for now; to add
// a translated resume, put the PDF in public/ and set `resume.file` in that
// locale's JSON file (and `resume.downloadFileName` if needed).
const ResumeSection = () => {
  const { t, tr } = useI18n();

  return (
    <section
      id="resume-section"
      className="min-h-screen w-full max-w-3xl mx-auto py-[clamp(5rem,10vh,7.5rem)] flex flex-col justify-center"
    >
      <div className="flex items-center gap-3 mb-4">
        <span aria-hidden="true" className="h-6 w-1 rounded-full bg-signal" />
        <h2 className="text-display-lg text-foreground">{t("resume.heading")}</h2>
      </div>
      <p className="mb-8 max-w-3xl text-sm leading-relaxed text-muted-foreground sm:text-base">
        {t("resume.description")}
      </p>
      <PDFViewer
        file={tr("resume.file", "resume.pdf")}
        downloadFileName={tr("resume.downloadFileName", "Ayoub_Krimi_Resume.pdf")}
      />
    </section>
  );
};

export default ResumeSection;
