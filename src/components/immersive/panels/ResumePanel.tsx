"use client";

import dynamic from "next/dynamic";
import { Button } from "@/components/ui/button";
import { Download } from "lucide-react";
import { withBasePath } from "@/lib/base-path";
import StationPanel from "./StationPanel";

const PDFViewer = dynamic(() => import("@/components/PDFViewer"), {
  ssr: false,
});

export default function ResumePanel({
  onClose,
  focusOnMount,
}: {
  onClose: () => void;
  focusOnMount?: boolean;
}) {
  return (
    <StationPanel
      id="immersive-panel-resume"
      title="Resume"
      onClose={onClose}
      focusOnMount={focusOnMount}
      normalHref="/#resume-section"
    >
      <PDFViewer file="resume.pdf" downloadFileName="Ayoub_Krimi_Resume.pdf" />
      <div className="mt-4 flex justify-center">
        <a href={withBasePath("/resume.pdf")} download="Ayoub_Krimi_Resume.pdf">
          <Button className="w-full sm:w-auto">
            <Download className="h-4 w-4" />
            Download PDF
          </Button>
        </a>
      </div>
    </StationPanel>
  );
}
