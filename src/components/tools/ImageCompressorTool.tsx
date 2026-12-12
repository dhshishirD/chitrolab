"use client";

import { useEffect, useRef, useState } from "react";
import { Download, ImagePlus, RefreshCw, SlidersHorizontal } from "lucide-react";
import { compressImageToTargetKb, type CompressResult } from "@/lib/image/compress";
import { formatNumber, type Locale } from "@/i18n/types";
import { recordToolUsage } from "@/lib/storage/recent";

interface Preset {
  id: string;
  label: { bn: string; en: string };
  sub: { bn: string; en: string };
  targetKb: number;
  width?: number;
  height?: number;
  fitMode: "contain" | "cover";
  format: "image/jpeg" | "image/webp";
}

const PRESETS: Preset[] = [
  {
    id: "teletalk-photo",
    label: { bn: "BCS / টেলিটক ছবি", en: "BCS / Teletalk Photo" },
    sub: { bn: "300×300 px · ≤ 100 KB", en: "300×300 px · ≤ 100 KB" },
    targetKb: 95,
    width: 300,
    height: 300,
    fitMode: "cover",
    format: "image/jpeg",
  },
  {
    id: "teletalk-sign",
    label: { bn: "টেলিটক স্বাক্ষর", en: "Teletalk Signature" },
    sub: { bn: "300×80 px · ≤ 60 KB", en: "300×80 px · ≤ 60 KB" },
    targetKb: 55,
    width: 300,
    height: 80,
    fitMode: "contain",
    format: "image/jpeg",
  },
  {
    id: "form-50kb",
    label: { bn: "হালকা ৫০ KB ফর্ম", en: "Light 50 KB Form" },
    sub: { bn: "≤ 50 KB · অটো মাপ", en: "≤ 50 KB · Auto size" },
    targetKb: 48,
    fitMode: "contain",
    format: "image/jpeg",
  },
  {
    id: "web-200kb",
    label: { bn: "ওয়েব / ফেসবুক অপ্টিমাইজ", en: "Web / Social Optimize" },
    sub: { bn: "≤ 200 KB · WebP", en: "≤ 200 KB · WebP" },
    targetKb: 200,
    width: 1280,
    fitMode: "contain",
    format: "image/webp",
  },
];

function formatKb(bytes: number): string {
  return (bytes / 1024).toFixed(1);
}

