"use client";

import { useEffect, useRef, useState } from "react";
import { Download, Grid2X2, ImagePlus, RotateCcw } from "lucide-react";
import {
  PASSPORT_PRESETS,
  renderPrintSheetCanvas,
  renderSinglePassportCanvas,
  type PassportPreset,
  type SheetType,
} from "@/lib/image/passport";
import { formatNumber, type Locale } from "@/i18n/types";
import { recordToolUsage } from "@/lib/storage/recent";

const BG_SWATCHES = [
  { label: "সাদা / White", value: "#ffffff" },
  { label: "হালকা নীল / Sky", value: "#dbeafe" },
  { label: "স্টুডিও নীল / Studio Blue", value: "#2563eb" },
];

export function PassportPhotoTool({ locale }: { locale: Locale }) {
  const isBn = locale === "bn";
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [preset, setPreset] = useState<PassportPreset>(PASSPORT_PRESETS[0]);
  const [imgObj, setImgObj] = useState<HTMLImageElement | null>(null);
  const [zoom, setZoom] = useState(1.1);
  const [offsetX, setOffsetX] = useState(0);
  const [offsetY, setOffsetY] = useState(0);
  const [bgColor, setBgColor] = useState("#ffffff");
  const [showGuide, setShowGuide] = useState(true);
  const [sheetType, setSheetType] = useState<SheetType>("4R");

  const [singlePreviewUrl, setSinglePreviewUrl] = useState<string>("");
  const [sheetPreviewUrl, setSheetPreviewUrl] = useState<string>("");
  const [sheetCopyCount, setSheetCopyCount] = useState<number>(0);

  function handleFile(file: File | undefined) {
    if (!file || !file.type.startsWith("image/")) return;
    const url = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      URL.revokeObjectURL(url);
      setImgObj(img);
      setZoom(1.1);
      setOffsetX(0);
      setOffsetY(0);
    };
    img.src = url;
  }

  useEffect(() => {
    if (!imgObj) return;
    const singleCanvas = renderSinglePassportCanvas(imgObj, preset, {
      zoom,
      offsetX,
      offsetY,
      bgColor,
    });
    const singleUrl = singleCanvas.toDataURL("image/jpeg", 0.94);
    setSinglePreviewUrl(singleUrl);

    const { canvas: sheetCanvas, count } = renderPrintSheetCanvas(
      singleCanvas,
      sheetType
    );
    // Downscale preview slightly for snappy mobile rendering
    const previewCanvas = document.createElement("canvas");
    const scale = 600 / Math.max(sheetCanvas.width, sheetCanvas.height);
    previewCanvas.width = Math.round(sheetCanvas.width * scale);
    previewCanvas.height = Math.round(sheetCanvas.height * scale);
    const pCtx = previewCanvas.getContext("2d");
    if (pCtx) {
      pCtx.drawImage(sheetCanvas, 0, 0, previewCanvas.width, previewCanvas.height);
      setSheetPreviewUrl(previewCanvas.toDataURL("image/jpeg", 0.85));
    }
    setSheetCopyCount(count);

    // Free memory immediately
    singleCanvas.width = 0;
    singleCanvas.height = 0;
    sheetCanvas.width = 0;
    sheetCanvas.height = 0;
    previewCanvas.width = 0;
    previewCanvas.height = 0;
  }, [imgObj, preset, zoom, offsetX, offsetY, bgColor, sheetType]);

  function downloadSingle() {
    if (!imgObj) return;
    recordToolUsage("passport-photo-size", "passport-photo-size");
    const c = renderSinglePassportCanvas(imgObj, preset, {
      zoom,
      offsetX,
      offsetY,
      bgColor,
    });
    const url = c.toDataURL("image/jpeg", 0.96);
    c.width = 0;
    c.height = 0;
    triggerDownload(url, `chitrolab-${preset.id}-300dpi.jpg`);
  }

  function downloadSheet() {
    if (!imgObj) return;
    recordToolUsage("passport-photo-size", "passport-photo-size");
    const single = renderSinglePassportCanvas(imgObj, preset, {
      zoom,
      offsetX,
      offsetY,
      bgColor,
    });
    const { canvas } = renderPrintSheetCanvas(single, sheetType);
    const url = canvas.toDataURL("image/jpeg", 0.96);
    single.width = 0;
    single.height = 0;
    canvas.width = 0;
    canvas.height = 0;
    triggerDownload(url, `chitrolab-${preset.id}-${sheetType}-sheet-300dpi.jpg`);
  }

  return (
    <div className="space-y-5">
      {/* Preset Selector */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-2.5">
        {PASSPORT_PRESETS.map((p) => {
          const active = preset.id === p.id;
          return (
            <button
              key={p.id}
              type="button"
              onClick={() => setPreset(p)}
              className={`p-3 rounded-xl text-left border transition-colors cursor-pointer ${
                active
                  ? "bg-[#ecfdf5] border-[#0f766e] text-[#065f46]"
                  : "bg-white border-[#e7e5e0] hover:bg-[#faf9f6] text-[#18181b]"
              }`}
            >
              <div className="text-xs font-bold leading-snug">{p.label[locale]}</div>
              <div className="text-[11px] opacity-80 mt-0.5">{p.mmLabel}</div>
            </button>
          );
        })}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        {/* Left: Upload + Framing Controls */}
        <div className="lg:col-span-5 studio-card rounded-2xl p-5 space-y-4">
          <div
            onClick={() => fileInputRef.current?.click()}
            className="border-2 border-dashed border-[#d6d3cb] hover:border-[#0f766e] rounded-2xl p-5 text-center bg-[#faf9f6] cursor-pointer transition-colors"
          >
            <input
              ref={fileInputRef}
              id="passport-file-input"
              type="file"
              accept="image/*"
              className="hidden"
              onChange={(e) => handleFile(e.target.files?.[0])}
            />
            <ImagePlus className="w-7 h-7 text-[#0f766e] mx-auto" />
            <p className="mt-1.5 text-sm font-semibold text-[#18181b]">
              {imgObj
                ? isBn
                  ? "অন্য ছবি পরিবর্তন করুন"
                  : "Change Portrait Photo"
                : isBn
                ? "আপনার ছবি আপলোড করুন"
                : "Upload Portrait Photo"}
            </p>
            <p className="text-xs text-[#71717a] mt-0.5">
              {isBn ? "৩০০ DPI প্রিন্ট কোয়ালিটি · সার্ভারে যায় না" : "300 DPI print quality · stays in browser"}
            </p>
          </div>

          <div className="space-y-3">
            <label className="block text-xs font-semibold text-[#52525b]">
              <span className="flex justify-between mb-1">
                <span>{isBn ? "জুম (Zoom)" : "Zoom"}</span>
                <span>{zoom.toFixed(2)}×</span>
              </span>
              <input
                type="range"
                min={1}
                max={2.6}
                step={0.05}
                value={zoom}
                onChange={(e) => setZoom(Number(e.target.value))}
                className="w-full accent-[#0f766e]"
              />
            </label>

            <label className="block text-xs font-semibold text-[#52525b]">
              <span className="flex justify-between mb-1">
                <span>{isBn ? "ডানে / বামে সরান" : "Horizontal Pan"}</span>
                <span>{offsetX}%</span>
              </span>
              <input
                type="range"
                min={-100}
                max={100}
                value={offsetX}
                onChange={(e) => setOffsetX(Number(e.target.value))}
                className="w-full accent-[#0f766e]"
              />
            </label>

            <label className="block text-xs font-semibold text-[#52525b]">
              <span className="flex justify-between mb-1">
                <span>{isBn ? "উপরে / নিচে সরান" : "Vertical Pan"}</span>
                <span>{offsetY}%</span>
              </span>
              <input
                type="range"
                min={-100}
                max={100}
                value={offsetY}
                onChange={(e) => setOffsetY(Number(e.target.value))}
                className="w-full accent-[#0f766e]"
              />
            </label>

            <div className="flex items-center justify-between pt-1">
              <div className="flex items-center gap-2">
                <span className="text-xs font-semibold text-[#52525b]">
                  {isBn ? "ব্যাকগ্রাউন্ড:" : "Backdrop:"}
                </span>
                {BG_SWATCHES.map((sw) => (
                  <button
                    key={sw.value}
                    type="button"
                    title={sw.label}
                    onClick={() => setBgColor(sw.value)}
                    className={`w-6 h-6 rounded-full border-2 cursor-pointer ${
                      bgColor === sw.value ? "border-[#0f766e] scale-110" : "border-[#d6d3cb]"
                    }`}
                    style={{ backgroundColor: sw.value }}
                  />
                ))}
              </div>

              <button
                type="button"
                onClick={() => {
                  setZoom(1.1);
                  setOffsetX(0);
                  setOffsetY(0);
                }}
                className="text-xs text-[#71717a] hover:text-[#18181b] inline-flex items-center gap-1 cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>{isBn ? "রিসেট" : "Reset"}</span>
              </button>
            </div>

            <label className="flex items-center gap-2 text-xs text-[#52525b] pt-1 cursor-pointer">
              <input
                type="checkbox"
                checked={showGuide}
                onChange={(e) => setShowGuide(e.target.checked)}
                className="accent-[#0f766e]"
              />
              <span>
                {isBn ? "মুখের মাপ গাইড দেখান (ডাউনলোডে থাকবে না)" : "Show face framing guide (not exported)"}
              </span>
            </label>
          </div>
        </div>

        {/* Right: Single + Multi-Copy Print Sheet Preview */}
        <div className="lg:col-span-7 studio-card rounded-2xl p-5 space-y-5">
          {imgObj && singlePreviewUrl ? (
            <>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-5 items-center">
                {/* Single Photo Preview */}
                <div className="flex flex-col items-center">
                  <div className="text-xs font-semibold text-[#52525b] mb-2">
                    {isBn ? "সিঙ্গেল ছবি" : "Single Photo"} ({preset.mmLabel})
                  </div>
                  <div className="relative inline-block rounded-lg overflow-hidden border border-[#d6d3cb] shadow-xs">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={singlePreviewUrl}
                      alt="Passport photo preview"
                      className="max-h-56 w-auto block"
                    />
                    {showGuide && (
                      <div
                        className="pointer-events-none absolute inset-0 flex items-center justify-center"
                        aria-hidden="true"
                      >
                        <div className="w-[62%] h-[68%] -mt-3 rounded-full border-2 border-dashed border-[#0f766e]/70" />
                      </div>
                    )}
                  </div>
                  <button
                    type="button"
                    id="btn-download-passport-single"
                    onClick={downloadSingle}
                    className="mt-3 btn-secondary px-4 py-2 rounded-xl text-xs sm:text-sm inline-flex items-center gap-1.5 cursor-pointer"
                  >
                    <Download className="w-4 h-4 text-[#0f766e]" />
                    <span>{isBn ? "সিঙ্গেল ছবি (300 DPI)" : "Single Photo (300 DPI)"}</span>
                  </button>
                </div>

                {/* Printable Multi-Copy Sheet Preview */}
                <div className="flex flex-col items-center">
                  <div className="flex items-center gap-2 mb-2">
                    <span className="text-xs font-semibold text-[#52525b]">
                      {isBn ? "প্রিন্ট শিট:" : "Print Sheet:"}
                    </span>
                    {(["4R", "A4"] as SheetType[]).map((st) => (
                      <button
                        key={st}
                        type="button"
                        onClick={() => setSheetType(st)}
                        className={`px-2.5 py-0.5 rounded-md text-xs font-semibold cursor-pointer ${
                          sheetType === st
                            ? "bg-[#18181b] text-white"
                            : "bg-[#f3f1ec] text-[#52525b]"
                        }`}
                      >
                        {st}
                      </button>
                    ))}
                  </div>

                  <div className="rounded-lg overflow-hidden border border-[#d6d3cb] bg-[#faf9f6] p-2">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={sheetPreviewUrl}
                      alt="Printable multi-copy sheet"
                      className="max-h-52 w-auto block"
                    />
                  </div>
                  <div className="text-[11px] text-[#71717a] mt-1.5">
                    {isBn
                      ? `${sheetType} শিটে মোট ${formatNumber(sheetCopyCount, locale)} কপি`
                      : `${sheetCopyCount} copies on ${sheetType} sheet`}
                  </div>
                  <button
                    type="button"
                    id="btn-download-passport-sheet"
                    onClick={downloadSheet}
                    className="mt-2 btn-primary px-4 py-2 rounded-xl text-xs sm:text-sm inline-flex items-center gap-1.5 cursor-pointer"
                  >
                    <Grid2X2 className="w-4 h-4" />
                    <span>
                      {isBn ? `${sheetType} প্রিন্ট শিট ডাউনলোড` : `Download ${sheetType} Sheet`}
                    </span>
                  </button>
                </div>
              </div>
            </>
          ) : (
            <div className="min-h-[280px] flex flex-col items-center justify-center text-center text-[#71717a] p-6">
              <Grid2X2 className="w-8 h-8 text-[#d6d3cb] mb-2" />
              <p className="text-sm max-w-sm">
                {isBn
                  ? "ছবি আপলোড করলে এখানে পাসপোর্ট ক্রপ প্রিভিউ এবং এক শিটে একাধিক কপি সাজানো 4R/A4 প্রিন্ট শিট তৈরি হবে।"
                  : "Upload a portrait to see live passport framing and your ready-to-print 4R or A4 multi-copy sheet."}
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

function triggerDownload(href: string, filename: string) {
  const a = document.createElement("a");
  a.href = href;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
}
