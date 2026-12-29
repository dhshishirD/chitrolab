"use client";

import dynamic from "next/dynamic";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import type Konva from "konva";
import {
  AlignCenter,
  AlignLeft,
  AlignRight,
  ArrowDown,
  ArrowUp,
  Briefcase,
  Copy,
  Download,
  FilePlus2,
  FileSpreadsheet,
  FlipHorizontal2,
  FolderOpen,
  ImagePlus,
  Lock,
  Printer,
  Redo2,
  RotateCcw,
  Scissors,
  Share2,
  SlidersHorizontal,
  Smile,
  Square,
  Trash2,
  Type,
  Undo2,
  Unlock,
} from "lucide-react";
import {
  STUDIO_ICONS,
  STUDIO_ICON_CATEGORIES,
  type StudioIconCategory,
  type StudioIconItem,
} from "@/config/icons";
import { SITE_CONFIG } from "@/config/site";
import { toBanglaDigits, type Locale } from "@/i18n/types";
import { ensureCanvasFontsStylesheet, ensureFontsLoaded } from "@/lib/editor/fonts-loader";
import { exportBulkIdSheetPdf, exportPrintReadyPdf, parseBulkIdCsv } from "@/lib/editor/print-pdf";
import type {
  CanvasLayer,
  ImageSlotLayer,
  LocalProjectDraft,
  TemplateDocument,
  TextLayer,
} from "@/lib/editor/types";
import { loadBrandKit, saveBrandKit, type BrandKit } from "@/lib/storage/brand-kit";
import { deleteDraft, listDrafts, saveDraft } from "@/lib/storage/drafts";
import { recordToolUsage } from "@/lib/storage/recent";
import { TemplateThumbnail } from "./TemplateThumbnail";
import { VisualFontPicker } from "./VisualFontPicker";
import { BrandKitPanel } from "./BrandKitPanel";
import { MobileStudioDock } from "./MobileStudioDock";
import {
  SvgPosterStageView,
  type SvgImageSlotItem,
  type SvgPosterHandle,
  type SvgTextGroupItem,
} from "./SvgPosterStageView";

const CanvasStageView = dynamic(
  () => import("./CanvasStageView").then((m) => m.CanvasStageView),
  {
    ssr: false,
    loading: () => (
      <div className="w-full h-[420px] bg-[#f3f1ec] rounded-2xl animate-pulse flex items-center justify-center text-sm text-[#71717a]">
        ক্যানভাস লোড হচ্ছে...
      </div>
    ),
  }
);

const STICKER_SET = ["😂", "🔥", "😭", "😎", "💯", "❤️", "👀", "⚡", "🎉", "👏", "🤔", "🇧🇩"];

const SIZE_PRESETS = [
  { id: "sq", label: "1080×1080 (Square)", w: 1080, h: 1080 },
  { id: "port", label: "1080×1350 (FB/IG Portrait)", w: 1080, h: 1350 },
  { id: "story", label: "1080×1920 (Story / Reel)", w: 1080, h: 1920 },
  { id: "wide", label: "1200×675 (News/YT)", w: 1200, h: 675 },
  { id: "bcard", label: "1050×600 (Business Card)", w: 1050, h: 600 },
  { id: "a4p", label: "1240×1754 (A4 Print)", w: 1240, h: 1754 },
  { id: "a3p", label: "1754×2480 (A3 Print)", w: 1754, h: 2480 },
  { id: "p12x18", label: "1800×2700 (12×18\" Poster)", w: 1800, h: 2700 },
];

interface StudioWorkspaceProps {
  toolId: string;
  toolSlug: string;
  locale: Locale;
  templates: TemplateDocument[];
  subcategories: Array<{ id: string; label: { bn: string; en: string } }>;
}

function cloneDoc(doc: TemplateDocument): TemplateDocument {
  return JSON.parse(JSON.stringify(doc)) as TemplateDocument;
}