export function ImageCompressorTool({ locale }: { locale: Locale }) {
  const isBn = locale === "bn";
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [file, setFile] = useState<File | null>(null);
  const [originalPreview, setOriginalPreview] = useState<string>("");
  const [activePreset, setActivePreset] = useState<string>("teletalk-photo");
  const [targetKb, setTargetKb] = useState<number>(95);
  const [customWidth, setCustomWidth] = useState<string>("300");
  const [customHeight, setCustomHeight] = useState<string>("300");
  const [fitMode, setFitMode] = useState<"contain" | "cover">("cover");
  const [format, setFormat] = useState<"image/jpeg" | "image/webp">("image/jpeg");

  const [processing, setProcessing] = useState(false);
  const [result, setResult] = useState<CompressResult | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    return () => {
      if (originalPreview) URL.revokeObjectURL(originalPreview);
    };
  }, [originalPreview]);

  useEffect(() => {
    return () => {
      if (result?.url) URL.revokeObjectURL(result.url);
    };
  }, [result]);

  function applyPreset(preset: Preset) {
    setActivePreset(preset.id);
    setTargetKb(preset.targetKb);
    setCustomWidth(preset.width ? String(preset.width) : "");
    setCustomHeight(preset.height ? String(preset.height) : "");
    setFitMode(preset.fitMode);
    setFormat(preset.format);
  }

  function onFileSelect(selected: File | undefined) {
    if (!selected) return;
    if (!selected.type.startsWith("image/")) {
      setError(isBn ? "অনুগ্রহ করে একটি বৈধ ছবি নির্বাচন করুন।" : "Please choose a valid image file.");
      return;
    }
    setError(null);
    setFile(selected);
    setOriginalPreview(URL.createObjectURL(selected));
    setResult(null);
  }

  async function runCompression() {
    if (!file) return;
    setProcessing(true);
    setError(null);
    try {
      const w = Number(customWidth) > 0 ? Number(customWidth) : undefined;
      const h = Number(customHeight) > 0 ? Number(customHeight) : undefined;
      const compressed = await compressImageToTargetKb(file, {
        targetKb,
        width: w,
        height: h,
        fitMode,
        format,
      });
      setResult(compressed);
      recordToolUsage("image-compressor", "image-compressor");
    } catch {
      setError(
        isBn
          ? "ছবিটি কম্প্রেস করা যায়নি। অন্য ছবি দিয়ে চেষ্টা করুন।"
          : "Could not compress this image. Please try another file."
      );
    } finally {
      setProcessing(false);
    }
  }

  function downloadOutput() {
    if (!result || !file) return;
    const ext = format === "image/webp" ? "webp" : "jpg";
    const baseName = file.name.replace(/\.[^.]+$/, "");
    const a = document.createElement("a");
    a.href = result.url;
    a.download = `${baseName}-${Math.round(result.sizeBytes / 1024)}kb.${ext}`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
  }

  const savedPercent =
    file && result && file.size > 0
      ? Math.max(0, Math.round((1 - result.sizeBytes / file.size) * 100))
      : 0;

  return (
    <div className="space-y-5">
      {/* Bangladesh Presets Row */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-2.5">
        {PRESETS.map((preset) => {
          const active = activePreset === preset.id;
          return (
            <button
              key={preset.id}
              type="button"
              onClick={() => applyPreset(preset)}
              className={`p-3.5 rounded-xl text-left border transition-colors cursor-pointer ${
                active
                  ? "bg-[#ecfdf5] border-[#0f766e] text-[#065f46]"
                  : "bg-white border-[#e7e5e0] hover:bg-[#faf9f6] text-[#18181b]"
              }`}
            >
              <div className="text-xs sm:text-sm font-bold">{preset.label[locale]}</div>
              <div className="text-[11px] opacity-80 mt-0.5">{preset.sub[locale]}</div>
            </button>
          );
        })}
      </div>

      {/* Main Tool Workspace */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        {/* Upload & Settings */}
        <div className="lg:col-span-6 studio-card rounded-2xl p-5 space-y-4">
          <div
            onClick={() => fileInputRef.current?.click()}
            onDragOver={(e) => e.preventDefault()}
            onDrop={(e) => {
              e.preventDefault();
              onFileSelect(e.dataTransfer.files?.[0]);
            }}
            className="border-2 border-dashed border-[#d6d3cb] hover:border-[#0f766e] rounded-2xl p-6 text-center bg-[#faf9f6] cursor-pointer transition-colors"
          >
            <input
              ref={fileInputRef}
              id="compressor-file-input"
              type="file"
              accept="image/*"
              className="hidden"
              onChange={(e) => onFileSelect(e.target.files?.[0])}
            />
            <ImagePlus className="w-8 h-8 text-[#0f766e] mx-auto" />
            <p className="mt-2 text-sm font-semibold text-[#18181b]">
              {file
                ? file.name
                : isBn
                ? "ছবি নির্বাচন করুন বা এখানে ড্র্যাগ করুন"
                : "Tap to upload or drag & drop a photo"}
            </p>
            <p className="text-xs text-[#71717a] mt-1">
              {file
                ? `${isBn ? "আসল সাইজ" : "Original"}: ${formatNumber(formatKb(file.size), locale)} KB`
                : "JPG, PNG, WebP — 100% private in browser"}
            </p>
          </div>

          <div className="space-y-3 pt-1">
            <div className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-[#71717a]">
              <SlidersHorizontal className="w-3.5 h-3.5" />
              <span>{isBn ? "কাস্টম সেটিংস" : "Custom Settings"}</span>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <label className="text-xs font-semibold text-[#52525b] flex flex-col gap-1">
                <span>{isBn ? "সর্বোচ্চ সাইজ (KB)" : "Target Max (KB)"}</span>
                <input
                  type="number"
                  min={10}
                  max={5000}
                  value={targetKb}
                  onChange={(e) => {
                    setActivePreset("custom");
                    setTargetKb(Math.max(10, Number(e.target.value) || 50));
                  }}
                  className="px-3 py-2 rounded-xl border border-[#d6d3cb] bg-white text-sm text-[#18181b]"
                />
              </label>

              <label className="text-xs font-semibold text-[#52525b] flex flex-col gap-1">
                <span>{isBn ? "ফরম্যাট" : "Format"}</span>
                <select
                  value={format}
                  onChange={(e) => {
                    setActivePreset("custom");
                    setFormat(e.target.value as "image/jpeg" | "image/webp");
                  }}
                  className="px-3 py-2 rounded-xl border border-[#d6d3cb] bg-white text-sm text-[#18181b]"
                >
                  <option value="image/jpeg">JPG (সর্বজনীন)</option>
                  <option value="image/webp">WebP (সবচেয়ে হালকা)</option>
                </select>
              </label>

              <label className="text-xs font-semibold text-[#52525b] flex flex-col gap-1">
                <span>{isBn ? "প্রস্থ / Width (px, ঐচ্ছিক)" : "Width (px, optional)"}</span>
                <input
                  type="number"
                  min={0}
                  max={4000}
                  placeholder={isBn ? "অটো" : "Auto"}
                  value={customWidth}
                  onChange={(e) => {
                    setActivePreset("custom");
                    setCustomWidth(e.target.value);
                  }}
                  className="px-3 py-2 rounded-xl border border-[#d6d3cb] bg-white text-sm text-[#18181b]"
                />
              </label>

              <label className="text-xs font-semibold text-[#52525b] flex flex-col gap-1">
                <span>{isBn ? "উচ্চতা / Height (px, ঐচ্ছিক)" : "Height (px, optional)"}</span>
                <input
                  type="number"
                  min={0}
                  max={4000}
                  placeholder={isBn ? "অটো" : "Auto"}
                  value={customHeight}
                  onChange={(e) => {
                    setActivePreset("custom");
                    setCustomHeight(e.target.value);
                  }}
                  className="px-3 py-2 rounded-xl border border-[#d6d3cb] bg-white text-sm text-[#18181b]"
                />
              </label>
            </div>
          </div>

          {error && (
            <p className="text-xs text-[#9a3412] bg-[#fff7ed] border border-[#fed7aa] px-3 py-2 rounded-lg">
              {error}
            </p>
          )}

          <button
            type="button"
            id="btn-compress-run"
            disabled={!file || processing}
            onClick={runCompression}
            className="w-full btn-primary py-3 rounded-xl text-sm inline-flex items-center justify-center gap-2 cursor-pointer"
          >
            <RefreshCw className={`w-4 h-4 ${processing ? "animate-spin" : ""}`} />
            <span>
              {processing
                ? isBn
                  ? "কম্প্রেস হচ্ছে..."
                  : "Compressing..."
                : isBn
                ? "ছবি কম্প্রেস ও রিসাইজ করুন"
                : "Compress & Resize Photo"}
            </span>
          </button>
        </div>

        {/* Result Preview */}
        <div className="lg:col-span-6 studio-card rounded-2xl p-5 flex flex-col justify-between min-h-[320px]">
          {result ? (
            <div className="space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-[#f3f1ec]">
                <div>
                  <div className="text-xs text-[#71717a]">
                    {isBn ? "নতুন ফাইল সাইজ" : "Compressed Size"}
                  </div>
                  <div className="text-xl font-bold text-[#0f766e]">
                    {formatNumber(formatKb(result.sizeBytes), locale)} KB
                  </div>
                </div>
                <div className="text-right">
                  <div className="text-xs font-semibold text-[#065f46] bg-[#ecfdf5] px-2.5 py-1 rounded-full">
                    {isBn
                      ? `${formatNumber(savedPercent, locale)}% কমেছে`
                      : `${savedPercent}% smaller`}
                  </div>
                  <div className="text-xs text-[#71717a] mt-1">
                    {result.width} × {result.height} px
                  </div>
                </div>
              </div>

              <div className="bg-[#faf9f6] border border-[#e7e5e0] rounded-xl p-3 flex items-center justify-center min-h-[180px]">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={result.url}
                  alt="Compressed preview"
                  className="max-h-56 w-auto object-contain rounded"
                />
              </div>

              <button
                type="button"
                id="btn-download-compressed"
                onClick={downloadOutput}
                className="w-full btn-primary py-3 rounded-xl text-sm inline-flex items-center justify-center gap-2 cursor-pointer"
              >
                <Download className="w-4 h-4" />
                <span>{isBn ? "কম্প্রেসড ছবি ডাউনলোড করুন" : "Download Compressed Photo"}</span>
              </button>
            </div>
          ) : (
            <div className="flex-1 flex flex-col items-center justify-center text-center p-6 text-[#71717a]">
              {originalPreview ? (
                <>
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={originalPreview}
                    alt="Selected original"
                    className="max-h-48 w-auto object-contain rounded-lg border border-[#e7e5e0] mb-3"
                  />
                  <p className="text-xs">
                    {isBn
                      ? "এবার বাম পাশের “ছবি কম্প্রেস ও রিসাইজ করুন” বাটনে ক্লিক করুন।"
                      : "Now click “Compress & Resize Photo” to generate your target KB file."}
                  </p>
                </>
              ) : (
                <p className="text-sm max-w-xs">
                  {isBn
                    ? "ছবি আপলোড করলে এখানে লাইভ প্রিভিউ এবং সঠিক KB ফলাফল দেখাবে।"
                    : "Upload a photo to preview exact pixel dimensions and target KB output here."}
                </p>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
