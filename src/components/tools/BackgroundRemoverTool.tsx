"use client";

import { useEffect, useRef, useState } from "react";
import { Download, Eraser, ImagePlus, Sparkles } from "lucide-react";
import { formatNumber, type Locale } from "@/i18n/types";
import { recordToolUsage } from "@/lib/storage/recent";

const BACKDROP_OPTIONS = [
  { id: "transparent", label: { bn: "স্বচ্ছ (PNG)", en: "Transparent" }, color: "transparent" },
  { id: "white", label: { bn: "সাদা (পাসপোর্ট)", en: "White" }, color: "#ffffff" },
  { id: "sky", label: { bn: "হালকা নীল", en: "Sky Blue" }, color: "#dbeafe" },
  { id: "studio", label: { bn: "স্টুডিও নীল", en: "Studio Blue" }, color: "#2563eb" },
];

async function downscaleForMobileSafety(file: File, maxDim = 1600): Promise<Blob> {
  const url = URL.createObjectURL(file);
  try {
    const img = new Image();
    img.src = url;
    await new Promise<void>((resolve, reject) => {
      img.onload = () => resolve();
      img.onerror = () => reject(new Error("Image load failed"));
    });

    if (img.naturalWidth <= maxDim && img.naturalHeight <= maxDim) {
      return file;
    }

    const ratio = Math.min(maxDim / img.naturalWidth, maxDim / img.naturalHeight);
    const w = Math.round(img.naturalWidth * ratio);
    const h = Math.round(img.naturalHeight * ratio);
    const canvas = document.createElement("canvas");
    canvas.width = w;
    canvas.height = h;
    const ctx = canvas.getContext("2d");
    if (!ctx) return file;
    ctx.drawImage(img, 0, 0, w, h);

    const blob = await new Promise<Blob | null>((res) =>
      canvas.toBlob(res, "image/png", 0.95)
    );
    canvas.width = 0;
    canvas.height = 0;
    return blob || file;
  } finally {
    URL.revokeObjectURL(url);
  }
}

