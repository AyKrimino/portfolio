"use client";

import { useState, useCallback, useEffect, useRef } from "react";
import { Document, Page, pdfjs } from "react-pdf";
import "react-pdf/dist/Page/TextLayer.css";
import "react-pdf/dist/Page/AnnotationLayer.css";
import {
  ChevronLeft,
  ChevronRight,
  Loader2,
  Download,
  ZoomIn,
  ZoomOut,
  ExternalLink,
  Scan,
} from "lucide-react";
import { Button } from "./ui/button";
import { withBasePath } from "@/lib/base-path";
import { useI18n } from "@/i18n/I18nProvider";

pdfjs.GlobalWorkerOptions.workerSrc = withBasePath("/pdf.worker.min.mjs");

const MIN_SCALE = 0.5;
const MAX_SCALE = 3;
const SCALE_STEP = 0.25;

interface PDFViewerProps {
  file: string;
  downloadFileName?: string;
  maxWidth?: number;
}

const PDFViewer = ({ file, downloadFileName, maxWidth = 780 }: PDFViewerProps) => {
  const { t } = useI18n();
  const [numPages, setNumPages] = useState<number | null>(null);
  const [pageNumber, setPageNumber] = useState(1);
  const [scale, setScale] = useState(1);
  const [containerWidth, setContainerWidth] = useState(maxWidth);
  const [pageHeight, setPageHeight] = useState<number | null>(null);

  const containerRef = useRef<HTMLDivElement>(null);

  const pdfUrl = file.startsWith("http")
    ? file
    : withBasePath(file.startsWith("/") ? file : `/${file}`);

  useEffect(() => {
    setPageNumber(1);
    setNumPages(null);
    setScale(1);
    setPageHeight(null);
  }, [file]);

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;
    const compute = () => {
      const w = el.clientWidth;
      setContainerWidth(Math.max(240, w));
    };
    compute();
    const ro = new ResizeObserver(compute);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const onDocumentLoadSuccess = useCallback(
    ({ numPages }: { numPages: number }) => {
      setNumPages(numPages);
    },
    [],
  );

  const onPageLoadSuccess = useCallback((page: { height: number }) => {
    setPageHeight(page.height);
  }, []);

  const goToPage = (delta: number) => {
    setPageNumber((p) => {
      if (!numPages) return p;
      return Math.min(numPages, Math.max(1, p + delta));
    });
  };

  const zoom = (delta: number) => {
    setScale((s) =>
      Math.min(MAX_SCALE, Math.max(MIN_SCALE, +(s + delta).toFixed(2))),
    );
  };

  const fitToWidth = () => setScale(1);

  const handleKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    if (e.key === "ArrowLeft") {
      e.preventDefault();
      goToPage(-1);
    } else if (e.key === "ArrowRight") {
      e.preventDefault();
      goToPage(1);
    } else if (e.key === "+" || e.key === "=") {
      e.preventDefault();
      zoom(SCALE_STEP);
    } else if (e.key === "-") {
      e.preventDefault();
      zoom(-SCALE_STEP);
    } else if (e.key === "0") {
      e.preventDefault();
      fitToWidth();
    }
  };

  const baseWidth = Math.min(containerWidth - 32, maxWidth);
  const renderedWidth = Math.max(200, baseWidth * scale);

  const iconButton =
    "inline-flex h-8 w-8 items-center justify-center rounded-[4px] text-muted-foreground transition-colors duration-[var(--duration-fast)] ease-standard hover:bg-accent hover:text-foreground disabled:opacity-30 disabled:cursor-not-allowed cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring";

  const toolbar = (
    <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border bg-muted/40 px-3 py-2 shrink-0">
      <div className="flex items-center gap-1">
        <button
          type="button"
          onClick={() => goToPage(-1)}
          disabled={pageNumber <= 1 || !numPages}
          className={iconButton}
          aria-label={t("pdfViewer.previousPage")}
        >
          <ChevronLeft className="h-4 w-4 rtl:rotate-180" />
        </button>
        <span
          className="min-w-[4.5rem] text-center text-xs tabular-nums text-muted-foreground"
          aria-live="polite"
        >
          {numPages ? `${pageNumber} / ${numPages}` : "…"}
        </span>
        <button
          type="button"
          onClick={() => goToPage(1)}
          disabled={!numPages || pageNumber >= (numPages ?? 1)}
          className={iconButton}
          aria-label={t("pdfViewer.nextPage")}
        >
          <ChevronRight className="h-4 w-4 rtl:rotate-180" />
        </button>
      </div>

      <div className="flex items-center gap-1">
        <button
          type="button"
          onClick={() => zoom(-SCALE_STEP)}
          disabled={scale <= MIN_SCALE}
          className={iconButton}
          aria-label={t("pdfViewer.zoomOut")}
        >
          <ZoomOut className="h-4 w-4" />
        </button>
        <span className="w-10 text-center text-xs tabular-nums text-muted-foreground">
          {Math.round(scale * 100)}%
        </span>
        <button
          type="button"
          onClick={() => zoom(SCALE_STEP)}
          disabled={scale >= MAX_SCALE}
          className={iconButton}
          aria-label={t("pdfViewer.zoomIn")}
        >
          <ZoomIn className="h-4 w-4" />
        </button>
        <button
          type="button"
          onClick={fitToWidth}
          className={iconButton}
          aria-label={t("pdfViewer.fitToWidth")}
          title={t("pdfViewer.fitToWidth")}
        >
          <Scan className="h-4 w-4" />
        </button>
      </div>

      <div className="flex items-center gap-1">
        <a
          href={pdfUrl}
          download={downloadFileName}
          className={iconButton}
          aria-label={t("pdfViewer.downloadPdf")}
          title={t("pdfViewer.downloadPdf")}
        >
          <Download className="h-4 w-4" />
        </a>
        <a
          href={pdfUrl}
          target="_blank"
          rel="noopener noreferrer"
          className={iconButton}
          aria-label={t("pdfViewer.openInNewTab")}
          title={t("pdfViewer.openInNewTab")}
        >
          <ExternalLink className="h-4 w-4" />
        </a>
      </div>
    </div>
  );

  return (
    <div
      ref={containerRef}
      tabIndex={0}
      role="region"
      aria-label={t("pdfViewer.regionLabel")}
      onKeyDown={handleKeyDown}
      className="rounded-[6px] border border-border bg-card/60 overflow-hidden focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
    >
      {toolbar}
      <div
        style={{ overflowAnchor: "none" }}
        className="flex justify-center overflow-x-auto py-4 px-4"
      >
        <Document
          file={pdfUrl}
          onLoadSuccess={onDocumentLoadSuccess}
          loading={
            <div className="flex items-center justify-center py-32">
              <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
            </div>
          }
          error={
            <div className="flex flex-col items-center justify-center py-20 gap-3 text-muted-foreground">
              <p className="text-sm">{t("pdfViewer.loadFailed")}</p>
              {downloadFileName && (
                <a href={pdfUrl} download={downloadFileName}>
                  <Button size="sm">
                    <Download className="h-4 w-4" />
                    {t("pdfViewer.downloadInstead")}
                  </Button>
                </a>
              )}
            </div>
          }
        >
          <Page
            pageNumber={pageNumber}
            width={renderedWidth}
            onLoadSuccess={onPageLoadSuccess}
            loading={
              <div
                style={{ minHeight: pageHeight ?? undefined }}
                className="flex items-center justify-center w-full py-16"
              >
                <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
              </div>
            }
          />
        </Document>
      </div>
    </div>
  );
};

export default PDFViewer;