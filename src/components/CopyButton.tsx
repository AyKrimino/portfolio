"use client";

import { useEffect, useRef, useState } from "react";
import { Check, Copy as CopyIcon } from "lucide-react";
import { useI18n } from "@/i18n/I18nProvider";

type CopyStatus = "idle" | "copied" | "error";

type CopyButtonProps = {
  value: string;
  /** Short name of the value, used in the accessible label, e.g. "email address". */
  label: string;
  className?: string;
};

const copyText = async (text: string): Promise<boolean> => {
  if (navigator.clipboard?.writeText) {
    try {
      await navigator.clipboard.writeText(text);
      return true;
    } catch {
      // Fall through to the legacy path (e.g. insecure context or denied permission).
    }
  }
  try {
    const textarea = document.createElement("textarea");
    textarea.value = text;
    textarea.setAttribute("readonly", "");
    textarea.style.position = "fixed";
    textarea.style.opacity = "0";
    document.body.appendChild(textarea);
    textarea.select();
    const ok = document.execCommand("copy");
    document.body.removeChild(textarea);
    return ok;
  } catch {
    return false;
  }
};

const CopyButton = ({ value, label, className = "" }: CopyButtonProps) => {
  const { t } = useI18n();
  const [status, setStatus] = useState<CopyStatus>("idle");
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    return () => {
      if (timer.current) clearTimeout(timer.current);
    };
  }, []);

  const handleCopy = async () => {
    if (timer.current) clearTimeout(timer.current);
    const ok = await copyText(value);
    setStatus(ok ? "copied" : "error");
    timer.current = setTimeout(() => setStatus("idle"), 2000);
  };

  const accessibleName =
    status === "copied"
      ? t("copy.copied", { label })
      : status === "error"
        ? t("copy.error", { label })
        : t("copy.copy", { label });

  return (
    <>
      <button
        type="button"
        onClick={handleCopy}
        aria-label={accessibleName}
        className={`inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-[4px] border border-border bg-background text-muted-foreground transition-colors duration-[var(--duration-fast)] ease-standard hover:border-signal/40 hover:text-signal-ink ${
          status === "copied" ? "border-signal/40 text-signal-ink" : ""
        } ${className}`}
      >
        {status === "copied" ? (
          <Check className="h-4 w-4" aria-hidden="true" />
        ) : (
          <CopyIcon className="h-4 w-4" aria-hidden="true" />
        )}
      </button>
      <span role="status" aria-live="polite" className="sr-only">
        {status === "copied"
          ? t("copy.statusCopied")
          : status === "error"
            ? t("copy.statusError")
            : ""}
      </span>
    </>
  );
};

export default CopyButton;