export function BackgroundRemoverTool({ locale }: { locale: Locale }) {
  const isBn = locale === "bn";
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [file, setFile] = useState<File | null>(null);
  const [originalUrl, setOriginalUrl] = useState<string>("");
  const [cutoutUrl, setCutoutUrl] = useState<string>("");
  const [backdrop, setBackdrop] = useState<string>("transparent");
  const [customColor, setCustomColor] = useState<string>("#0f766e");

  const [processing, setProcessing] = useState(false);
  const [progressText, setProgressText] = useState<string>("");
  const [progressPct, setProgressPct] = useState<number>(0);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    return () => {
      if (originalUrl) URL.revokeObjectURL(originalUrl);
    };
  }, [originalUrl]);

  useEffect(() => {
    return () => {
      if (cutoutUrl) URL.revokeObjectURL(cutoutUrl);
    };
  }, [cutoutUrl]);

  function onFileSelect(selected: File | undefined) {
    if (!selected) return;
    if (!selected.type.startsWith("image/")) {
      setError(isBn ? "অনুগ্রহ করে একটি বৈধ ছবি দিন।" : "Please select a valid image.");
      return;
    }
    setError(null);
    setFile(selected);
    setOriginalUrl(URL.createObjectURL(selected));
    setCutoutUrl("");
    setProgressPct(0);
    setProgressText("");
  }

  async function runRemoval() {
    if (!file) return;
    setProcessing(true);
    setError(null);
    setProgressPct(8);
    setProgressText(
      isBn ? "ছবি প্রস্তুত করা হচ্ছে..." : "Preparing image..."
    );

    try {
      const mem = (navigator as { deviceMemory?: number }).deviceMemory;
      const isMobile = typeof window !== "undefined" && window.matchMedia?.("(pointer: coarse)").matches;
      const maxDim = (mem && mem <= 4) || isMobile ? 1280 : 1600;
      const safeInput = await downscaleForMobileSafety(file, maxDim);
      setProgressText(
        isBn
          ? "ব্রাউজার AI মডেল লোড হচ্ছে (প্রথমবার ~৪০MB, পরে অফলাইন ক্যাশ থেকে চলবে)..."
          : "Loading in-browser AI model (~40MB first time, cached afterwards)..."
      );

      const { removeBackground } = await import("@imgly/background-removal");
      const resultBlob = await removeBackground(safeInput, {
        model: "isnet_quint8",
        output: { format: "image/png", quality: 0.95 },
        progress: (key: string, current: number, total: number) => {
          if (total > 0) {
            const pct = Math.min(98, Math.max(10, Math.round((current / total) * 100)));
            setProgressPct(pct);
            if (key.includes("fetch")) {
              setProgressText(
                isBn
                  ? `AI মডেল ডাউনলোড হচ্ছে (${formatNumber(pct, locale)}%)...`
                  : `Downloading AI model (${pct}%)...`
              );
            } else {
              setProgressText(
                isBn
                  ? `ব্যাকগ্রাউন্ড আলাদা করা হচ্ছে (${formatNumber(pct, locale)}%)...`
                  : `Removing background (${pct}%)...`
              );
            }
          }
        },
      });

      setCutoutUrl(URL.createObjectURL(resultBlob));
      setProgressPct(100);
      setProgressText(isBn ? "সম্পন্ন হয়েছে!" : "Completed!");
      recordToolUsage("background-remover", "background-remover");
    } catch (err) {
      console.error(err);
      setError(
        isBn
          ? "ব্যাকগ্রাউন্ড রিমুভ করা যায়নি। ইন্টারনেট সংযোগ বা অন্য ছবি দিয়ে আবার চেষ্টা করুন।"
          : "Could not remove background. Please check connection or try another image."
      );
    } finally {
      setProcessing(false);
    }
  }

  async function downloadResult() {
    if (!cutoutUrl || !file) return;
    const base = file.name.replace(/\.[^.]+$/, "");

    if (backdrop === "transparent") {
      const a = document.createElement("a");
      a.href = cutoutUrl;
      a.download = `${base}-nobg.png`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      return;
    }

    // Composite onto selected solid color backdrop
    const img = new Image();
    img.src = cutoutUrl;
    await new Promise<void>((res) => {
      img.onload = () => res();
    });

    const canvas = document.createElement("canvas");
    canvas.width = img.naturalWidth;
    canvas.height = img.naturalHeight;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    ctx.fillStyle = backdrop === "custom" ? customColor : backdrop;
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.drawImage(img, 0, 0);

    const out = canvas.toDataURL("image/png");
    canvas.width = 0;
    canvas.height = 0;

    const a = document.createElement("a");
    a.href = out;
    a.download = `${base}-backdrop.png`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
  }

  const activeBgColor =
    backdrop === "custom" ? customColor : backdrop;

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
      {/* Left: Upload & Action */}
      <div className="lg:col-span-5 studio-card rounded-2xl p-5 space-y-4">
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
            id="bg-file-input"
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
              ? "ছবি আপলোড করুন বা ড্র্যাগ করুন"
              : "Upload or drag & drop a photo"}
          </p>
          <p className="text-xs text-[#71717a] mt-1">
            {isBn
              ? "পোর্ট্রেট, প্রোডাক্ট বা লোগো · ১০০% আপনার ব্রাউজারে"
              : "Portraits, products, or logos · 100% in your browser"}
          </p>
        </div>

        <button
          type="button"
          id="btn-remove-bg"
          disabled={!file || processing}
          onClick={runRemoval}
          className="w-full btn-primary py-3 rounded-xl text-sm inline-flex items-center justify-center gap-2 cursor-pointer"
        >
          <Eraser className="w-4 h-4" />
          <span>
            {processing
              ? isBn
                ? "প্রসেস হচ্ছে..."
                : "Processing..."
              : isBn
              ? "ব্যাকগ্রাউন্ড রিমুভ করুন (ফ্রি)"
              : "Remove Background (Free)"}
          </span>
        </button>

        {(processing || progressPct > 0) && (
          <div className="space-y-1.5">
            <div className="w-full h-2 rounded-full bg-[#f3f1ec] overflow-hidden">
              <div
                className="h-full bg-[#0f766e] transition-all duration-200"
                style={{ width: `${progressPct}%` }}
              />
            </div>
            <p className="text-xs text-[#52525b]">{progressText}</p>
          </div>
        )}

        {error && (
          <div className="text-xs text-[#9a3412] bg-[#fff7ed] border border-[#fed7aa] px-3 py-2 rounded-lg flex items-center justify-between gap-2">
            <span>{error}</span>
            {file && !processing && (
              <button
                type="button"
                onClick={runRemoval}
                className="shrink-0 font-semibold underline hover:no-underline cursor-pointer"
              >
                {isBn ? "আবার চেষ্টা করুন" : "Retry"}
              </button>
            )}
          </div>
        )}

        {/* Backdrop Color Selector */}
        {cutoutUrl && (
          <div className="pt-3 border-t border-[#f3f1ec] space-y-2.5">
            <div className="text-xs font-semibold text-[#52525b]">
              {isBn ? "নতুন ব্যাকগ্রাউন্ড বেছে নিন:" : "Choose Backdrop:"}
            </div>
            <div className="flex flex-wrap gap-2">
              {BACKDROP_OPTIONS.map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => setBackdrop(opt.color)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-medium border cursor-pointer ${
                    backdrop === opt.color
                      ? "bg-[#ecfdf5] border-[#0f766e] text-[#065f46]"
                      : "bg-white border-[#e7e5e0] text-[#18181b]"
                  }`}
                >
                  {opt.label[locale]}
                </button>
              ))}
              <label className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg border border-[#e7e5e0] bg-white text-xs cursor-pointer">
                <span>{isBn ? "কাস্টম" : "Custom"}</span>
                <input
                  type="color"
                  value={customColor}
                  onChange={(e) => {
                    setCustomColor(e.target.value);
                    setBackdrop("custom");
                  }}
                  className="w-5 h-5 rounded cursor-pointer border-0"
                />
              </label>
            </div>
          </div>
        )}
      </div>

      {/* Right: Checkerboard Preview & Download */}
      <div className="lg:col-span-7 studio-card rounded-2xl p-5 flex flex-col justify-between min-h-[340px]">
        {cutoutUrl ? (
          <div className="space-y-4">
            <div
              className="rounded-xl border border-[#e7e5e0] p-4 flex items-center justify-center min-h-[260px]"
              style={
                activeBgColor === "transparent"
                  ? {
                      backgroundImage:
                        "linear-gradient(45deg, #e5e7eb 25%, transparent 25%), linear-gradient(-45deg, #e5e7eb 25%, transparent 25%), linear-gradient(45deg, transparent 75%, #e5e7eb 75%), linear-gradient(-45deg, transparent 75%, #e5e7eb 75%)",
                      backgroundSize: "20px 20px",
                      backgroundPosition: "0 0, 0 10px, 10px -10px, -10px 0px",
                    }
                  : { backgroundColor: activeBgColor }
              }
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={cutoutUrl}
                alt="Background removed preview"
                className="max-h-72 w-auto object-contain"
              />
            </div>

            <button
              type="button"
              id="btn-download-nobg"
              onClick={downloadResult}
              className="w-full btn-primary py-3 rounded-xl text-sm inline-flex items-center justify-center gap-2 cursor-pointer"
            >
              <Download className="w-4 h-4" />
              <span>
                {isBn
                  ? "HD PNG ডাউনলোড করুন (ওয়াটারমার্ক নেই)"
                  : "Download HD PNG (No Watermark)"}
              </span>
            </button>
          </div>
        ) : (
          <div className="flex-1 flex flex-col items-center justify-center text-center p-6 text-[#71717a]">
            {originalUrl ? (
              <>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={originalUrl}
                  alt="Original upload"
                  className="max-h-56 w-auto object-contain rounded-lg border border-[#e7e5e0] mb-3"
                />
                <p className="text-xs">
                  {isBn
                    ? "এবার বাম পাশের “ব্যাকগ্রাউন্ড রিমুভ করুন” বাটনে ক্লিক করুন।"
                    : "Click “Remove Background” on the left to start."}
                </p>
              </>
            ) : (
              <>
                <Sparkles className="w-8 h-8 text-[#d6d3cb] mb-2" />
                <p className="text-sm max-w-sm">
                  {isBn
                    ? "ছবি আপলোড করলে এখানে স্বচ্ছ (Transparent) প্রিভিউ এবং পাসপোর্ট সাদা/নীল ব্যাকগ্রাউন্ড অপশন পাবেন।"
                    : "Upload any photo to preview transparent cutout and one-tap white/blue backdrops."}
                </p>
              </>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
