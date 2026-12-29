"use client";

import { useCallback, useEffect, useImperativeHandle, useRef, useState } from "react";
import type { Locale } from "@/i18n/types";
import type { TemplateDocument } from "@/lib/editor/types";

export interface SvgTextGroupItem {
  key: string;
  text: string;
  fontFamily: string;
  isHeadline: boolean;
  fill: string;
  elements: SVGTextElement[];
}

export interface SvgImageSlotItem {
  key: string;
  label: string;
  hasImage: boolean;
  href: string;
  offsetX: number;
  offsetY: number;
  scale: number;
  flipX: boolean;
  imageEl: SVGImageElement;
  placeholderEl: Element | null;
  baseX: number;
  baseY: number;
  baseW: number;
  baseH: number;
}

export interface SvgPosterHandle {
  exportDataUrl: (mimeType: string, quality: number, pixelRatio: number) => Promise<string>;
  getTextGroups: () => SvgTextGroupItem[];
  getImageSlots: () => SvgImageSlotItem[];
  updateTextGroup: (key: string, newText: string, fontFamily?: string, fill?: string) => void;
  updateImageSlot: (
    key: string,
    patch: { href?: string; offsetX?: number; offsetY?: number; scale?: number; flipX?: boolean }
  ) => void;
  setHeadlineFont: (fontFamily: string, customFontDataUrl?: string, customFontName?: string) => void;
  setBackgroundFill: (color: string) => void;
  getBackgroundFill: () => string;
}

interface SvgPosterStageViewProps {
  doc: TemplateDocument;
  locale: Locale;
  svgRefOut: React.RefObject<SvgPosterHandle | null>;
  onSelectionChange: (sel: { kind: "text" | "image" | null; key: string | null }) => void;
  onSyncLayers: () => void;
}

function fitAllSvgTexts(svg: SVGSVGElement) {
  svg.querySelectorAll("text").forEach((el) => {
    const group = el.closest(".t");
    const maxAttr = group?.getAttribute("data-max");
    const maxLen = maxAttr ? Number(maxAttr) : 1020;

    // Preserve original font-size so repeated edits restore cleanly
    let baseFsAttr = el.getAttribute("data-base-fs");
    if (!baseFsAttr) {
      const rawFs = el.getAttribute("font-size") || window.getComputedStyle(el).fontSize;
      const parsed = parseFloat(rawFs || "");
      if (Number.isFinite(parsed) && parsed > 0) {
        baseFsAttr = String(parsed);
        el.setAttribute("data-base-fs", baseFsAttr);
      }
    }
    if (baseFsAttr) {
      el.setAttribute("font-size", baseFsAttr);
    }

    el.removeAttribute("textLength");
    el.removeAttribute("lengthAdjust");
    try {
      const len = el.getComputedTextLength();
      if (len > maxLen && baseFsAttr) {
        const baseFs = parseFloat(baseFsAttr);
        const ratio = Math.max(0.62, (maxLen / len) * 0.98);
        el.setAttribute("font-size", String(Math.round(baseFs * ratio * 10) / 10));
      }
      if (el.getComputedTextLength() > maxLen) {
        el.setAttribute("textLength", String(maxLen));
        el.setAttribute("lengthAdjust", "spacingAndGlyphs");
      }
    } catch {
      // ignore unrendered text
    }
  });
}

async function blobToDataUrl(blob: Blob): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result));
    reader.onerror = () => reject(new Error("FileReader failed"));
    reader.readAsDataURL(blob);
  });
}

