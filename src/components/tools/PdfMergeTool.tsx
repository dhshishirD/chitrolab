"use client";

import { useRef, useState } from "react";
import { PDFDocument } from "pdf-lib";
import { ArrowDown, ArrowUp, Download, FilePlus2, Trash2 } from "lucide-react";
import { formatNumber, type Locale } from "@/i18n/types";
import { recordToolUsage } from "@/lib/storage/recent";

interface PdfQueueItem {
  id: string;
  file: File;
  pageCount: number;
}

export function PdfMergeTool({ locale }: { locale: Locale }) {
  const isBn = locale === "bn";
  const inputRef = useRef<HTMLInputElement>(null);

  const [items, setItems] = useState<PdfQueueItem[]>([]);
  const [merging, setMerging] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function addFiles(fileList: FileList | null) {
    if (!fileList) return;
    setError(null);
    const added: PdfQueueItem[] = [];

    for (const file of Array.from(fileList)) {
      if (file.type !== "application/pdf" && !file.name.toLowerCase().endsWith(".pdf")) {
        continue;
      }
      try {
        const bytes = await file.arrayBuffer();
        const doc = await PDFDocument.load(bytes, { ignoreEncryption: true });
        added.push({
          id: `${file.name}-${Date.now()}-${Math.random()}`,
          file,
          pageCount: doc.getPageCount(),
        });
      } catch {
        setError(
          isBn
            ? `${file.name} ফাইলটি পড়া যায়নি (পাসওয়ার্ড সুরক্ষিত হতে পারে)।`
            : `Could not read ${file.name} (it may be encrypted).`
        );
      }
    }
    setItems((prev) => [...prev, ...added]);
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

  async function mergeAndDownload() {
    if (items.length < 2) return;
    setMerging(true);
    setError(null);

    try {
      const merged = await PDFDocument.create();
      for (const item of items) {
        const bytes = await item.file.arrayBuffer();
        const src = await PDFDocument.load(bytes);
        const copied = await merged.copyPages(src, src.getPageIndices());
        for (const p of copied) {
          merged.addPage(p);
        }
      }

      const outBytes = await merged.save();
      const blob = new Blob([new Uint8Array(outBytes)], { type: "application/pdf" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = "chitrolab-merged.pdf";
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      setTimeout(() => URL.revokeObjectURL(url), 1500);
      recordToolUsage("pdf-merge", "pdf-merge");
    } catch {
      setError(isBn ? "PDF মার্জ করতে সমস্যা হয়েছে।" : "Failed to merge PDFs.");
    } finally {
      setMerging(false);
    }
  }

  const totalPages = items.reduce((sum, i) => sum + i.pageCount, 0);

  return (
    <div className="studio-card rounded-2xl p-5 space-y-4 max-w-3xl mx-auto">
      <div
        onClick={() => inputRef.current?.click()}
        className="border-2 border-dashed border-[#d6d3cb] hover:border-[#0f766e] rounded-2xl p-6 text-center bg-[#faf9f6] cursor-pointer transition-colors"
      >
        <input
          ref={inputRef}
          id="pdf-merge-input"
          type="file"
          accept="application/pdf"
          multiple
          className="hidden"
          onChange={(e) => addFiles(e.target.files)}
        />
        <FilePlus2 className="w-8 h-8 text-[#0f766e] mx-auto" />
        <p className="mt-2 text-sm font-semibold text-[#18181b]">
          {isBn ? "একাধিক PDF ফাইল যোগ করুন" : "Add Multiple PDF Files"}
        </p>
        <p className="text-xs text-[#71717a] mt-1">
          {isBn ? "১০০% ব্রাউজারে মার্জ হয় — সার্ভারে যায় না" : "Merged locally in browser"}
        </p>
      </div>

      {items.length > 0 && (
        <ul className="space-y-2">
          {items.map((item, idx) => (
            <li
              key={item.id}
              className="p-3 rounded-xl bg-[#faf9f6] border border-[#e7e5e0] flex items-center justify-between gap-3"
            >
              <div className="min-w-0">
                <div className="text-sm font-semibold text-[#18181b] truncate">
                  {formatNumber(idx + 1, locale)}. {item.file.name}
                </div>
                <div className="text-xs text-[#71717a]">
                  {formatNumber(item.pageCount, locale)} {isBn ? "পৃষ্ঠা" : "pages"}
                </div>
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
                  onClick={() => setItems(items.filter((x) => x.id !== item.id))}
                  className="p-1.5 rounded-lg border border-[#fed7aa] text-[#9a3412] bg-white cursor-pointer"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            </li>
          ))}
        </ul>
      )}

      {error && (
        <p className="text-xs text-[#9a3412] bg-[#fff7ed] border border-[#fed7aa] px-3 py-2 rounded-lg">
          {error}
        </p>
      )}

      <button
        type="button"
        id="btn-merge-pdfs"
        disabled={items.length < 2 || merging}
        onClick={mergeAndDownload}
        className="w-full btn-primary py-3 rounded-xl text-sm inline-flex items-center justify-center gap-2 cursor-pointer"
      >
        <Download className="w-4 h-4" />
        <span>
          {merging
            ? isBn
              ? "মার্জ হচ্ছে..."
              : "Merging..."
            : isBn
            ? `সব PDF মার্জ করে ডাউনলোড (${formatNumber(totalPages, locale)} পৃষ্ঠা)`
            : `Merge & Download PDF (${totalPages} pages)`}
        </span>
      </button>
    </div>
  );
}
