"use client";

import { useEffect, useRef, useState } from "react";
import { Download, ImagePlus, PenTool } from "lucide-react";
import type { Locale } from "@/i18n/types";
import { recordToolUsage } from "@/lib/storage/recent";

type InkMode = "original" | "black" | "blue";
type OutputPreset = "teletalk-300x80" | "transparent-auto";

export function SignatureCleanerTool({ locale }: { locale: Locale }) {
  const isBn = locale === "bn";
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [imgObj, setImgObj] = useState<HTMLImageElement | null>(null);
  const [threshold, setThreshold] = useState<number>(175);
  const [inkMode, setInkMode] = useState<InkMode>("black");
  const [preset, setPreset] = useState<OutputPreset>("teletalk-300x80");
  const [previewUrl, setPreviewUrl] = useState<string>("");

  function handleFile(file: File | undefined) {
    if (!file || !file.type.startsWith("image/")) return;
    const url = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      URL.revokeObjectURL(url);
      setImgObj(img);
    };
    img.src = url;
  }

  useEffect(() => {
    if (!imgObj) return;

    // Step 1: Draw to working canvas (cap at 1400px for mobile speed)
    const maxDim = 1400;
    const scale = Math.min(1, maxDim / Math.max(imgObj.naturalWidth, imgObj.naturalHeight));
    const w = Math.max(1, Math.round(imgObj.naturalWidth * scale));
    const h = Math.max(1, Math.round(imgObj.naturalHeight * scale));

    const workCanvas = document.createElement("canvas");
    workCanvas.width = w;
    workCanvas.height = h;
    const ctx = workCanvas.getContext("2d");
    if (!ctx) return;

    ctx.drawImage(imgObj, 0, 0, w, h);
    const imgData = ctx.getImageData(0, 0, w, h);
    const data = imgData.data;

    let minX = w;
    let minY = h;
    let maxX = 0;
    let maxY = 0;

    for (let y = 0; y < h; y++) {
      for (let x = 0; x < w; x++) {
        const idx = (y * w + x) * 4;
        const r = data[idx];
        const g = data[idx + 1];
        const b = data[idx + 2];
        const lum = 0.299 * r + 0.587 * g + 0.114 * b;

        if (lum > threshold) {
          data[idx + 3] = 0; // Transparent background
        } else {
          // Smooth anti-aliased ink alpha
          const alpha = Math.min(255, Math.max(60, Math.round(((threshold - lum) / threshold) * 320)));
          data[idx + 3] = alpha;
          if (inkMode === "black") {
            data[idx] = 17;
            data[idx + 1] = 24;
            data[idx + 2] = 39;
          } else if (inkMode === "blue") {
            data[idx] = 29;
            data[idx + 1] = 78;
            data[idx + 2] = 216;
          }

          if (x < minX) minX = x;
          if (x > maxX) maxX = x;
          if (y < minY) minY = y;
          if (y > maxY) maxY = y;
        }
      }
    }

    ctx.putImageData(imgData, 0, 0);

    // Fallback if threshold removed everything
    if (maxX <= minX || maxY <= minY) {
      minX = 0;
      minY = 0;
      maxX = w - 1;
      maxY = h - 1;
    }

    const cropW = maxX - minX + 1;
    const cropH = maxY - minY + 1;

    const outCanvas = document.createElement("canvas");
    if (preset === "teletalk-300x80") {
      outCanvas.width = 300;
      outCanvas.height = 80;
      const oCtx = outCanvas.getContext("2d");
      if (oCtx) {
        oCtx.fillStyle = "#ffffff";
        oCtx.fillRect(0, 0, 300, 80);
        const pad = 6;
        const fit = Math.min((300 - pad * 2) / cropW, (80 - pad * 2) / cropH);
        const dw = cropW * fit;
        const dh = cropH * fit;
        oCtx.drawImage(
          workCanvas,
          minX,
          minY,
          cropW,
          cropH,
          (300 - dw) / 2,
          (80 - dh) / 2,
          dw,
          dh
        );
      }
    } else {
      const pad = 16;
      outCanvas.width = cropW + pad * 2;
      outCanvas.height = cropH + pad * 2;
      const oCtx = outCanvas.getContext("2d");
      if (oCtx) {
        oCtx.drawImage(workCanvas, minX, minY, cropW, cropH, pad, pad, cropW, cropH);
      }
    }

    setPreviewUrl(
      outCanvas.toDataURL(preset === "teletalk-300x80" ? "image/jpeg" : "image/png", 0.92)
    );

    workCanvas.width = 0;
    workCanvas.height = 0;
    outCanvas.width = 0;
    outCanvas.height = 0;
  }, [imgObj, threshold, inkMode, preset]);

  function downloadSignature() {
    if (!previewUrl) return;
    recordToolUsage("signature-cleaner", "signature-cleaner");
    const a = document.createElement("a");
    a.href = previewUrl;
    a.download =
      preset === "teletalk-300x80"
        ? "chitrolab-signature-300x80.jpg"
        : "chitrolab-signature-transparent.png";
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
  }

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
      <div className="lg:col-span-5 studio-card rounded-2xl p-5 space-y-4">
        <div
          onClick={() => fileInputRef.current?.click()}
          className="border-2 border-dashed border-[#d6d3cb] hover:border-[#0f766e] rounded-2xl p-6 text-center bg-[#faf9f6] cursor-pointer transition-colors"
        >
          <input
            ref={fileInputRef}
            id="sig-file-input"
            type="file"
            accept="image/*"
            className="hidden"
            onChange={(e) => handleFile(e.target.files?.[0])}
          />
          <ImagePlus className="w-8 h-8 text-[#0f766e] mx-auto" />
          <p className="mt-2 text-sm font-semibold text-[#18181b]">
            {imgObj
              ? isBn
                ? "অন্য স্বাক্ষর ছবি দিন"
                : "Replace Signature Photo"
              : isBn
              ? "সাদা কাগজে স্বাক্ষরের ছবি আপলোড করুন"
              : "Upload Photo of Signature on Paper"}
          </p>
        </div>

        <div className="space-y-3">
          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() => setPreset("teletalk-300x80")}
              className={`p-2.5 rounded-xl text-xs font-semibold border text-left cursor-pointer ${
                preset === "teletalk-300x80"
                  ? "bg-[#ecfdf5] border-[#0f766e] text-[#065f46]"
                  : "bg-white border-[#e7e5e0] text-[#18181b]"
              }`}
            >
              <div>{isBn ? "টেলিটক / BCS" : "Teletalk / BCS"}</div>
              <div className="text-[11px] opacity-80">300×80 px · JPG</div>
            </button>
            <button
              type="button"
              onClick={() => setPreset("transparent-auto")}
              className={`p-2.5 rounded-xl text-xs font-semibold border text-left cursor-pointer ${
                preset === "transparent-auto"
                  ? "bg-[#ecfdf5] border-[#0f766e] text-[#065f46]"
                  : "bg-white border-[#e7e5e0] text-[#18181b]"
              }`}
            >
              <div>{isBn ? "স্বচ্ছ PNG" : "Transparent PNG"}</div>
              <div className="text-[11px] opacity-80">
                {isBn ? "ডকুমেন্টের জন্য" : "For PDF/Docs"}
              </div>
            </button>
          </div>

          <label className="block text-xs font-semibold text-[#52525b]">
            <span className="flex justify-between mb-1">
              <span>{isBn ? "কাগজের দাগ পরিষ্কার (Threshold)" : "Paper Cleanup Threshold"}</span>
              <span>{threshold}</span>
            </span>
            <input
              type="range"
              min={80}
              max={235}
              value={threshold}
              onChange={(e) => setThreshold(Number(e.target.value))}
              className="w-full accent-[#0f766e]"
            />
          </label>

          <div>
            <span className="block text-xs font-semibold text-[#52525b] mb-1.5">
              {isBn ? "কালির রঙ" : "Ink Color"}
            </span>
            <div className="grid grid-cols-3 gap-2">
              {(
                [
                  { id: "black", label: isBn ? "গাঢ় কালো" : "Pure Black" },
                  { id: "blue", label: isBn ? "কলম নীল" : "Pen Blue" },
                  { id: "original", label: isBn ? "আসল রঙ" : "Original" },
                ] as const
              ).map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => setInkMode(opt.id)}
                  className={`py-2 rounded-xl text-xs font-medium border cursor-pointer ${
                    inkMode === opt.id
                      ? "bg-[#18181b] text-white border-[#18181b]"
                      : "bg-white border-[#e7e5e0] text-[#52525b]"
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>

      <div className="lg:col-span-7 studio-card rounded-2xl p-5 flex flex-col justify-between min-h-[280px]">
        {previewUrl ? (
          <div className="space-y-4">
            <div
              className="rounded-xl border border-[#e7e5e0] p-6 flex items-center justify-center min-h-[180px]"
              style={
                preset === "transparent-auto"
                  ? {
                      backgroundImage:
                        "linear-gradient(45deg, #e5e7eb 25%, transparent 25%), linear-gradient(-45deg, #e5e7eb 25%, transparent 25%), linear-gradient(45deg, transparent 75%, #e5e7eb 75%), linear-gradient(-45deg, transparent 75%, #e5e7eb 75%)",
                      backgroundSize: "16px 16px",
                      backgroundPosition: "0 0, 0 8px, 8px -8px, -8px 0px",
                    }
                  : { backgroundColor: "#ffffff" }
              }
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={previewUrl}
                alt="Cleaned signature preview"
                className="max-h-40 w-auto object-contain border border-dashed border-[#d6d3cb]"
              />
            </div>

            <button
              type="button"
              id="btn-download-signature"
              onClick={downloadSignature}
              className="w-full btn-primary py-3 rounded-xl text-sm inline-flex items-center justify-center gap-2 cursor-pointer"
            >
              <Download className="w-4 h-4" />
              <span>
                {preset === "teletalk-300x80"
                  ? isBn
                    ? "300×80 স্বাক্ষর ডাউনলোড (JPG)"
                    : "Download 300×80 Signature (JPG)"
                  : isBn
                  ? "স্বচ্ছ স্বাক্ষর ডাউনলোড (PNG)"
                  : "Download Transparent Signature (PNG)"}
              </span>
            </button>
          </div>
        ) : (
          <div className="flex-1 flex flex-col items-center justify-center text-center p-6 text-[#71717a]">
            <PenTool className="w-8 h-8 text-[#d6d3cb] mb-2" />
            <p className="text-sm max-w-sm">
              {isBn
                ? "সাদা কাগজে স্বাক্ষর করে ছবি তুলে আপলোড করুন—পেছনের কাগজের দাগ সরে গিয়ে 300×80 px বা স্বচ্ছ PNG তৈরি হবে।"
                : "Upload a photo of your signature on paper to remove paper shadows and export 300×80 px or transparent PNG."}
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
