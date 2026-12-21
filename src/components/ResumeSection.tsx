"use client";

import dynamic from "next/dynamic";

const PDFViewer = dynamic(() => import("./PDFViewer"), { ssr: false });

const ResumeSection = () => {
  return (
    <section
      id="resume-section"
      className="min-h-screen w-full max-w-3xl mx-auto py-[clamp(5rem,10vh,7.5rem)] flex flex-col justify-center"
    >
      <div className="flex items-center gap-3 mb-4">
        <span aria-hidden="true" className="h-6 w-1 rounded-full bg-signal" />
        <h2 className="text-display-lg text-foreground">Resume</h2>
      </div>
      <p className="mb-8 max-w-3xl text-sm leading-relaxed text-muted-foreground sm:text-base">
        My CV in PDF form. Preview inline, zoom to read, or download and open it
        in a new tab.
      </p>
      <PDFViewer file="resume.pdf" downloadFileName="Ayoub_Krimi_Resume.pdf" />
    </section>
  );
};

export default ResumeSection;