const FONT_FILE_MAP: Record<string, Array<{ file: string; weight: string }>> = {
  Galada: [
    { file: "/fonts/galada-400-bengali.woff2", weight: "400" },
    { file: "/fonts/galada-400-latin.woff2", weight: "400" },
  ],
  Alkatra: [
    { file: "/fonts/alkatra-600-bengali.woff2", weight: "600" },
    { file: "/fonts/alkatra-700-bengali.woff2", weight: "700" },
    { file: "/fonts/alkatra-700-latin.woff2", weight: "700" },
  ],
  Atma: [
    { file: "/fonts/atma-600-bengali.woff2", weight: "600" },
    { file: "/fonts/atma-700-bengali.woff2", weight: "700" },
    { file: "/fonts/atma-700-latin.woff2", weight: "700" },
  ],
  "Baloo Da 2": [
    { file: "/fonts/baloo-da-2-700-bengali.woff2", weight: "700" },
    { file: "/fonts/baloo-da-2-800-bengali.woff2", weight: "800" },
    { file: "/fonts/baloo-da-2-800-latin.woff2", weight: "800" },
  ],
  Mina: [
    { file: "/fonts/mina-700-bengali.woff2", weight: "700" },
    { file: "/fonts/mina-700-latin.woff2", weight: "700" },
  ],
  "Noto Serif Bengali": [
    { file: "/fonts/noto-serif-bengali-700-bengali.woff2", weight: "700" },
    { file: "/fonts/noto-serif-bengali-800-bengali.woff2", weight: "800" },
    { file: "/fonts/noto-serif-bengali-800-latin.woff2", weight: "800" },
  ],
  "Anek Bangla": [
    { file: "/fonts/anek-bangla-700-bengali.woff2", weight: "700" },
    { file: "/fonts/anek-bangla-800-bengali.woff2", weight: "800" },
    { file: "/fonts/anek-bangla-800-latin.woff2", weight: "800" },
  ],
  "Hind Siliguri": [
    { file: "/fonts/baloo-da-2-700-bengali.woff2", weight: "700" },
  ],
};

