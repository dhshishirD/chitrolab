"use client";

import { Briefcase, Download, ImagePlus, Type } from "lucide-react";

interface MobileStudioDockProps {
  isBn: boolean;
  isSvgPoster: boolean;
  exporting: boolean;
  onPhotoClick: () => void;
  onTextClick: () => void;
  onBrandKitClick: () => void;
  onExportClick: () => void;
}

export function MobileStudioDock({
  isBn,
  isSvgPoster,
  exporting,
  onPhotoClick,
  onTextClick,
  onBrandKitClick,
  onExportClick,
}: MobileStudioDockProps) {
  return (
    <div className="lg:hidden sticky bottom-2 z-30 bg-[#141817]/95 backdrop-blur-md text-white rounded-xl p-2 shadow-lg border border-white/10 grid grid-cols-4 gap-1.5">
      <button
        type="button"
        onClick={onPhotoClick}
        className="py-2 rounded-lg text-[11px] font-semibold flex flex-col items-center justify-center gap-1 hover:bg-white/10 cursor-pointer"
      >
        <ImagePlus className="w-4 h-4 text-[#5eead4]" />
        <span>{isBn ? (isSvgPoster ? "ছবি বদলান" : "ছবি দিন") : isSvgPoster ? "Replace" : "Photo"}</span>
      </button>
      <button
        type="button"
        onClick={onTextClick}
        className="py-2 rounded-lg text-[11px] font-semibold flex flex-col items-center justify-center gap-1 hover:bg-white/10 cursor-pointer"
      >
        <Type className="w-4 h-4 text-[#5eead4]" />
        <span>{isBn ? (isSvgPoster ? "টেক্সট এডিট" : "টেক্সট") : isSvgPoster ? "Edit Text" : "Text"}</span>
      </button>
      <button
        type="button"
        onClick={onBrandKitClick}
        className="py-2 rounded-lg text-[11px] font-semibold flex flex-col items-center justify-center gap-1 hover:bg-white/10 cursor-pointer"
      >
        <Briefcase className="w-4 h-4 text-[#5eead4]" />
        <span>{isBn ? "ব্র্যান্ড কিট" : "Brand Kit"}</span>
      </button>
      <button
        type="button"
        disabled={exporting}
        onClick={onExportClick}
        className="py-2 rounded-lg text-[11px] font-semibold bg-[#0d5c54] flex flex-col items-center justify-center gap-1 cursor-pointer"
      >
        <Download className="w-4 h-4" />
        <span>{isBn ? "ডাউনলোড" : "Export"}</span>
      </button>
    </div>
  );
}
