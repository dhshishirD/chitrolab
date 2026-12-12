export interface PassportPreset {
  id: string;
  label: { bn: string; en: string };
  mmLabel: string;
  widthMm: number;
  heightMm: number;
}

export const PASSPORT_PRESETS: PassportPreset[] = [
  {
    id: "bd-standard",
    label: { bn: "বাংলাদেশি পাসপোর্ট (স্ট্যান্ডার্ড)", en: "BD Passport (Standard)" },
    mmLabel: "40 × 50 mm",
    widthMm: 40,
    heightMm: 50,
  },
  {
    id: "bd-epassport",
    label: { bn: "ই-পাসপোর্ট / বড় সাইজ", en: "e-Passport / Large" },
    mmLabel: "45 × 55 mm",
    widthMm: 45,
    heightMm: 55,
  },
  {
    id: "bd-stamp",
    label: { bn: "স্ট্যাম্প সাইজ", en: "Stamp Size" },
    mmLabel: "20 × 25 mm",
    widthMm: 20,
    heightMm: 25,
  },
  {
    id: "schengen-uk",
    label: { bn: "UK / Schengen ভিসা", en: "UK / Schengen Visa" },
    mmLabel: "35 × 45 mm",
    widthMm: 35,
    heightMm: 45,
  },
  {
    id: "us-visa",
    label: { bn: "US ভিসা (2×2 ইঞ্চি)", en: "US Visa (2×2 in)" },
    mmLabel: "51 × 51 mm",
    widthMm: 51,
    heightMm: 51,
  },
];

export type SheetType = "4R" | "A4";

const DPI = 300;
const MM_TO_PX = (mm: number) => Math.round((mm / 25.4) * DPI);

export interface CropParams {
  zoom: number; // 1.0 - 3.0
  offsetX: number; // -100 to 100 (%)
  offsetY: number; // -100 to 100 (%)
  bgColor: string;
}

export function renderSinglePassportCanvas(
  img: HTMLImageElement,
  preset: PassportPreset,
  crop: CropParams
): HTMLCanvasElement {
  const outW = MM_TO_PX(preset.widthMm);
  const outH = MM_TO_PX(preset.heightMm);

  const canvas = document.createElement("canvas");
  canvas.width = outW;
  canvas.height = outH;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("2D context unavailable");

  ctx.fillStyle = crop.bgColor || "#ffffff";
  ctx.fillRect(0, 0, outW, outH);

  const baseScale = Math.max(outW / img.naturalWidth, outH / img.naturalHeight);
  const scale = baseScale * crop.zoom;
  const drawW = img.naturalWidth * scale;
  const drawH = img.naturalHeight * scale;

  const maxShiftX = Math.max(0, (drawW - outW) / 2);
  const maxShiftY = Math.max(0, (drawH - outH) / 2);

  const dx = (outW - drawW) / 2 + (crop.offsetX / 100) * maxShiftX;
  const dy = (outH - drawH) / 2 + (crop.offsetY / 100) * maxShiftY;

  ctx.drawImage(img, dx, dy, drawW, drawH);
  return canvas;
}

export function renderPrintSheetCanvas(
  singlePhotoCanvas: HTMLCanvasElement,
  sheetType: SheetType
): { canvas: HTMLCanvasElement; count: number } {
  // 4R = 102 x 152 mm (4x6 in) landscape 6x4 for better packing; A4 = 210 x 297 mm
  const sheetW = sheetType === "4R" ? MM_TO_PX(152.4) : MM_TO_PX(210);
  const sheetH = sheetType === "4R" ? MM_TO_PX(101.6) : MM_TO_PX(297);
  const margin = MM_TO_PX(6);
  const gap = MM_TO_PX(4);

  const photoW = singlePhotoCanvas.width;
  const photoH = singlePhotoCanvas.height;

  const cols = Math.max(1, Math.floor((sheetW - margin * 2 + gap) / (photoW + gap)));
  const rows = Math.max(1, Math.floor((sheetH - margin * 2 + gap) / (photoH + gap)));

  const canvas = document.createElement("canvas");
  canvas.width = sheetW;
  canvas.height = sheetH;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("2D context unavailable");

  ctx.fillStyle = "#ffffff";
  ctx.fillRect(0, 0, sheetW, sheetH);

  const totalGridW = cols * photoW + (cols - 1) * gap;
  const startX = Math.round((sheetW - totalGridW) / 2);
  const startY = margin;

  let count = 0;
  ctx.strokeStyle = "#d4d4d8";
  ctx.lineWidth = 2;

  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const x = startX + c * (photoW + gap);
      const y = startY + r * (photoH + gap);
      ctx.drawImage(singlePhotoCanvas, x, y, photoW, photoH);
      ctx.strokeRect(x, y, photoW, photoH);
      count++;
    }
  }

  return { canvas, count };
}
