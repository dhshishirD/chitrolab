import { BANGLA_FONTS } from "@/config/fonts";

let stylesheetInjected = false;

/**
 * Dynamically injects Google Fonts CSS for canvas-only Google OFL fonts
 * while self-hosted fonts (Kalpurush, Siyam Rupali, Nikosh) load from /fonts/.
 */
export function ensureCanvasFontsStylesheet(): void {
  if (typeof document === "undefined" || stylesheetInjected) return;
  const existing = document.getElementById("chitrolab-canvas-fonts");
  if (existing) {
    stylesheetInjected = true;
    return;
  }

  const families = BANGLA_FONTS.filter((f) => f.source === "google" && f.googleQuery)
    .map((f) => `family=${f.googleQuery}`)
    .join("&");

  if (!families) return;

  const link = document.createElement("link");
  link.id = "chitrolab-canvas-fonts";
  link.rel = "stylesheet";
  link.href = `https://fonts.googleapis.com/css2?${families}&display=swap`;
  document.head.appendChild(link);
  stylesheetInjected = true;
}

export async function ensureFontsLoaded(families: string[]): Promise<void> {
  if (typeof document === "undefined" || !("fonts" in document)) return;
  ensureCanvasFontsStylesheet();

  const unique = Array.from(new Set(families.filter(Boolean)));
  await Promise.allSettled(
    unique.flatMap((fam) => [
      document.fonts.load(`400 32px "${fam}"`),
      document.fonts.load(`700 32px "${fam}"`),
    ])
  );
  await document.fonts.ready;
}
