"use client";

import { useRef, useState } from "react";
import { Download, Loader2, Check } from "lucide-react";
import { toPng } from "html-to-image";
import styles from "./deck.module.css";
import { cn } from "@/lib/utils";

interface SlideWrapperProps {
  slideName: string;
  slideNumber: number;
  children: React.ReactNode;
}

export function SlideWrapper({ slideName, slideNumber, children }: SlideWrapperProps) {
  const slideRef = useRef<HTMLDivElement>(null);
  const [status, setStatus] = useState<"idle" | "loading" | "success" | "error">("idle");

  const handleDownload = async () => {
    if (!slideRef.current || status === "loading") return;

    setStatus("loading");

    try {
      const dataUrl = await toPng(slideRef.current, {
        cacheBust: true,
        pixelRatio: 2,
        backgroundColor: "#ffffff",
        // Filter out the download button itself from the captured image
        filter: (node) => {
          if (node instanceof HTMLElement) {
            return !node.dataset.exportIgnore;
          }
          return true;
        },
      });

      const link = document.createElement("a");
      link.download = `onevone-pitch-${String(slideNumber).padStart(2, "0")}-${slideName
        .toLowerCase()
        .replace(/\s+/g, "-")}.png`;
      link.href = dataUrl;
      link.click();

      setStatus("success");
      setTimeout(() => setStatus("idle"), 2000);
    } catch (error) {
      console.error("Failed to export slide:", error);
      setStatus("error");
      setTimeout(() => setStatus("idle"), 2000);
    }
  };

  return (
    <div ref={slideRef} className="relative bg-white print:break-after-page">
      <span className={`${styles.ticket} absolute left-4 top-4 z-30`}>{String(slideNumber).padStart(2, "0")} · {slideName}</span>
      {children}

      {/* Download Button (overlay, excluded from screenshot) */}
      <button
        type="button"
        data-export-ignore="true"
        onClick={handleDownload}
        disabled={status === "loading"}
        aria-label={`Download slide ${slideNumber}: ${slideName}`}
        className={cn(
          "print:hidden absolute top-4 right-4 z-50 flex items-center gap-2 px-3 py-2 rounded-full border text-xs font-bold uppercase tracking-widest transition-all duration-300 shadow-sm",
          status === "idle" &&
            "bg-[#101d30] border-transparent text-white hover:bg-teal-800",
          status === "loading" && "bg-slate-100 border-slate-200 text-teal-800 cursor-wait",
          status === "success" &&
            "bg-emerald-500 border-emerald-400 text-[#101d30]",
          status === "error" &&
            "bg-destructive border-destructive text-white"
        )}
      >
        {status === "idle" && (
          <>
            <Download className="w-3.5 h-3.5" />
            <span className="hidden md:inline">Download</span>
          </>
        )}
        {status === "loading" && (
          <>
            <Loader2 className="w-3.5 h-3.5 animate-spin" />
            <span className="hidden md:inline">Exporting…</span>
          </>
        )}
        {status === "success" && (
          <>
            <Check className="w-3.5 h-3.5" />
            <span className="hidden md:inline">Saved</span>
          </>
        )}
        {status === "error" && (
          <>
            <span>Failed</span>
          </>
        )}
      </button>
    </div>
  );
}
