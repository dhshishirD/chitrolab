"use client";

import { useState } from "react";
import { Check, ChevronDown } from "lucide-react";
import { BANGLA_FONTS } from "@/config/fonts";
import type { Locale } from "@/i18n/types";
import { ensureFontsLoaded } from "@/lib/editor/fonts-loader";

interface VisualFontPickerProps {
  value: string;
  locale: Locale;
  onChange: (family: string) => void;
}

export function VisualFontPicker({ value, locale, onChange }: VisualFontPickerProps) {
  const isBn = locale === "bn";
  const [open, setOpen] = useState(false);

  const current = BANGLA_FONTS.find((f) => f.family === value) ?? BANGLA_FONTS[0];

  return (
    <div className="relative">
      <button
        type="button"
        id="inspector-font"
        onClick={() => setOpen((v) => !v)}
        className="w-full px-3 py-2 rounded-lg border border-[#cfc9bc] bg-white text-left flex items-center justify-between gap-2 text-sm cursor-pointer hover:border-[#0d5c54]"
      >
        <span className="truncate font-medium" style={{ fontFamily: current.family }}>
          {current.label[locale]}
        </span>
        <ChevronDown className="w-4 h-4 text-[#707875] shrink-0" />
      </button>

      {open && (
        <div className="absolute z-40 left-0 right-0 mt-1.5 max-h-72 overflow-y-auto bg-white border border-[#cfc9bc] rounded-xl shadow-xl p-1.5 space-y-1">
          {BANGLA_FONTS.map((font) => {
            const selected = font.family === value;
            return (
              <button
                key={font.id}
                type="button"
                onClick={async () => {
                  await ensureFontsLoaded([font.family]);
                  onChange(font.family);
                  setOpen(false);
                }}
                className={`w-full px-3 py-2 rounded-lg text-left flex items-center justify-between gap-2 transition-colors cursor-pointer ${
                  selected
                    ? "bg-[#eef7f5] text-[#094640]"
                    : "hover:bg-[#faf8f4] text-[#141817]"
                }`}
              >
                <div className="min-w-0">
                  <div className="text-xs text-[#707875]">{font.label[locale]}</div>
                  <div
                    className="text-base font-semibold truncate mt-0.5"
                    style={{ fontFamily: `"${font.family}", sans-serif` }}
                  >
                    {font.lang === "bn"
                      ? "আমার সোনার বাংলা — ১২৩"
                      : "ChitroLab Creative Studio"}
                  </div>
                </div>
                {selected && <Check className="w-4 h-4 text-[#0d5c54] shrink-0" />}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
