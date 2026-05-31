import { toPng } from "html-to-image";

/** Social share copy for league standings. */
export function buildStandingsShareText(leagueName: string): string {
  return `Check out the ${leagueName} standings on oneVoneStudios!`;
}

export function buildWhatsAppShareUrl(text: string, url: string): string {
  return `https://wa.me/?text=${encodeURIComponent(`${text}\n${url}`)}`;
}

export function buildTwitterShareUrl(text: string, url: string): string {
  return `https://twitter.com/intent/tweet?text=${encodeURIComponent(text)}&url=${encodeURIComponent(url)}`;
}

export function openPopupShell(): Window | null {
  if (typeof window === "undefined") return null;
  return window.open("", "_blank", "noopener,noreferrer");
}

export function navigatePopup(popup: Window | null, url: string): void {
  if (!popup) {
    window.open(url, "_blank", "noopener,noreferrer");
    return;
  }
  popup.location.href = url;
}

export function dataUrlToFile(dataUrl: string, filename: string): File {
  const [header, base64] = dataUrl.split(",");
  const mime = header.match(/:(.*?);/)?.[1] ?? "image/png";
  const binary = atob(base64);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i += 1) {
    bytes[i] = binary.charCodeAt(i);
  }
  return new File([bytes], filename, { type: mime });
}

export function canShareFiles(files: File[]): boolean {
  if (typeof navigator === "undefined" || !navigator.share || !navigator.canShare) {
    return false;
  }
  try {
    return navigator.canShare({ files });
  } catch {
    return false;
  }
}

export async function shareFilesNative(
  files: File[],
  options: { title: string; text: string; url?: string },
): Promise<boolean> {
  if (!canShareFiles(files)) return false;
  await navigator.share({ ...options, files });
  return true;
}

export function downloadDataUrl(dataUrl: string, filename: string): void {
  const anchor = document.createElement("a");
  anchor.href = dataUrl;
  anchor.download = filename;
  anchor.click();
}

/** Renders `element` to a PNG data URL suitable for social sharing. */
export async function captureElementToPng(element: HTMLElement): Promise<string> {
  // Two animation frames so layout/fonts settle before capture.
  await new Promise<void>((resolve) => {
    requestAnimationFrame(() => requestAnimationFrame(() => resolve()));
  });

  // Clone into an isolated, in-frame wrapper. Capturing the original off-screen
  // node can produce empty exports on some browsers when the source has fixed
  // positioning/negative offsets.
  const wrapper = document.createElement("div");
  wrapper.style.position = "fixed";
  wrapper.style.left = "0";
  wrapper.style.top = "0";
  wrapper.style.opacity = "0";
  wrapper.style.pointerEvents = "none";
  wrapper.style.zIndex = "-1";
  wrapper.style.contain = "layout style paint";

  const clone = element.cloneNode(true) as HTMLElement;
  clone.style.position = "relative";
  clone.style.left = "0";
  clone.style.top = "0";
  clone.style.transform = "none";
  clone.style.zIndex = "0";

  wrapper.appendChild(clone);
  document.body.appendChild(wrapper);

  // Explicit dimensions guard against collapsed render bounds.
  const width = clone.offsetWidth || element.offsetWidth || 760;
  const height = clone.offsetHeight || clone.scrollHeight || element.offsetHeight || 0;

  // `skipFonts: true` is intentional: html-to-image otherwise tries to fetch and
  // inline every stylesheet on the page (including cross-origin font CSS such as
  // Google Fonts). A single CORS failure there throws and aborts the entire
  // capture, leaving the preview blank. Skipping font embedding lets the export
  // fall back to system fonts but guarantees the image always renders.
  const options = {
    cacheBust: true,
    pixelRatio: 2,
    backgroundColor: "#0f172a",
    skipFonts: true,
    width,
    ...(height ? { height } : {}),
    style: {
      // Neutralise the off-screen transform so the clone captures in-frame.
      transform: "none",
      left: "0",
      top: "0",
    },
  };

  try {
    return await toPng(clone, options);
  } catch {
    // Retry once — the first capture sometimes fails while assets resolve in
    // the cloned document.
    await new Promise<void>((resolve) => setTimeout(resolve, 120));
    return toPng(clone, options);
  } finally {
    wrapper.remove();
  }
}

export function slugifyFilename(value: string): string {
  return value
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 60) || "standings";
}