export function SvgPosterStageView({
  doc,
  locale,
  svgRefOut,
  onSelectionChange,
  onSyncLayers,
}: SvgPosterStageViewProps) {
  const svgElRef = useRef<SVGSVGElement | null>(null);
  const textGroupsRef = useRef<SvgTextGroupItem[]>([]);
  const imageSlotsRef = useRef<SvgImageSlotItem[]>([]);
  const customFontsCssRef = useRef<string>("");
  const [selectedHighlight, setSelectedHighlight] = useState<string | null>(null);

  const indexSvgElements = useCallback(() => {
    const svg = svgElRef.current;
    if (!svg || !doc.svgPoster) return;

    // 1. Group stacked <text> elements (e.g. 3D extrusion/outline/fill sharing same parent + text)
    const groups: SvgTextGroupItem[] = [];
    const visited = new Set<SVGTextElement>();
    const allTexts = Array.from(svg.querySelectorAll("text"));

    for (const el of allTexts) {
      if (visited.has(el)) continue;
      const txt = el.textContent ?? "";
      const parent = el.parentElement;
      const siblings = parent
        ? Array.from(parent.children).filter(
            (c): c is SVGTextElement =>
              c.tagName.toLowerCase() === "text" && (c.textContent ?? "") === txt
          )
        : [el];

      siblings.forEach((s) => visited.add(s));
      const topEl = siblings[siblings.length - 1] ?? el;
      const isHeadline = Boolean(el.closest(".t")) || Number(topEl.getAttribute("font-size") ?? 0) >= 60;
      const ff =
        topEl.getAttribute("font-family")?.replace(/['"]/g, "").split(",")[0].trim() ||
        doc.svgPoster.headlineFont;
      const fillAttr = topEl.getAttribute("fill") || "#ffffff";

      groups.push({
        key: `txt-${groups.length}`,
        text: txt,
        fontFamily: ff,
        isHeadline,
        fill: fillAttr.startsWith("#") ? fillAttr : "#ffffff",
        elements: siblings,
      });
    }
    textGroupsRef.current = groups;

    // 2. Index image slots (.s groups, main #p, or standalone <image>)
    const slots: SvgImageSlotItem[] = [];
    const seenImgs = new Set<SVGImageElement>();
    const allImgs = Array.from(svg.querySelectorAll("image"));
    allImgs.forEach((im, idx) => {
      if (seenImgs.has(im)) return;
      seenImgs.add(im);
      const parentS = im.closest(".s");
      const ph =
        parentS?.querySelector(".ph") ||
        (im.id.endsWith("p") ? svg.querySelector(`#${doc.svgPoster!.idPrefix}ph`) : null);
      const baseX = Number(im.getAttribute("data-bx") ?? im.getAttribute("x") ?? 0);
      const baseY = Number(im.getAttribute("data-by") ?? im.getAttribute("y") ?? 0);
      const baseW = Number(im.getAttribute("data-bw") ?? im.getAttribute("width") ?? 200);
      const baseH = Number(im.getAttribute("data-bh") ?? im.getAttribute("height") ?? 200);
      im.setAttribute("data-bx", String(baseX));
      im.setAttribute("data-by", String(baseY));
      im.setAttribute("data-bw", String(baseW));
      im.setAttribute("data-bh", String(baseH));

      const isMain = im.id.endsWith("p") || baseW >= 300;
      const label = isMain
        ? locale === "bn"
          ? "মূল ছবি (প্রার্থী / প্রধান)"
          : "Main Portrait Photo"
        : parentS
        ? `${locale === "bn" ? "স্লট" : "Slot"} ${slots.length + 1}`
        : `${locale === "bn" ? "প্রতীক / লোগো" : "Symbol / Logo"}`;

      const href = im.getAttribute("href") || im.getAttributeNS("http://www.w3.org/1999/xlink", "href") || "";
      slots.push({
        key: `img-${idx}`,
        label,
        hasImage: Boolean(href),
        href,
        offsetX: 0,
        offsetY: 0,
        scale: 1,
        flipX: false,
        imageEl: im,
        placeholderEl: ph,
        baseX,
        baseY,
        baseW,
        baseH,
      });
    });
    imageSlotsRef.current = slots;

    fitAllSvgTexts(svg);
    onSyncLayers();
  }, [doc.svgPoster, locale, onSyncLayers]);

  useEffect(() => {
    const svg = svgElRef.current;
    if (!svg || !doc.svgPoster) return;
    indexSvgElements();
    if (typeof document !== "undefined" && "fonts" in document) {
      document.fonts.ready.then(() => {
        if (svgElRef.current) {
          fitAllSvgTexts(svgElRef.current);
        }
      });
    }
  }, [doc.id, doc.svgPoster, indexSvgElements]);

  useImperativeHandle(svgRefOut, () => ({
    getTextGroups: () => textGroupsRef.current,
    getImageSlots: () => imageSlotsRef.current,
    updateTextGroup: (key, newText, fontFamily, fill) => {
      const grp = textGroupsRef.current.find((g) => g.key === key);
      if (!grp) return;
      grp.text = newText;
      if (fontFamily) grp.fontFamily = fontFamily;
      if (fill) grp.fill = fill;
      grp.elements.forEach((el, idx) => {
        el.textContent = newText;
        if (fontFamily) {
          el.setAttribute("font-family", `'${fontFamily}', sans-serif`);
        }
        // Only recolor top-most fill layer if not a gradient url
        if (fill && idx === grp.elements.length - 1 && !(el.getAttribute("fill") || "").startsWith("url(")) {
          el.setAttribute("fill", fill);
        }
      });
      if (svgElRef.current) fitAllSvgTexts(svgElRef.current);
      onSyncLayers();
    },
    updateImageSlot: (key, patch) => {
      const slot = imageSlotsRef.current.find((s) => s.key === key);
      if (!slot) return;
      if (patch.href !== undefined) {
        slot.href = patch.href;
        slot.hasImage = Boolean(patch.href);
        slot.imageEl.setAttribute("href", patch.href);
        if (slot.placeholderEl instanceof SVGElement) {
          slot.placeholderEl.style.display = patch.href ? "none" : "";
        }
      }
      if (patch.offsetX !== undefined) slot.offsetX = patch.offsetX;
      if (patch.offsetY !== undefined) slot.offsetY = patch.offsetY;
      if (patch.scale !== undefined) slot.scale = patch.scale;
      if (patch.flipX !== undefined) slot.flipX = patch.flipX;

      const w = slot.baseW * slot.scale;
      const h = slot.baseH * slot.scale;
      const x = slot.baseX - (w - slot.baseW) / 2 + slot.offsetX;
      const y = slot.baseY - (h - slot.baseH) / 2 + slot.offsetY;
      slot.imageEl.setAttribute("x", String(Math.round(x)));
      slot.imageEl.setAttribute("y", String(Math.round(y)));
      slot.imageEl.setAttribute("width", String(Math.round(w)));
      slot.imageEl.setAttribute("height", String(Math.round(h)));
      if (slot.flipX) {
        const cx = x + w / 2;
        slot.imageEl.setAttribute("transform", `translate(${2 * cx}, 0) scale(-1, 1)`);
      } else {
        slot.imageEl.removeAttribute("transform");
      }
      onSyncLayers();
    },
    setHeadlineFont: (fontFamily, customFontDataUrl, customFontName) => {
      if (customFontDataUrl && customFontName && typeof document !== "undefined") {
        const styleId = "chitrolab-user-custom-font";
        let st = document.getElementById(styleId) as HTMLStyleElement | null;
        if (!st) {
          st = document.createElement("style");
          st.id = styleId;
          document.head.appendChild(st);
        }
        const css = `@font-face{font-family:"${customFontName}";src:url("${customFontDataUrl}");font-weight:100 900;font-display:swap;}`;
        st.textContent = css;
        customFontsCssRef.current = css;
      }
      const fam = customFontName || fontFamily;
      textGroupsRef.current
        .filter((g) => g.isHeadline)
        .forEach((grp) => {
          grp.fontFamily = fam;
          grp.elements.forEach((el) => {
            el.setAttribute("font-family", `'${fam}', sans-serif`);
          });
        });
      if (svgElRef.current) {
        fitAllSvgTexts(svgElRef.current);
        if (typeof document !== "undefined" && "fonts" in document) {
          document.fonts.load(`700 60px "${fam}"`, "বাংলা").then(() => {
            if (svgElRef.current) fitAllSvgTexts(svgElRef.current);
          });
        }
      }
      onSyncLayers();
    },
    setBackgroundFill: (color) => {
      const svg = svgElRef.current;
      if (!svg) return;
      const firstRect = svg.querySelector(":scope > rect");
      if (firstRect) {
        firstRect.setAttribute("fill", color);
      }
    },
    getBackgroundFill: () => {
      const svg = svgElRef.current;
      const firstRect = svg?.querySelector(":scope > rect");
      const f = firstRect?.getAttribute("fill") || "#ffffff";
      return f.startsWith("#") ? f : "#0f172a";
    },
    exportDataUrl: async (mimeType, quality, pixelRatio) => {
      const svg = svgElRef.current;
      if (!svg) throw new Error("SVG not ready");
      if (typeof document !== "undefined" && "fonts" in document) {
        await document.fonts.ready;
      }
      const clone = svg.cloneNode(true) as SVGSVGElement;
      clone.setAttribute("xmlns", "http://www.w3.org/2000/svg");

      // Collect used font families and embed self-hosted WOFF2 as base64 @font-face
      const usedFamilies = new Set<string>();
      if (doc.svgPoster?.headlineFont) usedFamilies.add(doc.svgPoster.headlineFont);
      clone.querySelectorAll("text").forEach((t) => {
        const ff = t.getAttribute("font-family");
        if (ff) {
          ff.split(",").forEach((part) => {
            const clean = part.replace(/['"]/g, "").trim();
            if (clean && clean !== "sans-serif" && clean !== "serif") usedFamilies.add(clean);
          });
        }
      });

      let fontCss = customFontsCssRef.current || "";
      for (const fam of usedFamilies) {
        const entries = FONT_FILE_MAP[fam];
        if (!entries) continue;
        for (const entry of entries) {
          try {
            const resp = await fetch(entry.file);
            if (!resp.ok) continue;
            const b64 = await blobToDataUrl(await resp.blob());
            fontCss += `@font-face{font-family:"${fam}";src:url("${b64}") format("woff2");font-weight:${entry.weight};font-style:normal;}`;
          } catch {
            // ignore missing font
          }
        }
      }

      const st = document.createElementNS("http://www.w3.org/2000/svg", "style");
      st.textContent = fontCss;
      clone.prepend(st);

      const serialized = new XMLSerializer().serializeToString(clone);
      const svgBlob = new Blob([serialized], { type: "image/svg+xml;charset=utf-8" });
      const svgUrl = await blobToDataUrl(svgBlob);

      const img = new window.Image();
      img.src = svgUrl;
      await img.decode();
      await new Promise((r) => setTimeout(r, 150));

      const w = Math.round(doc.canvas.width * pixelRatio);
      const h = Math.round(doc.canvas.height * pixelRatio);
      const canvas = document.createElement("canvas");
      canvas.width = w;
      canvas.height = h;
      const ctx = canvas.getContext("2d");
      if (!ctx) throw new Error("Canvas context failed");
      ctx.fillStyle = "#ffffff";
      ctx.fillRect(0, 0, w, h);
      ctx.drawImage(img, 0, 0, w, h);
      return canvas.toDataURL(mimeType, quality);
    },
  }));

  function handleSvgClick(ev: React.MouseEvent<SVGSVGElement>) {
    const target = ev.target as Element | null;
    if (!target) return;

    const textEl = target.closest("text") as SVGTextElement | null;
    if (textEl) {
      const matched = textGroupsRef.current.find((g) => g.elements.includes(textEl));
      if (matched) {
        setSelectedHighlight(matched.key);
        onSelectionChange({ kind: "text", key: matched.key });
        return;
      }
    }

    const parentS = target.closest(".s");
    const imgEl =
      (parentS?.querySelector("image") as SVGImageElement | null) ||
      (target.closest("image") as SVGImageElement | null) ||
      (target.id.endsWith("ph") && doc.svgPoster
        ? (svgElRef.current?.querySelector(`#${doc.svgPoster.idPrefix}p`) as SVGImageElement | null)
        : null) ||
      (target.previousElementSibling?.tagName.toLowerCase() === "image"
        ? (target.previousElementSibling as SVGImageElement)
        : null);

    if (imgEl) {
      const matchedSlot = imageSlotsRef.current.find((s) => s.imageEl === imgEl);
      if (matchedSlot) {
        setSelectedHighlight(matchedSlot.key);
        onSelectionChange({ kind: "image", key: matchedSlot.key });
        return;
      }
    }

    setSelectedHighlight(null);
    onSelectionChange({ kind: null, key: null });
  }

  if (!doc.svgPoster) return null;

  return (
    <div className="w-full flex flex-col items-center justify-center bg-[#f3f1ec] border border-[#e7e5e0] rounded-2xl p-2 sm:p-4 overflow-hidden">
      <div
        className={`w-full ${
          doc.canvas.width > doc.canvas.height ? "max-w-[580px]" : "max-w-[440px]"
        } shadow-md rounded-lg overflow-hidden bg-white`}
      >
        <svg
          ref={svgElRef}
          viewBox={doc.svgPoster.viewBox}
          className="w-full h-auto block cursor-pointer select-none"
          onClick={handleSvgClick}
          dangerouslySetInnerHTML={{ __html: doc.svgPoster.markup }}
        />
      </div>
      {selectedHighlight && (
        <p className="mt-2 text-[11px] font-semibold text-[#0d5c54]">
          {locale === "bn"
            ? "নির্বাচিত অংশটি ডান পাশের প্যানেলে এডিট করুন"
            : "Edit the selected layer in the panel"}
        </p>
      )}
    </div>
  );
}
