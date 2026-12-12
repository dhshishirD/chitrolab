"use client";

import { useState } from "react";
import { ArrowDownUp, ArrowLeftRight, Check, Copy, Sparkles, Trash2 } from "lucide-react";
import { bijoyToUnicode, unicodeToBijoy } from "@/lib/bijoy/converter";
import { formatNumber, type Locale } from "@/i18n/types";
import { recordToolUsage } from "@/lib/storage/recent";

const SAMPLE_UNICODE =
  "বাংলাদেশ আমার প্রিয় মাতৃভূমি। যুক্তাক্ষর পরীক্ষা: কৃতজ্ঞতা, প্রজ্ঞাপন, আন্তর্জাতিক, শৃঙ্খলা, স্বাধীনতা ১৯৭১।";

export function UnicodeBijoyTool({ locale }: { locale: Locale }) {
  const [unicodeText, setUnicodeText] = useState("");
  const [bijoyText, setBijoyText] = useState("");
  const [copiedTarget, setCopiedTarget] = useState<"unicode" | "bijoy" | null>(null);

  const isBn = locale === "bn";

  function handleToBijoy() {
    const out = unicodeToBijoy(unicodeText);
    setBijoyText(out);
    recordToolUsage("unicode-to-bijoy", "unicode-to-bijoy");
  }

  function handleToUnicode() {
    const out = bijoyToUnicode(bijoyText);
    setUnicodeText(out);
    recordToolUsage("unicode-to-bijoy", "unicode-to-bijoy");
  }

  function loadSample() {
    setUnicodeText(SAMPLE_UNICODE);
    setBijoyText(unicodeToBijoy(SAMPLE_UNICODE));
    recordToolUsage("unicode-to-bijoy", "unicode-to-bijoy");
  }

  function clearAll() {
    setUnicodeText("");
    setBijoyText("");
  }

  async function copyText(target: "unicode" | "bijoy", value: string) {
    if (!value) return;
    try {
      await navigator.clipboard.writeText(value);
      setCopiedTarget(target);
      setTimeout(() => setCopiedTarget(null), 1800);
    } catch {
      // Ignore clipboard failure
    }
  }

  const wordCount = unicodeText.trim()
    ? unicodeText.trim().split(/\s+/).length
    : 0;

  return (
    <div className="space-y-4">
      {/* Quick Action Bar */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            id="btn-unicode-to-bijoy"
            onClick={handleToBijoy}
            className="btn-primary px-4 py-2.5 rounded-xl text-sm inline-flex items-center gap-2 cursor-pointer"
          >
            <ArrowLeftRight className="w-4 h-4" />
            <span>{isBn ? "ইউনিকোড → বিজয়" : "Unicode → Bijoy"}</span>
          </button>

          <button
            type="button"
            id="btn-bijoy-to-unicode"
            onClick={handleToUnicode}
            className="btn-secondary px-4 py-2.5 rounded-xl text-sm inline-flex items-center gap-2 cursor-pointer"
          >
            <ArrowDownUp className="w-4 h-4 text-[#0f766e]" />
            <span>{isBn ? "বিজয় → ইউনিকোড" : "Bijoy → Unicode"}</span>
          </button>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            id="btn-bijoy-sample"
            onClick={loadSample}
            className="btn-secondary px-3 py-2 rounded-xl text-xs sm:text-sm inline-flex items-center gap-1.5 cursor-pointer"
          >
            <Sparkles className="w-3.5 h-3.5 text-[#0f766e]" />
            <span>{isBn ? "নমুনা লেখা" : "Load Sample"}</span>
          </button>

          <button
            type="button"
            onClick={clearAll}
            className="btn-secondary px-3 py-2 rounded-xl text-xs sm:text-sm inline-flex items-center gap-1.5 text-[#71717a] hover:text-[#9a3412] cursor-pointer"
          >
            <Trash2 className="w-3.5 h-3.5" />
            <span>{isBn ? "মুছুন" : "Clear"}</span>
          </button>
        </div>
      </div>

      {/* Dual Editor Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {/* Unicode Box */}
        <div className="studio-card rounded-2xl p-4 flex flex-col">
          <div className="flex items-center justify-between gap-2 mb-2.5">
            <label
              htmlFor="unicode-input"
              className="text-sm font-bold text-[#18181b]"
            >
              {isBn ? "ইউনিকোড (অভ্র / বাংলা)" : "Unicode (Avro / Standard Bangla)"}
            </label>
            <button
              type="button"
              onClick={() => copyText("unicode", unicodeText)}
              disabled={!unicodeText}
              className="btn-secondary px-2.5 py-1 rounded-lg text-xs inline-flex items-center gap-1 cursor-pointer disabled:opacity-40"
            >
              {copiedTarget === "unicode" ? (
                <>
                  <Check className="w-3.5 h-3.5 text-[#0f766e]" />
                  <span>{isBn ? "কপি হয়েছে" : "Copied"}</span>
                </>
              ) : (
                <>
                  <Copy className="w-3.5 h-3.5" />
                  <span>{isBn ? "কপি করুন" : "Copy"}</span>
                </>
              )}
            </button>
          </div>
          <textarea
            id="unicode-input"
            rows={8}
            value={unicodeText}
            onChange={(e) => setUnicodeText(e.target.value)}
            placeholder={
              isBn
                ? "এখানে ইউনিকোড বাংলা লেখা পেস্ট করুন বা লিখুন..."
                : "Paste or type Unicode Bangla text here..."
            }
            className="w-full flex-1 p-3.5 rounded-xl bg-[#faf9f6] border border-[#e7e5e0] text-base leading-relaxed text-[#18181b] placeholder:text-[#a1a1aa] focus:border-[#0f766e] outline-none resize-y"
          />
          <div className="mt-2.5 flex items-center justify-between text-xs text-[#71717a]">
            <span>
              {isBn
                ? `শব্দ: ${formatNumber(wordCount, locale)} · অক্ষর: ${formatNumber(unicodeText.length, locale)}`
                : `Words: ${wordCount} · Characters: ${unicodeText.length}`}
            </span>
          </div>
        </div>

        {/* Bijoy Box */}
        <div className="studio-card rounded-2xl p-4 flex flex-col">
          <div className="flex items-center justify-between gap-2 mb-2.5">
            <label
              htmlFor="bijoy-input"
              className="text-sm font-bold text-[#18181b]"
            >
              {isBn ? "বিজয় (SutonnyMJ ANSI)" : "Bijoy (SutonnyMJ ANSI)"}
            </label>
            <button
              type="button"
              id="btn-copy-bijoy"
              onClick={() => copyText("bijoy", bijoyText)}
              disabled={!bijoyText}
              className="btn-secondary px-2.5 py-1 rounded-lg text-xs inline-flex items-center gap-1 cursor-pointer disabled:opacity-40"
            >
              {copiedTarget === "bijoy" ? (
                <>
                  <Check className="w-3.5 h-3.5 text-[#0f766e]" />
                  <span>{isBn ? "কপি হয়েছে" : "Copied"}</span>
                </>
              ) : (
                <>
                  <Copy className="w-3.5 h-3.5" />
                  <span>{isBn ? "কপি করুন" : "Copy"}</span>
                </>
              )}
            </button>
          </div>
          <textarea
            id="bijoy-input"
            rows={8}
            value={bijoyText}
            onChange={(e) => setBijoyText(e.target.value)}
            placeholder={
              isBn
                ? "এখানে বিজয় (SutonnyMJ) টেক্সট পেস্ট করুন অথবা ইউনিকোড থেকে কনভার্ট করুন..."
                : "Paste Bijoy ANSI text here or convert from Unicode..."
            }
            className="w-full flex-1 p-3.5 rounded-xl bg-[#faf9f6] border border-[#e7e5e0] font-mono text-sm leading-relaxed text-[#18181b] placeholder:text-[#a1a1aa] focus:border-[#0f766e] outline-none resize-y"
          />
          <div className="mt-2.5 text-xs text-[#71717a]">
            {isBn
              ? "টিপস: MS Word/Illustrator-এ পেস্ট করে ফন্ট SutonnyMJ নির্বাচন করুন।"
              : "Tip: Paste into MS Word or Illustrator and set the font to SutonnyMJ."}
          </div>
        </div>
      </div>
    </div>
  );
}
