"use client";

import { BANGLA_FONTS } from "@/config/fonts";
import type { Locale } from "@/i18n/types";
import type { BrandKit } from "@/lib/storage/brand-kit";

interface BrandKitPanelProps {
  locale: Locale;
  brandKit: BrandKit;
  onChange: (next: BrandKit) => void;
  onApply: () => void;
}

export function BrandKitPanel({
  locale,
  brandKit,
  onChange,
  onApply,
}: BrandKitPanelProps) {
  const isBn = locale === "bn";

  return (
    <div id="brand-kit-panel" className="p-4 rounded-xl bg-[#faf8f4] border border-[#e5e1d8] space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h3 className="text-xs sm:text-sm font-bold text-[#141817]">
          {isBn
            ? "আপনার ব্র্যান্ড কিট (একবার সেভ করলে সব ডিজাইনে ১ ক্লিকে বসবে)"
            : "Your Brand Kit (Save once, apply to any template in 1 click)"}
        </h3>
        <button
          type="button"
          id="btn-apply-brand-kit"
          onClick={onApply}
          className="btn-primary px-3.5 py-1.5 rounded-lg text-xs cursor-pointer"
        >
          {isBn ? "সেভ ও ক্যানভাসে বসান" : "Save & Apply to Canvas"}
        </button>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
        <input
          type="text"
          value={brandKit.companyName}
          onChange={(e) => onChange({ ...brandKit, companyName: e.target.value })}
          placeholder={isBn ? "কোম্পানির নাম" : "Company Name"}
          className="px-3 py-2 rounded-lg border border-[#cfc9bc] bg-white text-xs"
        />
        <input
          type="text"
          value={brandKit.tagline}
          onChange={(e) => onChange({ ...brandKit, tagline: e.target.value })}
          placeholder={isBn ? "স্লোগান / ট্যাগলাইন" : "Tagline"}
          className="px-3 py-2 rounded-lg border border-[#cfc9bc] bg-white text-xs"
        />
        <input
          type="text"
          value={brandKit.phone}
          onChange={(e) => onChange({ ...brandKit, phone: e.target.value })}
          placeholder={isBn ? "ফোন নম্বর" : "Phone"}
          className="px-3 py-2 rounded-lg border border-[#cfc9bc] bg-white text-xs"
        />
        <input
          type="email"
          value={brandKit.email}
          onChange={(e) => onChange({ ...brandKit, email: e.target.value })}
          placeholder={isBn ? "ইমেইল" : "Email"}
          className="px-3 py-2 rounded-lg border border-[#cfc9bc] bg-white text-xs"
        />
        <input
          type="text"
          value={brandKit.address}
          onChange={(e) => onChange({ ...brandKit, address: e.target.value })}
          placeholder={isBn ? "ঠিকানা" : "Address"}
          className="sm:col-span-2 px-3 py-2 rounded-lg border border-[#cfc9bc] bg-white text-xs"
        />
      </div>

      <div className="flex flex-wrap items-center gap-4 pt-1">
        <label className="inline-flex items-center gap-2 text-xs font-medium text-[#4a524f]">
          <span>{isBn ? "প্রাইমারি রঙ:" : "Primary:"}</span>
          <input
            type="color"
            value={brandKit.primaryColor}
            onChange={(e) => onChange({ ...brandKit, primaryColor: e.target.value })}
            className="w-8 h-7 rounded border border-[#cfc9bc] cursor-pointer"
          />
        </label>
        <label className="inline-flex items-center gap-2 text-xs font-medium text-[#4a524f]">
          <span>{isBn ? "অ্যাকসেন্ট:" : "Accent:"}</span>
          <input
            type="color"
            value={brandKit.accentColor}
            onChange={(e) => onChange({ ...brandKit, accentColor: e.target.value })}
            className="w-8 h-7 rounded border border-[#cfc9bc] cursor-pointer"
          />
        </label>
        <select
          value={brandKit.fontFamily}
          onChange={(e) => onChange({ ...brandKit, fontFamily: e.target.value })}
          className="px-2.5 py-1.5 rounded-lg border border-[#cfc9bc] bg-white text-xs"
        >
          {BANGLA_FONTS.map((f) => (
            <option key={f.id} value={f.family}>
              {f.label[locale]}
            </option>
          ))}
        </select>
        <label className="btn-secondary px-3 py-1.5 rounded-lg text-xs cursor-pointer">
          <span>
            {brandKit.logoDataUrl
              ? isBn
                ? "লোগো পরিবর্তন করুন ✓"
                : "Change Logo ✓"
              : isBn
              ? "লোগো আপলোড করুন"
              : "Upload Logo"}
          </span>
          <input
            type="file"
            accept="image/*"
            className="hidden"
            onChange={(e) => {
              const f = e.target.files?.[0];
              if (!f) return;
              const reader = new FileReader();
              reader.onload = () => {
                if (typeof reader.result === "string") {
                  onChange({ ...brandKit, logoDataUrl: reader.result });
                }
              };
              reader.readAsDataURL(f);
            }}
          />
        </label>
      </div>
    </div>
  );
}