export function StudioWorkspace({
  toolId,
  toolSlug,
  locale,
  templates,
  subcategories,
}: StudioWorkspaceProps) {
  const isBn = locale === "bn";
  const stageRef = useRef<Konva.Stage | null>(null);
  const svgPosterRef = useRef<SvgPosterHandle | null>(null);
  const uploadInputRef = useRef<HTMLInputElement>(null);
  const customFontInputRef = useRef<HTMLInputElement>(null);
  const pendingSlotIdRef = useRef<string | null>(null);

  const [activeSubcat, setActiveSubcat] = useState<string>("all");
  const [doc, setDoc] = useState<TemplateDocument>(() => cloneDoc(templates[0]));
  const [history, setHistory] = useState<TemplateDocument[]>([]);
  const [redoStack, setRedoStack] = useState<TemplateDocument[]>([]);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [svgSel, setSvgSel] = useState<{ kind: "text" | "image" | null; key: string | null }>({
    kind: null,
    key: null,
  });
  const [svgTextGroups, setSvgTextGroups] = useState<SvgTextGroupItem[]>([]);
  const [svgImageSlots, setSvgImageSlots] = useState<SvgImageSlotItem[]>([]);
  const [svgHeadlineFont, setSvgHeadlineFont] = useState<string>(
    templates[0]?.svgPoster?.headlineFont ?? ""
  );
  const [svgBgColor, setSvgBgColor] = useState<string>("#0b1d13");
  const [svgCustomFontName, setSvgCustomFontName] = useState<string>("");
  const isSvgPoster = Boolean(doc.svgPoster);

  const syncSvgLayers = useCallback(() => {
    const api = svgPosterRef.current;
    if (!api) return;
    setSvgTextGroups(api.getTextGroups());
    setSvgImageSlots(api.getImageSlots());
    setSvgBgColor(api.getBackgroundFill());
  }, []);

  useEffect(() => {
    setSvgSel({ kind: null, key: null });
    setSvgHeadlineFont(doc.svgPoster?.headlineFont ?? "");
    setSvgCustomFontName("");
  }, [doc.id, doc.svgPoster?.headlineFont]);

  async function handleRemoveSvgSlotBg(slot: SvgImageSlotItem) {
    if (!slot.href || removingBg || !svgPosterRef.current) return;
    setRemovingBg(true);
    setBgStatus(isBn ? "ব্যাকগ্রাউন্ড সরানো হচ্ছে..." : "Removing background...");
    try {
      const resp = await fetch(slot.href);
      const blob = await resp.blob();
      const { removeBackground } = await import("@imgly/background-removal");
      const outBlob = await removeBackground(blob);
      const dataUrl = await new Promise<string>((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => resolve(String(reader.result));
        reader.onerror = () => reject(new Error("Read failed"));
        reader.readAsDataURL(outBlob);
      });
      svgPosterRef.current.updateImageSlot(slot.key, { href: dataUrl });
      syncSvgLayers();
      setBgStatus(isBn ? "ব্যাকগ্রাউন্ড সরানো সম্পন্ন" : "Background removed");
      setTimeout(() => setBgStatus(""), 2500);
    } catch {
      setBgStatus(isBn ? "আবার চেষ্টা করুন" : "Could not process image");
    } finally {
      setRemovingBg(false);
    }
  }

  function handleCustomFontFile(file: File | undefined) {
    if (!file || !svgPosterRef.current) return;
    const rawName = file.name.replace(/\.(ttf|otf|woff2|woff)$/i, "").replace(/[^a-zA-Z0-9_-]/g, "_");
    const fontName = `Custom_${rawName || "Bangla"}`;
    const reader = new FileReader();
    reader.onload = () => {
      const dataUrl = typeof reader.result === "string" ? reader.result : "";
      if (!dataUrl || !svgPosterRef.current) return;
      svgPosterRef.current.setHeadlineFont(fontName, dataUrl, fontName);
      setSvgHeadlineFont(fontName);
      setSvgCustomFontName(file.name);
      syncSvgLayers();
    };
    reader.readAsDataURL(file);
    if (customFontInputRef.current) customFontInputRef.current.value = "";
  }
  const [satireBadge, setSatireBadge] = useState<boolean>(
    templates[0]?.safety.defaultSatireBadge ?? false
  );
  const [showStickers, setShowStickers] = useState(false);
  const [pickerTab, setPickerTab] = useState<"icons" | "emoji">("icons");
  const [iconCat, setIconCat] = useState<StudioIconCategory>("contact");
  const [showDrafts, setShowDrafts] = useState(false);
  const [showBrandKit, setShowBrandKit] = useState(false);
  const [showQuickFill, setShowQuickFill] = useState(false);
  const [brandKit, setBrandKit] = useState<BrandKit>(() => loadBrandKit());
  const [drafts, setDrafts] = useState<LocalProjectDraft[]>([]);
  const [draftId, setDraftId] = useState<string>(() => `draft-${toolId}-${Date.now()}`);
  const [saveNotice, setSaveNotice] = useState<string>("");
  const [exporting, setExporting] = useState(false);
  const [removingBg, setRemovingBg] = useState(false);
  const [bgStatus, setBgStatus] = useState<string>("");
  const [showShareBar, setShowShareBar] = useState(false);
  const [showBulkCsv, setShowBulkCsv] = useState(false);
  const [bulkCsvText, setBulkCsvText] = useState(
    "Name, Role, ID, Blood\nতানভীর আহমেদ, বিজ্ঞান বিভাগ, DMC-2026-01, B+\nনুসরাত জাহান, মানবিক বিভাগ, DMC-2026-02, O+\nরাশেদুল ইসলাম, বাণিজ্য বিভাগ, DMC-2026-03, A+"
  );
  const [bulkExporting, setBulkExporting] = useState(false);

  async function handleRemoveSlotBg(layer: ImageSlotLayer) {
    if (!layer.src || removingBg) return;
    setRemovingBg(true);
    setBgStatus(isBn ? "ব্যাকগ্রাউন্ড সরানো হচ্ছে..." : "Removing background...");
    try {
      const resp = await fetch(layer.src);
      const blob = await resp.blob();
      const { removeBackground } = await import("@imgly/background-removal");
      const outBlob = await removeBackground(blob);
      const dataUrl = await new Promise<string>((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => resolve(String(reader.result));
        reader.onerror = () => reject(new Error("Read failed"));
        reader.readAsDataURL(outBlob);
      });
      updateLayer(layer.id, { src: dataUrl, transparentBg: true });
      setBgStatus(isBn ? "ব্যাকগ্রাউন্ড সরানো সম্পন্ন" : "Background removed");
      setTimeout(() => setBgStatus(""), 2500);
    } catch {
      setBgStatus(isBn ? "আবার চেষ্টা করুন" : "Could not process image");
    } finally {
      setRemovingBg(false);
    }
  }

  // Load canvas fonts stylesheet, existing IndexedDB drafts, and optional #tpl=hash
  useEffect(() => {
    ensureCanvasFontsStylesheet();
    listDrafts(toolId).then(setDrafts);
    setBrandKit(loadBrandKit());

    if (typeof window !== "undefined" && window.location.hash.startsWith("#tpl=")) {
      const targetId = decodeURIComponent(window.location.hash.slice(5));
      const matched = templates.find((t) => t.id === targetId);
      if (matched) {
        setDoc(cloneDoc(matched));
        setSatireBadge(matched.safety.defaultSatireBadge);
      }
    }
  }, [toolId, templates]);

  const filteredTemplates = useMemo(() => {
    if (activeSubcat === "all") return templates;
    return templates.filter((t) => t.subcategory === activeSubcat);
  }, [templates, activeSubcat]);

  const selectedLayer = useMemo(
    () => doc.layers.find((l) => l.id === selectedId) ?? null,
    [doc.layers, selectedId]
  );

  // Push history helper
  const commitDoc = useCallback((nextDoc: TemplateDocument) => {
    setHistory((prev) => [...prev.slice(-24), doc]);
    setRedoStack([]);
    setDoc(nextDoc);
  }, [doc]);

  // Debounced IndexedDB auto-save
  useEffect(() => {
    const timer = setTimeout(async () => {
      const stage = stageRef.current;
      let thumb = "";
      try {
        if (stage) {
          thumb = stage.toDataURL({ pixelRatio: 0.25, mimeType: "image/jpeg", quality: 0.65 });
        }
      } catch {
        // Ignore cross-origin or unmounted stage
      }

      const firstText = doc.layers.find((l): l is TextLayer => l.type === "text")?.text;
      await saveDraft({
        id: draftId,
        toolId,
        templateId: doc.id,
        title: (firstText || doc.name[locale]).slice(0, 42),
        updatedAt: Date.now(),
        thumbnailDataUrl: thumb,
        document: doc,
        syncStatus: "local",
      });
      setSaveNotice(isBn ? "অটো-সেভ হয়েছে" : "Auto-saved");
      listDrafts(toolId).then(setDrafts);
    }, 1200);

    return () => clearTimeout(timer);
  }, [doc, draftId, toolId, locale, isBn]);

  function selectTemplate(tpl: TemplateDocument) {
    setSelectedId(null);
    setHistory([]);
    setRedoStack([]);
    setDoc(cloneDoc(tpl));
    setSatireBadge(tpl.safety.defaultSatireBadge);
    setDraftId(`draft-${toolId}-${Date.now()}`);
  }

  function resetTemplate() {
    const original = templates.find((t) => t.id === doc.id) ?? templates[0];
    if (!original) return;
    setSelectedId(null);
    commitDoc(cloneDoc(original));
  }

  function applyColorTheme(themeId: string) {
    const theme = doc.colorThemes?.find((t) => t.id === themeId);
    if (!theme) return;
    const next = cloneDoc(doc);
    next.activeThemeId = themeId;
    if (next.canvas.backgroundToken && theme.tokens[next.canvas.backgroundToken]) {
      next.canvas.background = theme.tokens[next.canvas.backgroundToken];
    }
    if (next.canvas.gradient && next.canvas.gradientTokens) {
      const f = theme.tokens[next.canvas.gradientTokens.from];
      const t = theme.tokens[next.canvas.gradientTokens.to];
      if (f) next.canvas.gradient.from = f;
      if (t) next.canvas.gradient.to = t;
    }
    next.layers = next.layers.map((layer) => {
      const updated = { ...layer };
      if (updated.colorToken && theme.tokens[updated.colorToken]) {
        if ("fill" in updated) updated.fill = theme.tokens[updated.colorToken];
      }
      if (updated.strokeToken && theme.tokens[updated.strokeToken]) {
        if ("stroke" in updated) updated.stroke = theme.tokens[updated.strokeToken];
      }
      if (
        (updated.type === "rect" || updated.type === "path" || updated.type === "text") &&
        updated.gradient &&
        updated.gradientTokens
      ) {
        const f = theme.tokens[updated.gradientTokens.from];
        const t = theme.tokens[updated.gradientTokens.to];
        if (f || t) {
          updated.gradient = {
            ...updated.gradient,
            from: f || updated.gradient.from,
            to: t || updated.gradient.to,
          };
        }
      }
      if (updated.type === "text" && updated.backgroundToken && theme.tokens[updated.backgroundToken]) {
        updated.backgroundColor = theme.tokens[updated.backgroundToken];
      }
      if (updated.type === "image-slot" && updated.bottomFade && updated.colorToken && theme.tokens[updated.colorToken]) {
        updated.bottomFadeColor = theme.tokens[updated.colorToken];
      }
      return updated;
    });
    commitDoc(next);
  }

  function handleUndo() {
    if (history.length === 0) return;
    const prev = history[history.length - 1];
    setHistory((h) => h.slice(0, -1));
    setRedoStack((r) => [...r, doc]);
    setDoc(prev);
    setSelectedId(null);
  }

  function handleRedo() {
    if (redoStack.length === 0) return;
    const next = redoStack[redoStack.length - 1];
    setRedoStack((r) => r.slice(0, -1));
    setHistory((h) => [...h, doc]);
    setDoc(next);
    setSelectedId(null);
  }

  function updateLayer(id: string, patch: Partial<CanvasLayer>) {
    const next = cloneDoc(doc);
    const idx = next.layers.findIndex((l) => l.id === id);
    if (idx === -1) return;
    next.layers[idx] = { ...next.layers[idx], ...patch } as CanvasLayer;
    commitDoc(next);
  }

  function addTextLayer() {
    const id = `txt-${Date.now()}`;
    const newLayer: TextLayer = {
      id,
      type: "text",
      x: Math.round(doc.canvas.width * 0.1),
      y: Math.round(doc.canvas.height * 0.42),
      width: Math.round(doc.canvas.width * 0.8),
      text: isBn ? "এখানে বাংলা টেক্সট লিখুন" : "Edit your text here",
      fontFamily: "Hind Siliguri",
      fontSize: 54,
      fontWeight: 700,
      fill: "#ffffff",
      stroke: "#000000",
      strokeWidth: 4,
      align: "center",
      lineHeight: 1.25,
    };
    const next = cloneDoc(doc);
    next.layers.push(newLayer);
    commitDoc(next);
    setSelectedId(id);
  }

  function addShapeLayer() {
    const id = `rect-${Date.now()}`;
    const next = cloneDoc(doc);
    next.layers.push({
      id,
      type: "rect",
      x: Math.round(doc.canvas.width * 0.25),
      y: Math.round(doc.canvas.height * 0.35),
      width: 360,
      height: 140,
      fill: "#0f766e",
      cornerRadius: 18,
    });
    commitDoc(next);
    setSelectedId(id);
  }

  function addSticker(emoji: string) {
    const id = `stk-${Date.now()}`;
    const next = cloneDoc(doc);
    next.layers.push({
      id,
      type: "sticker",
      x: Math.round(doc.canvas.width * 0.42),
      y: Math.round(doc.canvas.height * 0.4),
      text: emoji,
      fontSize: 120,
    });
    commitDoc(next);
    setSelectedId(id);
    setShowStickers(false);
  }

  function addIconLayer(item: StudioIconItem) {
    const id = `ico-${Date.now()}`;
    const next = cloneDoc(doc);
    next.layers.push({
      id,
      type: "icon",
      src: item.src,
      label: item.label[locale],
      x: Math.round(doc.canvas.width * 0.45),
      y: Math.round(doc.canvas.height * 0.45),
      width: 96,
      height: 96,
      tint: "#0f766e",
    });
    commitDoc(next);
    setSelectedId(id);
    setShowStickers(false);
  }

  function requestPhotoUpload(targetSlotId: string | null) {
    pendingSlotIdRef.current = targetSlotId;
    uploadInputRef.current?.click();
  }

  function handlePhotoFile(file: File | undefined) {
    if (!file || !file.type.startsWith("image/")) return;
    const reader = new FileReader();
    reader.onload = () => {
      const dataUrl = typeof reader.result === "string" ? reader.result : "";
      if (!dataUrl) return;

      const targetId = pendingSlotIdRef.current;

      if (isSvgPoster && svgPosterRef.current) {
        const slotKey =
          targetId ||
          (svgSel.kind === "image" ? svgSel.key : null) ||
          svgImageSlots[0]?.key ||
          null;
        if (slotKey) {
          svgPosterRef.current.updateImageSlot(slotKey, { href: dataUrl });
          setSvgSel({ kind: "image", key: slotKey });
          syncSvgLayers();
        }
        return;
      }

      const next = cloneDoc(doc);

      if (targetId) {
        const slot = next.layers.find((l) => l.id === targetId && l.type === "image-slot") as
          | ImageSlotLayer
          | undefined;
        if (slot) {
          slot.src = dataUrl;
          commitDoc(next);
          setSelectedId(slot.id);
          return;
        }
      }

      // If no specific slot targeted, check if template has an empty image-slot first
      const emptySlot = next.layers.find(
        (l): l is ImageSlotLayer => l.type === "image-slot" && !l.src
      );
      if (emptySlot) {
        emptySlot.src = dataUrl;
        commitDoc(next);
        setSelectedId(emptySlot.id);
        return;
      }

      // Otherwise add a new free image-slot layer
      const id = `img-${Date.now()}`;
      next.layers.push({
        id,
        type: "image-slot",
        x: Math.round(doc.canvas.width * 0.15),
        y: Math.round(doc.canvas.height * 0.2),
        width: Math.round(doc.canvas.width * 0.7),
        height: Math.round(doc.canvas.height * 0.5),
        fit: "cover",
        cornerRadius: 12,
        placeholderLabel: { bn: "ছবি", en: "Photo" },
        src: dataUrl,
      });
      commitDoc(next);
      setSelectedId(id);
    };
    reader.readAsDataURL(file);
    if (uploadInputRef.current) uploadInputRef.current.value = "";
  }

  function moveLayer(id: string, dir: 1 | -1) {
    const idx = doc.layers.findIndex((l) => l.id === id);
    if (idx === -1) return;
    const targetIdx = idx + dir;
    if (targetIdx < 0 || targetIdx >= doc.layers.length) return;
    const next = cloneDoc(doc);
    const [item] = next.layers.splice(idx, 1);
    next.layers.splice(targetIdx, 0, item);
    commitDoc(next);
  }

  function duplicateLayer(id: string) {
    const found = doc.layers.find((l) => l.id === id);
    if (!found) return;
    const copy = JSON.parse(JSON.stringify(found)) as CanvasLayer;
    copy.id = `${found.type}-${Date.now()}`;
    copy.x += 24;
    copy.y += 24;
    const next = cloneDoc(doc);
    next.layers.push(copy);
    commitDoc(next);
    setSelectedId(copy.id);
  }

  function deleteLayer(id: string) {
    const next = cloneDoc(doc);
    next.layers = next.layers.filter((l) => l.id !== id);
    commitDoc(next);
    setSelectedId(null);
  }

  const shortcutRef = useRef({
    handleUndo,
    handleRedo,
    duplicateLayer,
    deleteLayer,
    updateLayer,
    selectedLayer,
    isSvgPoster,
  });

  useEffect(() => {
    shortcutRef.current = {
      handleUndo,
      handleRedo,
      duplicateLayer,
      deleteLayer,
      updateLayer,
      selectedLayer,
      isSvgPoster,
    };
  });

  useEffect(() => {
    function onKeyDown(e: KeyboardEvent) {
      const target = e.target as HTMLElement | null;
      if (
        target &&
        (target.tagName === "INPUT" ||
          target.tagName === "TEXTAREA" ||
          target.tagName === "SELECT" ||
          target.isContentEditable)
      ) {
        return;
      }
      const s = shortcutRef.current;
      const mod = e.ctrlKey || e.metaKey;

      if (mod && e.key.toLowerCase() === "z") {
        e.preventDefault();
        if (e.shiftKey) s.handleRedo();
        else s.handleUndo();
        return;
      }
      if (mod && e.key.toLowerCase() === "y") {
        e.preventDefault();
        s.handleRedo();
        return;
      }
      if (s.isSvgPoster || !s.selectedLayer) return;

      if (mod && e.key.toLowerCase() === "d") {
        e.preventDefault();
        s.duplicateLayer(s.selectedLayer.id);
        return;
      }
      if ((e.key === "Delete" || e.key === "Backspace") && !s.selectedLayer.locked) {
        e.preventDefault();
        s.deleteLayer(s.selectedLayer.id);
        return;
      }
      if (!s.selectedLayer.locked && ["ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight"].includes(e.key)) {
        e.preventDefault();
        const step = e.shiftKey ? 10 : 1;
        const dx = e.key === "ArrowLeft" ? -step : e.key === "ArrowRight" ? step : 0;
        const dy = e.key === "ArrowUp" ? -step : e.key === "ArrowDown" ? step : 0;
        s.updateLayer(s.selectedLayer.id, {
          x: s.selectedLayer.x + dx,
          y: s.selectedLayer.y + dy,
        });
      }
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  async function exportCanvas(format: "png" | "jpeg", requestedScale: 1 | 2 | 3) {
    if (isSvgPoster) {
      const api = svgPosterRef.current;
      if (!api) return;
      setExporting(true);
      try {
        const mime = format === "jpeg" ? "image/jpeg" : "image/png";
        const quality = format === "jpeg" ? 0.93 : 1;
        const dataUrl = await api.exportDataUrl(mime, quality, requestedScale);
        const a = document.createElement("a");
        a.href = dataUrl;
        a.download = `chitrolab-${doc.id}-${requestedScale}x.${format === "jpeg" ? "jpg" : "png"}`;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        recordToolUsage(toolId, toolSlug);
        setShowShareBar(true);
      } finally {
        setExporting(false);
      }
      return;
    }

    const stage = stageRef.current;
    if (!stage) return;

    setExporting(true);
    setSelectedId(null);

    try {
      // Wait for all Bangla OFL fonts used in layers to finish loading
      const usedFonts = doc.layers
        .filter((l): l is TextLayer => l.type === "text")
        .map((l) => l.fontFamily);
      await ensureFontsLoaded(usedFonts);

      if (typeof document !== "undefined" && "fonts" in document) {
        await document.fonts.ready;
      }

      // Give React/Konva 1 frame to hide Transformer handles
      await new Promise((r) => requestAnimationFrame(() => r(null)));

      // Mobile memory safety clamp (max 16M pixels / 4096px)
      const deviceMem = (navigator as Navigator & { deviceMemory?: number }).deviceMemory ?? 4;
      const maxDim = deviceMem <= 2 ? 2160 : 3840;
      const maxScaleByDim = Math.min(
        maxDim / doc.canvas.width,
        maxDim / doc.canvas.height
      );
      const safeScale = Math.max(1, Math.min(requestedScale, maxScaleByDim));

      // Stage is currently scaled down for display; compensate so output = doc.canvas * safeScale
      const displayScale = stage.scaleX() || 1;
      const pixelRatio = safeScale / displayScale;

      const dataUrl = stage.toDataURL({
        pixelRatio,
        mimeType: format === "jpeg" ? "image/jpeg" : "image/png",
        quality: format === "jpeg" ? 0.93 : 1,
      });

      const a = document.createElement("a");
      a.href = dataUrl;
      a.download = `chitrolab-${doc.id}-${requestedScale}x.${format === "jpeg" ? "jpg" : "png"}`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);

      recordToolUsage(toolId, toolSlug);
      setShowShareBar(true);
    } finally {
      setExporting(false);
    }
  }

  async function handleExportPrintPdf() {
    if (isSvgPoster) {
      const api = svgPosterRef.current;
      if (!api) return;
      setExporting(true);
      try {
        const dataUrl = await api.exportDataUrl("image/png", 1, 2);
        await exportPrintReadyPdf(
          dataUrl,
          doc.canvas.width,
          doc.canvas.height,
          `chitrolab-${doc.id}-print-bleed.pdf`
        );
        recordToolUsage(toolId, toolSlug);
        setShowShareBar(true);
      } finally {
        setExporting(false);
      }
      return;
    }

    const stage = stageRef.current;
    if (!stage) return;
    setExporting(true);
    setSelectedId(null);
    try {
      const usedFonts = doc.layers
        .filter((l): l is TextLayer => l.type === "text")
        .map((l) => l.fontFamily);
      await ensureFontsLoaded(usedFonts);
      if (typeof document !== "undefined" && "fonts" in document) {
        await document.fonts.ready;
      }
      await new Promise((r) => requestAnimationFrame(() => r(null)));
      const displayScale = stage.scaleX() || 1;
      const safeScale = Math.min(3, Math.max(2, 2400 / Math.max(doc.canvas.width, doc.canvas.height)));
      const dataUrl = stage.toDataURL({
        pixelRatio: safeScale / displayScale,
        mimeType: "image/png",
        quality: 1,
      });
      await exportPrintReadyPdf(
        dataUrl,
        doc.canvas.width,
        doc.canvas.height,
        `chitrolab-${doc.id}-print-bleed.pdf`
      );
      recordToolUsage(toolId, toolSlug);
      setShowShareBar(true);
    } finally {
      setExporting(false);
    }
  }

  return (
    <div className="space-y-5">
      {/* Template Category Filter & Strip */}
      <div className="studio-card rounded-2xl p-4 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap gap-1.5">
            <button
              type="button"
              onClick={() => setActiveSubcat("all")}
              className={`px-3 py-1 rounded-full text-xs font-medium cursor-pointer ${
                activeSubcat === "all"
                  ? "bg-[#18181b] text-white"
                  : "bg-[#faf9f6] text-[#52525b] border border-[#e7e5e0]"
              }`}
            >
              {isBn ? "সব টেমপ্লেট" : "All Templates"} ({templates.length})
            </button>
            {subcategories.map((sub) => (
              <button
                key={sub.id}
                type="button"
                onClick={() => setActiveSubcat(sub.id)}
                className={`px-3 py-1 rounded-full text-xs font-medium cursor-pointer ${
                  activeSubcat === sub.id
                    ? "bg-[#18181b] text-white"
                    : "bg-[#faf9f6] text-[#52525b] border border-[#e7e5e0]"
                }`}
              >
                {sub.label[locale]}
              </button>
            ))}
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {saveNotice && (
              <span className="text-[11px] text-[#065f46] bg-[#eef7f5] px-2 py-0.5 rounded">
                {saveNotice}
              </span>
            )}
            <button
              type="button"
              id="btn-start-scratch"
              onClick={() => {
                const blank: TemplateDocument = {
                  id: `blank-${Date.now()}`,
                  version: 1,
                  category: doc.category,
                  subcategory: "custom",
                  tags: [],
                  name: { bn: "নতুন খালি ক্যানভাস", en: "Blank Canvas" },
                  canvas: {
                    width: doc.canvas.width,
                    height: doc.canvas.height,
                    background: "#ffffff",
                  },
                  safety: doc.safety,
                  layers: [],
                };
                commitDoc(blank);
                setSelectedId(null);
              }}
              className="btn-secondary px-3 py-1.5 rounded-lg text-xs inline-flex items-center gap-1.5 cursor-pointer"
            >
              <FilePlus2 className="w-3.5 h-3.5 text-[#0d5c54]" />
              <span>{isBn ? "শূন্য থেকে শুরু" : "Start from Scratch"}</span>
            </button>
            <button
              type="button"
              id="btn-toggle-quick-fill"
              onClick={() => setShowQuickFill((v) => !v)}
              className={`px-3 py-1.5 rounded-lg text-xs inline-flex items-center gap-1.5 cursor-pointer border ${
                showQuickFill
                  ? "bg-[#0d5c54] text-white border-[#0d5c54]"
                  : "btn-secondary"
              }`}
            >
              <SlidersHorizontal className="w-3.5 h-3.5" />
              <span>{isBn ? "দ্রুত কার্ড" : "Quick Fill"}</span>
            </button>
            {(toolId === "id-card-maker" || toolId === "corporate-branding") && (
              <button
                type="button"
                id="btn-toggle-bulk-csv"
                onClick={() => setShowBulkCsv((v) => !v)}
                className={`px-3 py-1.5 rounded-lg text-xs inline-flex items-center gap-1.5 cursor-pointer border ${
                  showBulkCsv
                    ? "bg-[#0d5c54] text-white border-[#0d5c54]"
                    : "btn-secondary"
                }`}
              >
                <FileSpreadsheet className="w-3.5 h-3.5" />
                <span>{isBn ? "বাল্ক CSV → A4 শিট" : "Bulk CSV → A4 Sheet"}</span>
              </button>
            )}
            <button
              type="button"
              id="btn-toggle-brand-kit"
              onClick={() => setShowBrandKit((v) => !v)}
              className="btn-secondary px-3 py-1.5 rounded-lg text-xs inline-flex items-center gap-1.5 cursor-pointer"
            >
              <Briefcase className="w-3.5 h-3.5 text-[#0d5c54]" />
              <span>{isBn ? "ব্র্যান্ড কিট" : "Brand Kit"}</span>
            </button>
            <button
              type="button"
              onClick={() => setShowDrafts((v) => !v)}
              className="btn-secondary px-3 py-1.5 rounded-lg text-xs inline-flex items-center gap-1.5 cursor-pointer"
            >
              <FolderOpen className="w-3.5 h-3.5 text-[#0d5c54]" />
              <span>
                {isBn ? `সেভ করা ড্রাফট (${drafts.length})` : `Drafts (${drafts.length})`}
              </span>
            </button>
          </div>
        </div>

        {/* Mobile-First Quick Fill Drawer (10-second photo + text + 2x download) */}
        {showQuickFill && (() => {
          const primaryPhotoSlot =
            doc.layers.find((l): l is ImageSlotLayer => l.type === "image-slot" && l.bindingKey === "photo") ??
            doc.layers.find((l): l is ImageSlotLayer => l.type === "image-slot");
          const topTextLayers = doc.layers
            .filter((l): l is TextLayer => l.type === "text" && !l.locked)
            .slice()
            .sort((a, b) => b.fontSize - a.fontSize)
            .slice(0, 3);

          return (
            <div className="p-4 rounded-xl bg-[#faf8f4] border border-[#e5e1d8] space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h3 className="text-xs sm:text-sm font-bold text-[#141817]">
                    {isBn
                      ? "দ্রুত কার্ড তৈরি (লেয়ার না ধরেই ছবি ও লেখা পরিবর্তন করুন)"
                      : "Quick Fill (Edit photo & headlines directly without dragging layers)"}
                  </h3>
                </div>
                <button
                  type="button"
                  disabled={exporting}
                  onClick={() => exportCanvas("png", 2)}
                  className="btn-primary px-3.5 py-2 rounded-lg text-xs inline-flex items-center gap-1.5 cursor-pointer disabled:opacity-60"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>{isBn ? "ডাউনলোড PNG (2x)" : "Download 2x PNG"}</span>
                </button>
              </div>

              {primaryPhotoSlot && (
                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={() => requestPhotoUpload(primaryPhotoSlot.id)}
                    className="btn-secondary px-3 py-2 rounded-lg text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer"
                  >
                    <ImagePlus className="w-3.5 h-3.5 text-[#0d5c54]" />
                    <span>{isBn ? "ছবি পরিবর্তন / আপলোড" : "Upload / Replace Photo"}</span>
                  </button>
                  {primaryPhotoSlot.src && (
                    <button
                      type="button"
                      disabled={removingBg}
                      onClick={() => handleRemoveSlotBg(primaryPhotoSlot)}
                      className="btn-secondary px-3 py-2 rounded-lg text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer disabled:opacity-60"
                    >
                      <Scissors className="w-3.5 h-3.5 text-[#0d5c54]" />
                      <span>
                        {removingBg
                          ? isBn
                            ? "কাটআউট তৈরি হচ্ছে..."
                            : "Removing Background..."
                          : isBn
                          ? "ব্যাকগ্রাউন্ড সরান"
                          : "Remove Background"}
                      </span>
                    </button>
                  )}
                </div>
              )}

              {topTextLayers.length > 0 && (
                <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                  {topTextLayers.map((tl, idx) => (
                    <label key={tl.id} className="text-xs font-semibold text-[#52525b] flex flex-col gap-1">
                      <span>
                        {idx === 0
                          ? isBn
                            ? "প্রধান শিরোনাম"
                            : "Main Headline"
                          : idx === 1
                          ? isBn
                            ? "উপ-শিরোনাম / বিবরণ"
                            : "Subtitle / Attribution"
                          : isBn
                          ? "অতিরিক্ত লেখা / ব্যাজ"
                          : "Badge / Footer Text"}
                      </span>
                      <textarea
                        rows={2}
                        value={tl.text}
                        onChange={(e) => updateLayer(tl.id, { text: e.target.value })}
                        className="w-full px-3 py-2 rounded-lg border border-[#cfc9bc] bg-white text-sm text-[#141817] focus:border-[#0d5c54] outline-none"
                      />
                    </label>
                  ))}
                </div>
              )}
            </div>
          );
        })()}

        {/* Brand Kit Drawer (Save once, apply across all templates) */}
        {showBrandKit && (
          <BrandKitPanel
            locale={locale}
            brandKit={brandKit}
            onChange={setBrandKit}
            onApply={async () => {
              saveBrandKit(brandKit);
              await ensureFontsLoaded([brandKit.fontFamily]);
              const next = cloneDoc(doc);
              next.layers = next.layers.map((layer) => {
                if (layer.bindingKey === "brandName" && layer.type === "text") {
                  return { ...layer, text: brandKit.companyName, fontFamily: brandKit.fontFamily };
                }
                if (layer.bindingKey === "brandTagline" && layer.type === "text") {
                  return { ...layer, text: brandKit.tagline, fontFamily: brandKit.fontFamily };
                }
                if (layer.bindingKey === "brandContact" && layer.type === "text") {
                  return {
                    ...layer,
                    text: `${brandKit.phone}  ·  ${brandKit.email}\n${brandKit.address}`,
                    fontFamily: brandKit.fontFamily,
                  };
                }
                if (layer.bindingKey === "brandLogo" && layer.type === "image-slot" && brandKit.logoDataUrl) {
                  return { ...layer, src: brandKit.logoDataUrl };
                }
                if (layer.bindingKey === "brandPrimaryBg" && (layer.type === "rect" || layer.type === "circle")) {
                  return { ...layer, fill: brandKit.primaryColor };
                }
                if (layer.bindingKey === "brandAccentBg" && (layer.type === "rect" || layer.type === "circle")) {
                  return { ...layer, fill: brandKit.accentColor };
                }
                return layer;
              });
              commitDoc(next);
              setShowBrandKit(false);
            }}
          />
        )}

        {/* Horizontal Visual Template Picker */}
        <div className="flex gap-3 overflow-x-auto pb-2">
          {filteredTemplates.map((tpl) => {
            const active = doc.id === tpl.id;
            return (
              <button
                key={tpl.id}
                type="button"
                onClick={() => selectTemplate(tpl)}
                className={`shrink-0 w-36 sm:w-40 p-2 rounded-xl border text-left transition-all cursor-pointer ${
                  active
                    ? "border-[#0d5c54] bg-[#eef7f5] ring-2 ring-[#0d5c54]/20"
                    : "border-[#e5e1d8] bg-[#faf8f4] hover:bg-white hover:border-[#cfc9bc]"
                }`}
              >
                <div className="h-24 w-full rounded-lg overflow-hidden border border-black/10 bg-white mb-2 flex items-center justify-center">
                  <TemplateThumbnail doc={tpl} className="w-full h-full" />
                </div>
                <div className="text-xs font-bold text-[#141817] truncate">
                  {tpl.name[locale]}
                </div>
              </button>
            );
          })}
        </div>

        {/* Saved Drafts Drawer */}
        {showDrafts && (
          <div className="pt-3 border-t border-[#e7e5e0]">
            {drafts.length === 0 ? (
              <p className="text-xs text-[#71717a]">
                {isBn ? "এখনো কোনো সেভ করা ড্রাফট নেই।" : "No saved drafts yet."}
              </p>
            ) : (
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                {drafts.map((d) => (
                  <div
                    key={d.id}
                    className="p-2 rounded-xl border border-[#e7e5e0] bg-[#faf9f6] flex flex-col gap-1.5"
                  >
                    <button
                      type="button"
                      onClick={() => {
                        setDoc(cloneDoc(d.document));
                        setDraftId(d.id);
                        setShowDrafts(false);
                      }}
                      className="text-left cursor-pointer"
                    >
                      {d.thumbnailDataUrl && (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img
                          src={d.thumbnailDataUrl}
                          alt={d.title}
                          className="w-full h-20 object-cover rounded-lg border border-[#e7e5e0] mb-1"
                        />
                      )}
                      <div className="text-xs font-semibold text-[#18181b] truncate">
                        {d.title}
                      </div>
                    </button>
                    <button
                      type="button"
                      onClick={async () => {
                        await deleteDraft(d.id);
                        setDrafts(await listDrafts(toolId));
                      }}
                      className="text-[11px] text-[#9a3412] self-end hover:underline cursor-pointer"
                    >
                      {isBn ? "মুছুন" : "Delete"}
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </div>

      {/* Main Editor Workspace: Canvas + Mobile-First Inspector */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        {/* Left / Top: Canvas & Quick Add Toolbar */}
        <div className="lg:col-span-7 space-y-3">
          {/* Top Action Toolbar */}
          <div className="studio-card rounded-2xl p-2.5 flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={handleUndo}
                disabled={history.length === 0}
                title="Undo"
                className="btn-secondary p-2 rounded-lg disabled:opacity-40 cursor-pointer"
              >
                <Undo2 className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={handleRedo}
                disabled={redoStack.length === 0}
                title="Redo"
                className="btn-secondary p-2 rounded-lg disabled:opacity-40 cursor-pointer"
              >
                <Redo2 className="w-4 h-4" />
              </button>
            </div>

            <div className="flex flex-wrap items-center gap-1.5">
              <button
                type="button"
                id="btn-add-photo"
                onClick={() =>
                  requestPhotoUpload(
                    isSvgPoster
                      ? svgSel.kind === "image"
                        ? svgSel.key
                        : null
                      : selectedLayer?.type === "image-slot"
                      ? selectedLayer.id
                      : null
                  )
                }
                className="btn-secondary px-2.5 py-1.5 rounded-lg text-xs inline-flex items-center gap-1 cursor-pointer"
              >
                <ImagePlus className="w-3.5 h-3.5 text-[#0f766e]" />
                <span>{isBn ? (isSvgPoster ? "ছবি বদলান" : "+ ছবি") : isSvgPoster ? "Replace Photo" : "+ Photo"}</span>
              </button>

              {!isSvgPoster && (
                <>
                  <button
                    type="button"
                    id="btn-add-text"
                    onClick={addTextLayer}
                    className="btn-secondary px-2.5 py-1.5 rounded-lg text-xs inline-flex items-center gap-1 cursor-pointer"
                  >
                    <Type className="w-3.5 h-3.5 text-[#0f766e]" />
                    <span>{isBn ? "+ টেক্সট" : "+ Text"}</span>
                  </button>

                  <button
                    type="button"
                    onClick={addShapeLayer}
                    className="btn-secondary px-2.5 py-1.5 rounded-lg text-xs inline-flex items-center gap-1 cursor-pointer"
                  >
                    <Square className="w-3.5 h-3.5 text-[#0f766e]" />
                    <span>{isBn ? "+ বক্স" : "+ Box"}</span>
                  </button>

                  <div className="relative">
                    <button
                      type="button"
                      onClick={() => setShowStickers((v) => !v)}
                      className="btn-secondary px-2.5 py-1.5 rounded-lg text-xs inline-flex items-center gap-1 cursor-pointer"
                    >
                      <Smile className="w-3.5 h-3.5 text-[#0f766e]" />
                      <span>{isBn ? "+ আইকন" : "+ Icon"}</span>
                    </button>
                    {showStickers && (
                      <div className="absolute right-0 mt-1.5 z-30 bg-white border border-[#e7e5e0] rounded-xl p-2.5 shadow-lg w-72 max-w-[calc(100vw-2rem)] space-y-2">
                        <div className="grid grid-cols-2 gap-1 bg-[#f3f1ec] p-0.5 rounded-lg text-[11px] font-semibold">
                          <button
                            type="button"
                            onClick={() => setPickerTab("icons")}
                            className={`py-1 rounded-md cursor-pointer ${
                              pickerTab === "icons" ? "bg-white text-[#18181b] shadow-2xs" : "text-[#52525b]"
                            }`}
                          >
                            {isBn ? "আইকন (৪৮)" : "Icons (48)"}
                          </button>
                          <button
                            type="button"
                            onClick={() => setPickerTab("emoji")}
                            className={`py-1 rounded-md cursor-pointer ${
                              pickerTab === "emoji" ? "bg-white text-[#18181b] shadow-2xs" : "text-[#52525b]"
                            }`}
                          >
                            {isBn ? "স্টিকার" : "Stickers"}
                          </button>
                        </div>

                        {pickerTab === "icons" ? (
                          <div className="space-y-2">
                            <div className="flex flex-wrap gap-1">
                              {STUDIO_ICON_CATEGORIES.map((cat) => (
                                <button
                                  key={cat.id}
                                  type="button"
                                  onClick={() => setIconCat(cat.id)}
                                  className={`px-2 py-0.5 rounded-full text-[10px] font-semibold cursor-pointer ${
                                    iconCat === cat.id
                                      ? "bg-[#0f766e] text-white"
                                      : "bg-[#f3f1ec] text-[#52525b] hover:bg-[#e7e5e0]"
                                  }`}
                                >
                                  {cat.label[locale]}
                                </button>
                              ))}
                            </div>
                            <div className="grid grid-cols-6 gap-1">
                              {STUDIO_ICONS.filter((ic) => ic.category === iconCat).map((ic) => (
                                <button
                                  key={ic.id}
                                  type="button"
                                  title={ic.label[locale]}
                                  onClick={() => addIconLayer(ic)}
                                  className="p-2 hover:bg-[#eef7f5] rounded-lg cursor-pointer flex items-center justify-center border border-transparent hover:border-[#cde8e2]"
                                >
                                  {/* eslint-disable-next-line @next/next/no-img-element */}
                                  <img
                                    src={ic.src}
                                    alt={ic.label[locale]}
                                    loading="lazy"
                                    className="w-6 h-6 object-contain"
                                  />
                                </button>
                              ))}
                            </div>
                          </div>
                        ) : (
                          <div className="grid grid-cols-6 gap-1">
                            {STICKER_SET.map((em) => (
                              <button
                                key={em}
                                type="button"
                                onClick={() => addSticker(em)}
                                className="text-xl p-1.5 hover:bg-[#f3f1ec] rounded-lg cursor-pointer"
                              >
                                {em}
                              </button>
                            ))}
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                </>
              )}
            </div>
          </div>

          <input
            ref={uploadInputRef}
            type="file"
            accept="image/*"
            className="hidden"
            onChange={(e) => handlePhotoFile(e.target.files?.[0])}
          />
          <input
            ref={customFontInputRef}
            type="file"
            accept=".ttf,.otf,.woff2,.woff"
            className="hidden"
            onChange={(e) => handleCustomFontFile(e.target.files?.[0])}
          />

          {/* Stage: SVG Poster or Konva */}
          {isSvgPoster ? (
            <SvgPosterStageView
              doc={doc}
              locale={locale}
              svgRefOut={svgPosterRef}
              onSelectionChange={setSvgSel}
              onSyncLayers={syncSvgLayers}
            />
          ) : (
            <CanvasStageView
              doc={doc}
              locale={locale}
              selectedId={selectedId}
              satireBadge={satireBadge}
              stageRef={stageRef}
              onSelect={setSelectedId}
              onUpdateLayer={updateLayer}
              onSlotUploadRequest={(slotId) => requestPhotoUpload(slotId)}
              onTextEditRequest={(textId) => {
                setSelectedId(textId);
                requestAnimationFrame(() => {
                  const el = document.getElementById("inspector-text") as HTMLTextAreaElement | null;
                  el?.scrollIntoView({ behavior: "smooth", block: "center" });
                  el?.focus();
                  el?.select();
                });
              }}
            />
          )}

          {/* Export Bar (Always 1-tap accessible on mobile) */}
          <div className="studio-card rounded-2xl p-3.5 flex flex-wrap items-center justify-between gap-2.5">
            {doc.safety.allowSatireBadge && (
              <label className="inline-flex items-center gap-2 text-xs font-medium text-[#52525b] cursor-pointer">
                <input
                  type="checkbox"
                  checked={satireBadge}
                  onChange={(e) => setSatireBadge(e.target.checked)}
                  className="accent-[#0f766e]"
                />
                <span>
                  {isBn ? "“ব্যঙ্গ / নমুনা” ব্যাজ দেখান" : "Show “Satire / Sample” badge"}
                </span>
              </label>
            )}

            <div className="flex flex-wrap items-center gap-2 ml-auto">
              <button
                type="button"
                id="btn-export-png-1x"
                disabled={exporting}
                onClick={() => exportCanvas("png", 1)}
                className="btn-secondary px-3 py-2 rounded-xl text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer"
              >
                <Download className="w-3.5 h-3.5 text-[#0f766e]" />
                <span>PNG (1x)</span>
              </button>
              <button
                type="button"
                id="btn-export-png-2x"
                disabled={exporting}
                onClick={() => exportCanvas("png", 2)}
                className="btn-primary px-4 py-2 rounded-xl text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer"
              >
                <Download className="w-3.5 h-3.5" />
                <span>{exporting ? "..." : isBn ? "HD PNG (2x) ডাউনলোড" : "Download HD PNG (2x)"}</span>
              </button>
              <button
                type="button"
                disabled={exporting}
                onClick={() => exportCanvas("jpeg", 2)}
                className="btn-secondary px-3 py-2 rounded-xl text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer"
              >
                <span>JPG (2x)</span>
              </button>
              <button
                type="button"
                id="btn-export-print-pdf"
                disabled={exporting}
                onClick={handleExportPrintPdf}
                className="btn-secondary px-3 py-2 rounded-xl text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer"
                title={isBn ? "৩ মিমি ব্লিড ও ক্রপ মার্কসহ প্রিন্ট PDF" : "Print-Ready PDF with 3mm bleed & crop marks"}
              >
                <Printer className="w-3.5 h-3.5 text-[#0f766e]" />
                <span>{isBn ? "প্রিন্ট PDF (Bleed)" : "Print PDF (Bleed)"}</span>
              </button>
            </div>
          </div>

          {/* Bulk CSV -> A4 Printable ID Sheet Drawer */}
          {showBulkCsv && (
            <div className="studio-card rounded-2xl p-4 space-y-3 bg-[#faf8f4] border border-[#e5e1d8]">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h3 className="text-xs sm:text-sm font-bold text-[#141817]">
                    {isBn
                      ? "বাল্ক CSV থেকে A4 প্রিন্টেবল আইডি কার্ড শিট (PDF)"
                      : "Bulk CSV → A4 Printable ID Card Sheet (PDF)"}
                  </h3>
                  <p className="text-[11px] text-[#52525b]">
                    {isBn
                      ? "প্রতি লাইনে: নাম, পদবী/বিভাগ, আইডি নং, রক্তের গ্রুপ (কমা দিয়ে)"
                      : "Format per line: Name, Role/Dept, ID No, Blood Group"}
                  </p>
                </div>
                <button
                  type="button"
                  id="btn-export-bulk-pdf"
                  disabled={bulkExporting}
                  onClick={async () => {
                    const rows = parseBulkIdCsv(bulkCsvText);
                    if (rows.length === 0) return;
                    setBulkExporting(true);
                    try {
                      await exportBulkIdSheetPdf(rows, doc, `chitrolab-bulk-id-sheet.pdf`);
                      setShowShareBar(true);
                    } finally {
                      setBulkExporting(false);
                    }
                  }}
                  className="btn-primary px-3.5 py-2 rounded-lg text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer disabled:opacity-60"
                >
                  <FileSpreadsheet className="w-3.5 h-3.5" />
                  <span>
                    {bulkExporting
                      ? isBn
                        ? "PDF তৈরি হচ্ছে..."
                        : "Generating PDF..."
                      : isBn
                      ? `A4 শিট ডাউনলোড (${parseBulkIdCsv(bulkCsvText).length}টি)`
                      : `Download A4 PDF (${parseBulkIdCsv(bulkCsvText).length})`}
                  </span>
                </button>
              </div>
              <textarea
                rows={4}
                value={bulkCsvText}
                onChange={(e) => setBulkCsvText(e.target.value)}
                className="w-full px-3 py-2 rounded-xl border border-[#cfc9bc] bg-white text-xs font-mono text-[#141817] focus:border-[#0d5c54] outline-none"
              />
            </div>
          )}

          {/* Post-Export 1-Click Social Share Loop */}
          {showShareBar && (
            <div className="rounded-2xl p-3.5 bg-[#eef7f5] border border-[#cde8e2] flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2 text-xs font-semibold text-[#065f46]">
                <Share2 className="w-4 h-4 shrink-0" />
                <span>
                  {isBn
                    ? "ডিজাইন ডাউনলোড সম্পন্ন! বন্ধুদের সাথে শেয়ার করুন:"
                    : "Exported cleanly! Share ChitroLab with your team:"}
                </span>
              </div>
              <div className="flex items-center gap-2">
                <a
                  href={`https://wa.me/?text=${encodeURIComponent(
                    isBn
                      ? `চিত্রল্যাবে ফ্রি বাংলা ডিজাইন ও প্রিন্ট-রেডি কার্ড বানান — ওয়াটারমার্ক নেই! ${SITE_CONFIG.url}`
                      : `Design free watermark-free cards & posters on ChitroLab: ${SITE_CONFIG.url}`
                  )}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="px-3 py-1.5 rounded-lg text-xs font-semibold bg-[#0d5c54] text-white hover:bg-[#094740]"
                >
                  {isBn ? "হোয়াটসঅ্যাপে শেয়ার" : "Share on WhatsApp"}
                </a>
                <button
                  type="button"
                  onClick={() => setShowShareBar(false)}
                  className="text-xs text-[#52525b] hover:text-[#18181b] px-2 py-1 cursor-pointer"
                >
                  {isBn ? "বন্ধ করুন" : "Dismiss"}
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Right / Bottom: Layer & Property Inspector */}
        <div id="studio-inspector" className="lg:col-span-5 studio-card rounded-2xl p-5 space-y-4">
          {isSvgPoster ? (
            <div className="space-y-4">
              <div className="flex items-center justify-between gap-2 pb-2.5 border-b border-[#f3f1ec]">
                <span className="text-sm font-bold text-[#18181b]">
                  {isBn ? "পোস্টার কাস্টমাইজ করুন" : "Customize Poster"}
                </span>
                <span className="text-[11px] font-medium text-[#0f766e] bg-[#eef7f5] px-2 py-0.5 rounded-full">
                  {isBn ? "ক্লিক করে এডিট করুন" : "Click on poster to edit"}
                </span>
              </div>

              {/* Headline Font Picker + Custom Font Upload */}
              <div className="space-y-2 p-3 rounded-xl bg-[#faf9f6] border border-[#e7e5e0]">
                <div className="flex items-center justify-between gap-2">
                  <label className="text-xs font-bold text-[#18181b]">
                    {isBn ? "হেডলাইন বাংলা ফন্ট" : "Headline Bangla Font"}
                  </label>
                  <button
                    type="button"
                    onClick={() => customFontInputRef.current?.click()}
                    className="text-[11px] font-semibold text-[#0f766e] hover:underline cursor-pointer"
                  >
                    {isBn ? "+ কাস্টম ফন্ট (.ttf/.woff2)" : "+ Upload Font"}
                  </button>
                </div>
                <div className="grid grid-cols-2 gap-1.5">
                  {[
                    "Galada",
                    "Alkatra",
                    "Atma",
                    "Baloo Da 2",
                    "Mina",
                    "Noto Serif Bengali",
                    "Anek Bangla",
                  ].map((fontName) => {
                    const active = svgHeadlineFont === fontName;
                    return (
                      <button
                        key={fontName}
                        type="button"
                        onClick={() => {
                          svgPosterRef.current?.setHeadlineFont(fontName);
                          setSvgHeadlineFont(fontName);
                          setSvgCustomFontName("");
                          syncSvgLayers();
                        }}
                        style={{ fontFamily: `"${fontName}", sans-serif` }}
                        className={`px-2.5 py-1.5 rounded-lg text-xs text-left border transition-colors cursor-pointer truncate ${
                          active
                            ? "bg-[#0d5c54] text-white border-[#0d5c54]"
                            : "bg-white text-[#18181b] border-[#e7e5e0] hover:border-[#0f766e]"
                        }`}
                      >
                        {fontName}
                      </button>
                    );
                  })}
                </div>
                {svgCustomFontName && (
                  <p className="text-[11px] text-[#065f46]">
                    {isBn ? `কাস্টম ফন্ট: ${svgCustomFontName}` : `Custom font: ${svgCustomFontName}`}
                  </p>
                )}
              </div>

              {/* Background Color */}
              <div className="flex items-center justify-between gap-3 p-3 rounded-xl bg-[#faf9f6] border border-[#e7e5e0]">
                <span className="text-xs font-bold text-[#18181b]">
                  {isBn ? "পটভূমির রঙ (Background)" : "Background Color"}
                </span>
                <div className="flex items-center gap-2">
                  <input
                    type="color"
                    value={svgBgColor}
                    onChange={(e) => {
                      const val = e.target.value;
                      setSvgBgColor(val);
                      svgPosterRef.current?.setBackgroundFill(val);
                    }}
                    className="w-8 h-8 rounded cursor-pointer border border-[#d6d3cd]"
                  />
                  <span className="text-[11px] font-mono text-[#52525b]">{svgBgColor}</span>
                </div>
              </div>

              {/* Photo / Leader / Symbol Slots */}
              {svgImageSlots.length > 0 && (
                <div className="space-y-2.5 p-3 rounded-xl bg-[#faf9f6] border border-[#e7e5e0]">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-[#18181b]">
                      {isBn ? "ছবি ও প্রতীক স্লট" : "Photo & Symbol Slots"} ({svgImageSlots.length})
                    </span>
                    {bgStatus && (
                      <span className="text-[11px] font-medium text-[#0f766e]">{bgStatus}</span>
                    )}
                  </div>
                  <div className="space-y-2.5">
                    {svgImageSlots.map((slot) => {
                      const isSelected = svgSel.kind === "image" && svgSel.key === slot.key;
                      return (
                        <div
                          key={slot.key}
                          onClick={() => setSvgSel({ kind: "image", key: slot.key })}
                          className={`p-2.5 rounded-xl border bg-white space-y-2 cursor-pointer transition-colors ${
                            isSelected ? "border-[#0f766e] ring-1 ring-[#0f766e]" : "border-[#e7e5e0]"
                          }`}
                        >
                          <div className="flex items-center justify-between gap-2">
                            <span className="text-xs font-semibold text-[#18181b] truncate">
                              {slot.label}
                            </span>
                            <div className="flex items-center gap-1.5">
                              <button
                                type="button"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  requestPhotoUpload(slot.key);
                                }}
                                className="px-2.5 py-1 rounded-lg text-[11px] font-semibold bg-[#0d5c54] text-white hover:bg-[#094740] cursor-pointer inline-flex items-center gap-1"
                              >
                                <ImagePlus className="w-3 h-3" />
                                <span>{slot.hasImage ? (isBn ? "বদলান" : "Replace") : isBn ? "ছবি দিন" : "Upload"}</span>
                              </button>
                              {slot.hasImage && (
                                <button
                                  type="button"
                                  disabled={removingBg}
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    handleRemoveSvgSlotBg(slot);
                                  }}
                                  className="px-2 py-1 rounded-lg text-[11px] font-semibold border border-[#e7e5e0] hover:bg-[#f3f1ec] cursor-pointer inline-flex items-center gap-1 disabled:opacity-50"
                                  title={isBn ? "ছবির ব্যাকগ্রাউন্ড সরান" : "Remove background"}
                                >
                                  <Scissors className="w-3 h-3 text-[#0f766e]" />
                                  <span>{isBn ? "ব্যাকগ্রাউন্ড" : "Cutout"}</span>
                                </button>
                              )}
                            </div>
                          </div>

                          {slot.hasImage && (
                            <div className="grid grid-cols-2 gap-2 pt-1 text-[11px] text-[#52525b]">
                              <label className="space-y-0.5">
                                <span>{isBn ? "ডানে-বামে" : "Move X"}: {slot.offsetX}px</span>
                                <input
                                  type="range"
                                  min={-240}
                                  max={240}
                                  value={slot.offsetX}
                                  onChange={(e) => {
                                    svgPosterRef.current?.updateImageSlot(slot.key, {
                                      offsetX: Number(e.target.value),
                                    });
                                    syncSvgLayers();
                                  }}
                                  className="w-full accent-[#0f766e]"
                                />
                              </label>
                              <label className="space-y-0.5">
                                <span>{isBn ? "উপরে-নিচে" : "Move Y"}: {slot.offsetY}px</span>
                                <input
                                  type="range"
                                  min={-240}
                                  max={240}
                                  value={slot.offsetY}
                                  onChange={(e) => {
                                    svgPosterRef.current?.updateImageSlot(slot.key, {
                                      offsetY: Number(e.target.value),
                                    });
                                    syncSvgLayers();
                                  }}
                                  className="w-full accent-[#0f766e]"
                                />
                              </label>
                              <label className="space-y-0.5">
                                <span>{isBn ? "জুম" : "Zoom"}: {Math.round(slot.scale * 100)}%</span>
                                <input
                                  type="range"
                                  min={50}
                                  max={220}
                                  value={Math.round(slot.scale * 100)}
                                  onChange={(e) => {
                                    svgPosterRef.current?.updateImageSlot(slot.key, {
                                      scale: Number(e.target.value) / 100,
                                    });
                                    syncSvgLayers();
                                  }}
                                  className="w-full accent-[#0f766e]"
                                />
                              </label>
                              <div className="flex items-end gap-1.5">
                                <button
                                  type="button"
                                  onClick={() => {
                                    svgPosterRef.current?.updateImageSlot(slot.key, {
                                      flipX: !slot.flipX,
                                    });
                                    syncSvgLayers();
                                  }}
                                  className={`px-2 py-1 rounded-lg border text-[11px] inline-flex items-center gap-1 cursor-pointer ${
                                    slot.flipX ? "bg-[#eef7f5] border-[#0f766e] text-[#0f766e]" : "border-[#e7e5e0]"
                                  }`}
                                >
                                  <FlipHorizontal2 className="w-3 h-3" />
                                  <span>{isBn ? "উল্টান" : "Flip"}</span>
                                </button>
                                <button
                                  type="button"
                                  onClick={() => {
                                    svgPosterRef.current?.updateImageSlot(slot.key, {
                                      offsetX: 0,
                                      offsetY: 0,
                                      scale: 1,
                                      flipX: false,
                                    });
                                    syncSvgLayers();
                                  }}
                                  className="px-2 py-1 rounded-lg border border-[#e7e5e0] hover:bg-[#f3f1ec] text-[11px] inline-flex items-center gap-1 cursor-pointer"
                                >
                                  <RotateCcw className="w-3 h-3" />
                                  <span>{isBn ? "রিসেট" : "Reset"}</span>
                                </button>
                              </div>
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* Editable Text Groups */}
              <div className="space-y-2.5 p-3 rounded-xl bg-[#faf9f6] border border-[#e7e5e0]">
                <span className="text-xs font-bold text-[#18181b] block">
                  {isBn ? "পোস্টারের টেক্সট সম্পাদনা" : "Edit Poster Text"} ({svgTextGroups.length})
                </span>
                <div className="space-y-2 max-h-[420px] overflow-y-auto pr-1">
                  {svgTextGroups.map((grp, idx) => {
                    const isSelected = svgSel.kind === "text" && svgSel.key === grp.key;
                    const canRecolor = grp.fill && !grp.fill.startsWith("url(") && grp.fill !== "none";
                    return (
                      <div
                        key={grp.key}
                        onClick={() => setSvgSel({ kind: "text", key: grp.key })}
                        className={`p-2 rounded-xl border bg-white space-y-1.5 transition-colors ${
                          isSelected ? "border-[#0f766e] ring-1 ring-[#0f766e]" : "border-[#e7e5e0]"
                        }`}
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-[11px] font-semibold text-[#52525b]">
                            {grp.isHeadline
                              ? isBn
                                ? "মূল শিরোনাম (Headline)"
                                : "Main Headline"
                              : isBn
                              ? `টেক্সট #${toBanglaDigits(idx + 1)}`
                              : `Text #${idx + 1}`}
                          </span>
                          {canRecolor && (
                            <input
                              type="color"
                              value={grp.fill.startsWith("#") ? grp.fill : "#ffffff"}
                              onChange={(e) => {
                                svgPosterRef.current?.updateTextGroup(
                                  grp.key,
                                  grp.text,
                                  undefined,
                                  e.target.value
                                );
                                syncSvgLayers();
                              }}
                              title={isBn ? "টেক্সটের রঙ" : "Text color"}
                              className="w-6 h-6 rounded cursor-pointer border border-[#d6d3cd]"
                            />
                          )}
                        </div>
                        <input
                          type="text"
                          value={grp.text}
                          onChange={(e) => {
                            svgPosterRef.current?.updateTextGroup(grp.key, e.target.value);
                            syncSvgLayers();
                          }}
                          className="w-full px-2.5 py-1.5 rounded-lg border border-[#d6d3cd] bg-[#faf9f6] text-xs font-medium text-[#18181b] focus:border-[#0f766e] outline-none"
                        />
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          ) : selectedLayer ? (
            <>
              <div className="flex items-center justify-between gap-2 pb-3 border-b border-[#f3f1ec]">
                <span className="text-sm font-bold text-[#18181b]">
                  {isBn ? "নির্বাচিত অংশ সম্পাদনা" : "Edit Selected Layer"}
                </span>
                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    onClick={() => moveLayer(selectedLayer.id, 1)}
                    title={isBn ? "উপরে আনুন" : "Bring Forward"}
                    className="p-1.5 rounded-lg border border-[#e7e5e0] hover:bg-[#f3f1ec] cursor-pointer"
                  >
                    <ArrowUp className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => moveLayer(selectedLayer.id, -1)}
                    title={isBn ? "নিচে পাঠান" : "Send Backward"}
                    className="p-1.5 rounded-lg border border-[#e7e5e0] hover:bg-[#f3f1ec] cursor-pointer"
                  >
                    <ArrowDown className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      updateLayer(selectedLayer.id, { locked: !selectedLayer.locked })
                    }
                    title={
                      selectedLayer.locked
                        ? isBn
                          ? "আনলক করুন"
                          : "Unlock"
                        : isBn
                        ? "লক করুন"
                        : "Lock"
                    }
                    className={`p-1.5 rounded-lg border cursor-pointer ${
                      selectedLayer.locked
                        ? "bg-[#fef3c7] border-[#d97706] text-[#92400e]"
                        : "border-[#e7e5e0] hover:bg-[#f3f1ec]"
                    }`}
                  >
                    {selectedLayer.locked ? (
                      <Lock className="w-3.5 h-3.5" />
                    ) : (
                      <Unlock className="w-3.5 h-3.5" />
                    )}
                  </button>
                  <button
                    type="button"
                    onClick={() => duplicateLayer(selectedLayer.id)}
                    title={isBn ? "কপি করুন" : "Duplicate"}
                    className="p-1.5 rounded-lg border border-[#e7e5e0] hover:bg-[#f3f1ec] cursor-pointer"
                  >
                    <Copy className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => deleteLayer(selectedLayer.id)}
                    title={isBn ? "মুছুন" : "Delete"}
                    className="p-1.5 rounded-lg border border-[#fed7aa] text-[#9a3412] hover:bg-[#fff7ed] cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>

              {selectedLayer.type === "text" && (
                <div className="space-y-3.5">
                  <div>
                    <div className="flex items-center justify-between mb-1">
                      <label htmlFor="inspector-text" className="text-xs font-semibold text-[#52525b]">
                        {isBn ? "লেখা পরিবর্তন করুন" : "Text Content"}
                      </label>
                      <button
                        type="button"
                        onClick={() =>
                          updateLayer(selectedLayer.id, {
                            text: toBanglaDigits(selectedLayer.text),
                          })
                        }
                        className="text-[11px] font-semibold text-[#0f766e] hover:underline cursor-pointer"
                      >
                        {isBn ? "০-৯ বাংলা সংখ্যা" : "Convert ০-৯"}
                      </button>
                    </div>
                    <textarea
                      id="inspector-text"
                      rows={3}
                      value={selectedLayer.text}
                      onChange={(e) =>
                        updateLayer(selectedLayer.id, { text: e.target.value })
                      }
                      className="w-full px-3 py-2 rounded-xl bg-[#faf9f6] border border-[#d6d3cb] text-sm"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-[#52525b] mb-1">
                      {isBn ? "বাংলা ও ইংরেজি ফন্ট (লাইভ প্রিভিউ)" : "Font Family (Live Preview)"}
                    </label>
                    <VisualFontPicker
                      value={selectedLayer.fontFamily}
                      locale={locale}
                      onChange={(fam) => updateLayer(selectedLayer.id, { fontFamily: fam })}
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <label className="text-xs font-semibold text-[#52525b]">
                      <span className="flex justify-between mb-1">
                        <span>{isBn ? "ফন্ট সাইজ" : "Size"}</span>
                        <span>{selectedLayer.fontSize}px</span>
                      </span>
                      <input
                        type="range"
                        min={18}
                        max={120}
                        value={selectedLayer.fontSize}
                        onChange={(e) =>
                          updateLayer(selectedLayer.id, { fontSize: Number(e.target.value) })
                        }
                        className="w-full accent-[#0f766e]"
                      />
                    </label>

                    <div>
                      <span className="block text-xs font-semibold text-[#52525b] mb-1">
                        {isBn ? "অ্যালাইন" : "Align"}
                      </span>
                      <div className="grid grid-cols-3 gap-1">
                        {(["left", "center", "right"] as const).map((al) => (
                          <button
                            key={al}
                            type="button"
                            onClick={() => updateLayer(selectedLayer.id, { align: al })}
                            className={`py-1.5 rounded-lg border flex items-center justify-center cursor-pointer ${
                              (selectedLayer.align ?? "left") === al
                                ? "bg-[#0f766e] text-white border-[#0f766e]"
                                : "bg-white border-[#e7e5e0] text-[#52525b]"
                            }`}
                          >
                            {al === "left" && <AlignLeft className="w-3.5 h-3.5" />}
                            {al === "center" && <AlignCenter className="w-3.5 h-3.5" />}
                            {al === "right" && <AlignRight className="w-3.5 h-3.5" />}
                          </button>
                        ))}
                      </div>
                    </div>
                  </div>

                  <div className="grid grid-cols-3 gap-2.5 pt-1">
                    <label className="text-xs font-semibold text-[#52525b] flex flex-col gap-1">
                      <span>{isBn ? "লেখার রঙ" : "Text"}</span>
                      <input
                        type="color"
                        value={selectedLayer.fill}
                        onChange={(e) =>
                          updateLayer(selectedLayer.id, { fill: e.target.value })
                        }
                        className="w-full h-9 rounded-lg border border-[#d6d3cb] cursor-pointer"
                      />
                    </label>

                    <label className="text-xs font-semibold text-[#52525b] flex flex-col gap-1">
                      <span>{isBn ? "আউটলাইন" : "Outline"}</span>
                      <input
                        type="color"
                        value={selectedLayer.stroke || "#000000"}
                        onChange={(e) =>
                          updateLayer(selectedLayer.id, {
                            stroke: e.target.value,
                            strokeWidth: Math.max(4, selectedLayer.strokeWidth ?? 0),
                          })
                        }
                        className="w-full h-9 rounded-lg border border-[#d6d3cb] cursor-pointer"
                      />
                    </label>

                    <label className="text-xs font-semibold text-[#52525b] flex flex-col gap-1">
                      <span>{isBn ? "আউটলাইন পুরু" : "Stroke px"}</span>
                      <input
                        type="number"
                        min={0}
                        max={20}
                        value={selectedLayer.strokeWidth ?? 0}
                        onChange={(e) =>
                          updateLayer(selectedLayer.id, {
                            strokeWidth: Math.max(0, Number(e.target.value) || 0),
                          })
                        }
                        className="w-full h-9 px-2 rounded-lg border border-[#d6d3cb] bg-white text-xs"
                      />
                    </label>
                  </div>
                </div>
              )}

              {selectedLayer.type === "image-slot" && (
                <div className="space-y-3">
                  <button
                    type="button"
                    onClick={() => requestPhotoUpload(selectedLayer.id)}
                    className="w-full btn-primary py-2.5 rounded-xl text-sm inline-flex items-center justify-center gap-2 cursor-pointer"
                  >
                    <ImagePlus className="w-4 h-4" />
                    <span>
                      {selectedLayer.src
                        ? isBn
                          ? "ছবি পরিবর্তন করুন"
                          : "Replace Photo"
                        : isBn
                        ? "ছবি আপলোড করুন"
                        : "Upload Photo"}
                    </span>
                  </button>
                  {selectedLayer.src && (
                    <div className="space-y-1">
                      <button
                        type="button"
                        disabled={removingBg}
                        onClick={() => handleRemoveSlotBg(selectedLayer)}
                        className="w-full btn-secondary py-2 rounded-xl text-xs font-semibold inline-flex items-center justify-center gap-2 cursor-pointer disabled:opacity-60"
                      >
                        <Scissors className="w-3.5 h-3.5 text-[#0d5c54]" />
                        <span>
                          {removingBg
                            ? isBn
                              ? "কাটআউট তৈরি হচ্ছে..."
                              : "Removing Background..."
                            : isBn
                            ? "ব্যাকগ্রাউন্ড সরান (ফ্রি)"
                            : "Remove Background (Free)"}
                        </span>
                      </button>
                      {bgStatus && (
                        <p className="text-[11px] text-center text-[#0d5c54] font-medium">
                          {bgStatus}
                        </p>
                      )}
                    </div>
                  )}
                  <div className="grid grid-cols-2 gap-2">
                    {(["cover", "contain"] as const).map((fitMode) => (
                      <button
                        key={fitMode}
                        type="button"
                        onClick={() => updateLayer(selectedLayer.id, { fit: fitMode })}
                        className={`py-2 rounded-xl text-xs font-semibold border cursor-pointer ${
                          selectedLayer.fit === fitMode
                            ? "bg-[#ecfdf5] border-[#0f766e] text-[#065f46]"
                            : "bg-white border-[#e7e5e0] text-[#52525b]"
                        }`}
                      >
                        {fitMode === "cover"
                          ? isBn
                            ? "ফ্রেম পূর্ণ (Cover)"
                            : "Fill Frame (Cover)"
                          : isBn
                          ? "পুরো ছবি (Contain)"
                          : "Fit Whole (Contain)"}
                      </button>
                    ))}
                  </div>

                  {/* Mask shape */}
                  <div>
                    <span className="block text-xs font-semibold text-[#52525b] mb-1">
                      {isBn ? "ফ্রেমের আকৃতি (Mask)" : "Frame Shape"}
                    </span>
                    <div className="grid grid-cols-3 gap-1.5">
                      {([
                        { id: "rect", bn: "আয়তাকার", en: "Rect" },
                        { id: "circle", bn: "বৃত্তাকার", en: "Circle" },
                        { id: "arch", bn: "খিলান (Arch)", en: "Arch" },
                      ] as const).map((m) => (
                        <button
                          key={m.id}
                          type="button"
                          onClick={() => updateLayer(selectedLayer.id, { maskShape: m.id })}
                          className={`py-1.5 rounded-lg text-[11px] font-semibold border cursor-pointer ${
                            (selectedLayer.maskShape ?? "rect") === m.id
                              ? "bg-[#ecfdf5] border-[#0f766e] text-[#065f46]"
                              : "bg-white border-[#e7e5e0] text-[#52525b]"
                          }`}
                        >
                          {isBn ? m.bn : m.en}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Zoom & Flip & Bottom Fade */}
                  <div>
                    <div className="flex items-center justify-between text-xs font-semibold text-[#52525b] mb-1">
                      <span>{isBn ? "ছবির জুম" : "Photo Zoom"}</span>
                      <span>{Math.round((selectedLayer.imageScale ?? 1) * 100)}%</span>
                    </div>
                    <input
                      type="range"
                      min={60}
                      max={220}
                      value={Math.round((selectedLayer.imageScale ?? 1) * 100)}
                      onChange={(e) =>
                        updateLayer(selectedLayer.id, { imageScale: Number(e.target.value) / 100 })
                      }
                      className="w-full accent-[#0d5c54]"
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-2">
                    <button
                      type="button"
                      onClick={() => updateLayer(selectedLayer.id, { flipX: !selectedLayer.flipX })}
                      className={`py-2 rounded-xl text-xs font-semibold border inline-flex items-center justify-center gap-1.5 cursor-pointer ${
                        selectedLayer.flipX
                          ? "bg-[#ecfdf5] border-[#0f766e] text-[#065f46]"
                          : "bg-white border-[#e7e5e0] text-[#52525b]"
                      }`}
                    >
                      <FlipHorizontal2 className="w-3.5 h-3.5" />
                      <span>{isBn ? "ফ্লিপ (Flip)" : "Flip"}</span>
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        updateLayer(selectedLayer.id, { bottomFade: !selectedLayer.bottomFade })
                      }
                      className={`py-2 rounded-xl text-xs font-semibold border cursor-pointer ${
                        selectedLayer.bottomFade
                          ? "bg-[#ecfdf5] border-[#0f766e] text-[#065f46]"
                          : "bg-white border-[#e7e5e0] text-[#52525b]"
                      }`}
                    >
                      {isBn ? "সফট ফেইড" : "Bottom Fade"}
                    </button>
                  </div>
                </div>
              )}

              {(selectedLayer.type === "rect" || selectedLayer.type === "circle") && (
                <div className="space-y-3">
                  <label className="text-xs font-semibold text-[#52525b] flex flex-col gap-1">
                    <span>{isBn ? "আকৃতির রঙ" : "Shape Fill Color"}</span>
                    <input
                      type="color"
                      value={selectedLayer.fill}
                      onChange={(e) =>
                        updateLayer(selectedLayer.id, { fill: e.target.value })
                      }
                      className="w-20 h-9 rounded-lg border border-[#d6d3cb] cursor-pointer"
                    />
                  </label>
                </div>
              )}

              {selectedLayer.type === "icon" && (
                <div className="space-y-3">
                  <div className="space-y-1.5">
                    <span className="text-xs font-semibold text-[#52525b] block">
                      {isBn ? "আইকনের রঙ" : "Icon Color"}
                    </span>
                    <div className="flex flex-wrap items-center gap-2">
                      <input
                        type="color"
                        value={selectedLayer.tint ?? "#0f766e"}
                        onChange={(e) =>
                          updateLayer(selectedLayer.id, { tint: e.target.value })
                        }
                        className="w-12 h-9 rounded-lg border border-[#d6d3cb] cursor-pointer"
                      />
                      {["#18181b", "#ffffff", "#0f766e", "#dc2626", "#eab308"].map((c) => (
                        <button
                          key={c}
                          type="button"
                          onClick={() => updateLayer(selectedLayer.id, { tint: c })}
                          className="w-7 h-7 rounded-full border border-[#d6d3cb] cursor-pointer"
                          style={{ backgroundColor: c }}
                          title={c}
                        />
                      ))}
                    </div>
                  </div>
                  <label className="text-xs font-semibold text-[#52525b] flex flex-col gap-1">
                    <span>
                      {isBn
                        ? `অস্বচ্ছতা: ${Math.round((selectedLayer.opacity ?? 1) * 100)}%`
                        : `Opacity: ${Math.round((selectedLayer.opacity ?? 1) * 100)}%`}
                    </span>
                    <input
                      type="range"
                      min={0.15}
                      max={1}
                      step={0.05}
                      value={selectedLayer.opacity ?? 1}
                      onChange={(e) =>
                        updateLayer(selectedLayer.id, { opacity: Number(e.target.value) })
                      }
                      className="accent-[#0f766e]"
                    />
                  </label>
                </div>
              )}
            </>
          ) : (
            /* Canvas Global Settings when nothing is selected */
            <div className="space-y-4">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <h3 className="text-sm font-bold text-[#18181b]">
                    {isBn ? "ক্যানভাস সেটিংস" : "Canvas Settings"}
                  </h3>
                  <p className="text-xs text-[#52525b] mt-0.5">
                    {isBn
                      ? "এডিট করতে ছবির বা লেখার ওপর ট্যাপ/ক্লিক করুন।"
                      : "Tap any text, photo slot, or sticker on the canvas to edit it."}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={resetTemplate}
                  title={isBn ? "রিসেট করুন" : "Reset Template"}
                  className="px-2.5 py-1.5 rounded-lg border border-[#e7e5e0] text-[11px] font-semibold text-[#52525b] hover:bg-[#f3f1ec] inline-flex items-center gap-1 cursor-pointer shrink-0"
                >
                  <RotateCcw className="w-3 h-3" />
                  <span>{isBn ? "রিসেট" : "Reset"}</span>
                </button>
              </div>

              {doc.colorThemes && doc.colorThemes.length > 0 && (
                <div>
                  <span className="block text-xs font-semibold text-[#52525b] mb-1.5">
                    {isBn ? "রঙের থিম (১-ক্লিক)" : "Color Themes (1-Click)"}
                  </span>
                  <div className="grid grid-cols-2 gap-1.5">
                    {doc.colorThemes.map((theme) => {
                      const active = doc.activeThemeId === theme.id;
                      return (
                        <button
                          key={theme.id}
                          type="button"
                          onClick={() => applyColorTheme(theme.id)}
                          className={`px-2.5 py-2 rounded-xl text-left border cursor-pointer transition-colors ${
                            active
                              ? "bg-[#ecfdf5] border-[#0f766e] text-[#065f46]"
                              : "bg-[#faf9f6] border-[#e7e5e0] text-[#18181b] hover:border-[#0f766e]/50"
                          }`}
                        >
                          <div className="flex items-center gap-1 mb-1">
                            {theme.swatches.map((hex, i) => (
                              <span
                                key={i}
                                className="w-3.5 h-3.5 rounded-full border border-black/15"
                                style={{ backgroundColor: hex }}
                              />
                            ))}
                          </div>
                          <span className="block text-[11px] font-semibold truncate">
                            {theme.label[locale]}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              <div>
                <span className="block text-xs font-semibold text-[#52525b] mb-1.5">
                  {isBn ? "সাইজ প্রিসেট" : "Canvas Size"}
                </span>
                <div className="grid grid-cols-1 gap-1.5">
                  {SIZE_PRESETS.map((sp) => {
                    const active =
                      doc.canvas.width === sp.w && doc.canvas.height === sp.h;
                    return (
                      <button
                        key={sp.id}
                        type="button"
                        onClick={() => {
                          const next = cloneDoc(doc);
                          next.canvas.width = sp.w;
                          next.canvas.height = sp.h;
                          commitDoc(next);
                        }}
                        className={`px-3 py-2 rounded-xl text-xs font-medium text-left border cursor-pointer ${
                          active
                            ? "bg-[#ecfdf5] border-[#0f766e] text-[#065f46]"
                            : "bg-[#faf9f6] border-[#e7e5e0] text-[#18181b]"
                        }`}
                      >
                        {sp.label}
                      </button>
                    );
                  })}
                </div>
              </div>

              <label className="text-xs font-semibold text-[#52525b] flex items-center justify-between pt-1">
                <span>{isBn ? "ক্যানভাস ব্যাকগ্রাউন্ড রঙ" : "Canvas Background"}</span>
                <input
                  type="color"
                  value={doc.canvas.background}
                  onChange={(e) => {
                    const next = cloneDoc(doc);
                    next.canvas.background = e.target.value;
                    commitDoc(next);
                  }}
                  className="w-14 h-9 rounded-lg border border-[#d6d3cb] cursor-pointer"
                />
              </label>
            </div>
          )}
        </div>
      </div>

      <MobileStudioDock
        isBn={isBn}
        isSvgPoster={isSvgPoster}
        exporting={exporting}
        onPhotoClick={() =>
          requestPhotoUpload(
            isSvgPoster
              ? svgSel.kind === "image"
                ? svgSel.key
                : null
              : selectedLayer?.type === "image-slot"
              ? selectedLayer.id
              : null
          )
        }
        onTextClick={() => {
          if (isSvgPoster) {
            if (svgSel.kind !== "text" && svgTextGroups.length > 0) {
              setSvgSel({ kind: "text", key: svgTextGroups[0].key });
            }
            document.getElementById("studio-inspector")?.scrollIntoView({ behavior: "smooth", block: "start" });
          } else {
            addTextLayer();
          }
        }}
        onBrandKitClick={() => {
          setShowBrandKit((v) => {
            const next = !v;
            if (next) window.scrollTo({ top: 0, behavior: "smooth" });
            return next;
          });
        }}
        onExportClick={() => exportCanvas("png", 2)}
      />
    </div>
  );
}
