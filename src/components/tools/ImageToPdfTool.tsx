"use client";

import { useRef, useState } from "react";
import { PDFDocument } from "pdf-lib";
import { ArrowDown, ArrowUp, Download, ImagePlus, Trash2 } from "lucide-react";
import { formatNumber, type Locale } from "@/i18n/types";
import { recordToolUsage } from "@/lib/storage/recent";

interface ImageQueueItem {
  id: string;
  file: File;
  previewUrl: string;
}

export function ImageToPdfTool({ locale }: { locale: Locale }) {
  const isBn = locale === "bn";
  const inputRef = useRef<HTMLInputElement>(null);

  const [items, setItems] = useState<ImageQueueItem[]>([]);
  const [pageSize, setPageSize] = useState<"a4" | "fit">("a4");
  const [creating, setCreating] = useState(false);

  function addImages(fileList: FileList | null) {
    if (!fileList) return;
    const next: ImageQueueItem[] = [];
    for (const file of Array.from(fileList)) {
      if (!file.type.startsWith("image/")) continue;
      next.push({
        id: `${file.name}-${Date.now()}-${Math.random()}`,
        file,
        previewUrl: URL.createObjectURL(file),
      });
    }
    setItems((prev) => [...prev, ...next]);
    if (inputRef.current) inputRef.current.value = "";
  }

  function move(idx: number, dir: -1 | 1) {
    const target = idx + dir;
    if (target < 0 || target >= items.length) return;
    const next = [...items];
    const [item] = next.splice(idx, 1);
    next.splice(target, 0, item);
    setItems(next);
  }

  async function buildPdf() {
    if (items.length === 0) return;
    setCreating(true);
    try {
      const pdf = await PDFDocument.create();
      const A4_W = 595.28;
      const A4_H = 841.89;
      const MARGIN = 24;

      for (const item of items) {
        const bytes = await item.file.arrayBuffer();
        const isPng = item.file.type === "image/png";
        const embedded = isPng ? await pdf.embedPng(bytes) : await pdf.embedJpg(bytes);

        if (pageSize === "fit") {
          const page = pdf.addPage([embedded.width, embedded.height]);
          page.drawImage(embedded, {
            x: 0,
            y: 0,
            width: embedded.width,
            height: embedded.height,
          });
        } else {
          const page = pdf.addPage([A4_W, A4_H]);
          const scale = Math.min(
            (A4_W - MARGIN * 2) / embedded.width,
            (A4_H - MARGIN * 2) / embedded.height
          );
          const w = embedded.width * scale;
          const h = embedded.height * scale;
          page.drawImage(embedded, {
            x: (A4_W - w) / 2,
            y: (A4_H - h) / 2,
            width: w,
            height: h,
          });
        }
      }

      const out = await pdf.save();
      const blob = new Blob([new Uint8Array(out)], { type: "application/pdf" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = "chitrolab-images.pdf";
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      setTimeout(() => URL.revokeObjectURL(url), 1500);
      recordToolUsage("image-to-pdf", "image-to-pdf");
    } finally {
      setCreating(false);
    }
  }

  return (
    <div className="studio-card rounded-2xl p-5 space-y-4 max-w-3xl mx-auto">
      <div
        onClick={() => inputRef.current?.click()}
        className="border-2 border-dashed border-[#d6d3cb] hover:border-[#0f766e] rounded-2xl p-6 text-center bg-[#faf9f6] cursor-pointer transition-colors"
      >
        <input
          ref={inputRef}
          id="img-to-pdf-input"
          type="file"
          accept="image/jpeg,image/png"
          multiple
          className="hidden"
          onChange={(e) => addImages(e.target.files)}
        />
        <ImagePlus className="w-8 h-8 text-[#0f766e] mx-auto" />
        <p className="mt-2 text-sm font-semibold text-[#18181b]">
          {isBn ? "একাধিক ছবি (JPG/PNG) যোগ করুন" : "Add Multiple Images (JPG/PNG)"}
        </p>
      </div>

      {items.length > 0 && (
        <>
          <div className="flex items-center gap-2">
            <span className="text-xs font-semibold text-[#52525b]">
              {isBn ? "পৃষ্ঠার মাপ:" : "Page Size:"}
            </span>
            <button
              type="button"
              onClick={() => setPageSize("a4")}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium cursor-pointer ${
                pageSize === "a4"
                  ? "bg-[#18181b] text-white"
                  : "bg-[#faf9f6] border border-[#e7e5e0]"
              }`}
            >
              A4
            </button>
            <button
              type="button"
              onClick={() => setPageSize("fit")}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium cursor-pointer ${
                pageSize === "fit"
                  ? "bg-[#18181b] text-white"
                  : "bg-[#faf9f6] border border-[#e7e5e0]"
              }`}
            >
              {isBn ? "ছবির মাপ অনুযায়ী" : "Fit to Image"}
            </button>
          </div>

          <ul className="space-y-2">
            {items.map((item, idx) => (
              <li
                key={item.id}
                className="p-2.5 rounded-xl bg-[#faf9f6] border border-[#e7e5e0] flex items-center justify-between gap-3"
              >
                <div className="flex items-center gap-3 min-w-0">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={item.previewUrl}
                    alt={item.file.name}
                    className="w-12 h-12 rounded-lg object-cover border border-[#e7e5e0] shrink-0"
                  />
                  <span className="text-xs sm:text-sm font-medium text-[#18181b] truncate">
                    {formatNumber(idx + 1, locale)}. {item.file.name}
                  </span>
                </div>
                <div className="flex items-center gap-1 shrink-0">
                  <button
                    type="button"
                    onClick={() => move(idx, -1)}
                    disabled={idx === 0}
                    className="p-1.5 rounded-lg border border-[#e7e5e0] bg-white disabled:opacity-40 cursor-pointer"
                  >
                    <ArrowUp className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => move(idx, 1)}
                    disabled={idx === items.length - 1}
                    className="p-1.5 rounded-lg border border-[#e7e5e0] bg-white disabled:opacity-40 cursor-pointer"
                  >
                    <ArrowDown className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      URL.revokeObjectURL(item.previewUrl);
                      setItems(items.filter((x) => x.id !== item.id));
                    }}
                    className="p-1.5 rounded-lg border border-[#fed7aa] text-[#9a3412] bg-white cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </li>
            ))}
          </ul>
        </>
      )}

      <button
        type="button"
        id="btn-build-img-pdf"
        disabled={items.length === 0 || creating}
        onClick={buildPdf}
        className="w-full btn-primary py-3 rounded-xl text-sm inline-flex items-center justify-center gap-2 cursor-pointer"
      >
        <Download className="w-4 h-4" />
        <span>
          {creating
            ? isBn
              ? "PDF তৈরি হচ্ছে..."
              : "Creating PDF..."
            : isBn
            ? `PDF ডাউনলোড করুন (${formatNumber(items.length, locale)}টি ছবি)`
            : `Download PDF (${items.length} images)`}
        </span>
      </button>
    </div>
  );
}
