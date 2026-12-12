"use client";

import { useRef, useState } from "react";
import { PDFDocument } from "pdf-lib";
import { Download, Scissors } from "lucide-react";
import { formatNumber, type Locale } from "@/i18n/types";
import { recordToolUsage } from "@/lib/storage/recent";

function parsePageRanges(input: string, maxPage: number): number[] {
  const result = new Set<number>();
  for (const part of input.split(",")) {
    const trimmed = part.trim();
    if (!trimmed) continue;
    if (trimmed.includes("-")) {
      const [aStr, bStr] = trimmed.split("-");
      const a = Math.max(1, Math.min(maxPage, Number(aStr) || 1));
      const b = Math.max(1, Math.min(maxPage, Number(bStr) || maxPage));
      const start = Math.min(a, b);
      const end = Math.max(a, b);
      for (let p = start; p <= end; p++) result.add(p - 1);
    } else {
      const p = Number(trimmed);
      if (p >= 1 && p <= maxPage) result.add(p - 1);
    }
  }
  return Array.from(result).sort((a, b) => a - b);
}

export function PdfSplitTool({ locale }: { locale: Locale }) {
  const isBn = locale === "bn";
  const inputRef = useRef<HTMLInputElement>(null);

  const [file, setFile] = useState<File | null>(null);
  const [pageCount, setPageCount] = useState<number>(0);
  const [rangeText, setRangeText] = useState<string>("1");
  const [processing, setProcessing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function onFileSelect(selected: File | undefined) {
    if (!selected) return;
    setError(null);
    try {
      const bytes = await selected.arrayBuffer();
      const doc = await PDFDocument.load(bytes);
      const count = doc.getPageCount();
      setFile(selected);
      setPageCount(count);
      setRangeText(count > 1 ? `1-${Math.min(2, count)}` : "1");
    } catch {
      setError(
        isBn
          ? "PDF ফাইলটি লোড করা যায়নি। পাসওয়ার্ড-মুক্ত PDF দিন।"
          : "Could not open PDF. Make sure it is not password-protected."
      );
    }
  }

  async function splitAndDownload() {
    if (!file || pageCount === 0) return;
    const indices = parsePageRanges(rangeText, pageCount);
    if (indices.length === 0) {
      setError(isBn ? "সঠিক পৃষ্ঠা নম্বর লিখুন (যেমন: 1-3, 5)" : "Enter valid page numbers (e.g., 1-3, 5)");
      return;
    }

    setProcessing(true);
    setError(null);
    try {
      const bytes = await file.arrayBuffer();
      const src = await PDFDocument.load(bytes);
      const out = await PDFDocument.create();
      const pages = await out.copyPages(src, indices);
      for (const p of pages) out.addPage(p);

      const outBytes = await out.save();
      const blob = new Blob([new Uint8Array(outBytes)], { type: "application/pdf" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `chitrolab-split-${file.name}`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      setTimeout(() => URL.revokeObjectURL(url), 1500);
      recordToolUsage("pdf-split", "pdf-split");
    } catch {
      setError(isBn ? "PDF স্প্লিট করা যায়নি।" : "Failed to split PDF.");
    } finally {
      setProcessing(false);
    }
  }

  return (
    <div className="studio-card rounded-2xl p-5 space-y-4 max-w-2xl mx-auto">
      <div
        onClick={() => inputRef.current?.click()}
        className="border-2 border-dashed border-[#d6d3cb] hover:border-[#0f766e] rounded-2xl p-6 text-center bg-[#faf9f6] cursor-pointer transition-colors"
      >
        <input
          ref={inputRef}
          id="pdf-split-input"
          type="file"
          accept="application/pdf"
          className="hidden"
          onChange={(e) => onFileSelect(e.target.files?.[0])}
        />
        <Scissors className="w-8 h-8 text-[#0f766e] mx-auto" />
        <p className="mt-2 text-sm font-semibold text-[#18181b]">
          {file ? file.name : isBn ? "একটি PDF ফাইল আপলোড করুন" : "Upload a PDF File"}
        </p>
        {pageCount > 0 && (
          <p className="text-xs text-[#0f766e] font-semibold mt-1">
            {isBn
              ? `মোট পৃষ্ঠা: ${formatNumber(pageCount, locale)}`
              : `Total pages: ${pageCount}`}
          </p>
        )}
      </div>

      {pageCount > 0 && (
        <div>
          <label htmlFor="pdf-range-input" className="block text-xs font-semibold text-[#52525b] mb-1.5">
            {isBn
              ? "কোন কোন পৃষ্ঠা আলাদা করতে চান? (যেমন: 1-3, 5)"
              : "Pages to extract (e.g., 1-3, 5)"}
          </label>
          <input
            id="pdf-range-input"
            type="text"
            value={rangeText}
            onChange={(e) => setRangeText(e.target.value)}
            className="w-full px-3.5 py-2.5 rounded-xl border border-[#d6d3cb] bg-[#faf9f6] text-sm font-mono"
          />
        </div>
      )}

      {error && (
        <p className="text-xs text-[#9a3412] bg-[#fff7ed] border border-[#fed7aa] px-3 py-2 rounded-lg">
          {error}
        </p>
      )}

      <button
        type="button"
        id="btn-split-pdf"
        disabled={!file || processing}
        onClick={splitAndDownload}
        className="w-full btn-primary py-3 rounded-xl text-sm inline-flex items-center justify-center gap-2 cursor-pointer"
      >
        <Download className="w-4 h-4" />
        <span>
          {processing
            ? isBn
              ? "তৈরি হচ্ছে..."
              : "Extracting..."
            : isBn
            ? "নির্বাচিত পৃষ্ঠা PDF ডাউনলোড করুন"
            : "Extract & Download PDF"}
        </span>
      </button>
    </div>
  );
}
