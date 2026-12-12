import { PDFDocument, rgb } from "pdf-lib";
import type { TemplateDocument } from "./types";

const MM_TO_PT = 72 / 25.4;

/**
 * Exports any canvas PNG data URL as a 300-DPI Print-Ready PDF
 * with 3mm bleed allowance and 8 corner crop marks for local print shops.
 */
export async function exportPrintReadyPdf(
  pngDataUrl: string,
  canvasWidth: number,
  canvasHeight: number,
  filename: string
) {
  const pdfDoc = await PDFDocument.create();
  const trimW = (canvasWidth / 300) * 72;
  const trimH = (canvasHeight / 300) * 72;
  const bleedPt = 3 * MM_TO_PT;
  const markOffsetPt = 5 * MM_TO_PT;

  const pageW = trimW + markOffsetPt * 2;
  const pageH = trimH + markOffsetPt * 2;
  const page = pdfDoc.addPage([pageW, pageH]);

  const pngBytes = await fetch(pngDataUrl).then((r) => r.arrayBuffer());
  const pngImage = await pdfDoc.embedPng(pngBytes);

  // Draw image extending into 3mm bleed zone
  page.drawImage(pngImage, {
    x: markOffsetPt - bleedPt,
    y: markOffsetPt - bleedPt,
    width: trimW + bleedPt * 2,
    height: trimH + bleedPt * 2,
  });

  // Draw 8 crisp corner crop marks at exact trim boundaries
  const c = rgb(0.1, 0.1, 0.1);
  const len = 3.5 * MM_TO_PT;
  const gap = 1.2 * MM_TO_PT;
  const x0 = markOffsetPt;
  const x1 = markOffsetPt + trimW;
  const y0 = markOffsetPt;
  const y1 = markOffsetPt + trimH;

  const lines: Array<[number, number, number, number]> = [
    // Bottom-left
    [x0 - gap - len, y0, x0 - gap, y0],
    [x0, y0 - gap - len, x0, y0 - gap],
    // Bottom-right
    [x1 + gap, y0, x1 + gap + len, y0],
    [x1, y0 - gap - len, x1, y0 - gap],
    // Top-left
    [x0 - gap - len, y1, x0 - gap, y1],
    [x0, y1 + gap, x0, y1 + gap + len],
    // Top-right
    [x1 + gap, y1, x1 + gap + len, y1],
    [x1, y1 + gap, x1, y1 + gap + len],
  ];

  for (const [sx, sy, ex, ey] of lines) {
    page.drawLine({
      start: { x: sx, y: sy },
      end: { x: ex, y: ey },
      thickness: 0.5,
      color: c,
    });
  }

  const pdfBytes = await pdfDoc.save();
  triggerDownload(pdfBytes, filename, "application/pdf");
}

export interface BulkIdRow {
  name: string;
  role: string;
  idNo: string;
  blood: string;
}

export function parseBulkIdCsv(csvText: string): BulkIdRow[] {
  const lines = csvText
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter(Boolean);
  if (lines.length === 0) return [];

  const rows: BulkIdRow[] = [];
  for (let i = 0; i < lines.length; i++) {
    const cols = lines[i].split(",").map((c) => c.trim());
    // Skip header row if detected
    if (
      i === 0 &&
      /^(name|নাম|student|staff)/i.test(cols[0] ?? "")
    ) {
      continue;
    }
    if (!cols[0]) continue;
    rows.push({
      name: cols[0],
      role: cols[1] || "Member",
      idNo: cols[2] || `ID-${101 + rows.length}`,
      blood: cols[3] || "O+",
    });
  }
  return rows;
}

/**
 * Generates a multi-page A4 Printable PDF (8 CR80-proportioned cards per sheet)
 * from a CSV list of names, roles, IDs, and blood groups.
 */
export async function exportBulkIdSheetPdf(
  rows: BulkIdRow[],
  doc: TemplateDocument,
  filename: string
) {
  if (rows.length === 0) return;
  if (typeof document !== "undefined" && "fonts" in document) {
    await document.fonts.ready;
  }

  const pdfDoc = await PDFDocument.create();
  const a4W = 595.28;
  const a4H = 841.89;

  // CR80 vertical or horizontal proportions fitted 2x4 on A4
  const isLandscape = doc.canvas.width > doc.canvas.height;
  const cardW = isLandscape ? 242.65 : 153.07; // 85.6mm or 54mm
  const cardH = isLandscape ? 153.07 : 242.65; // 54mm or 85.6mm
  const cols = isLandscape ? 2 : 3;
  const perPage = isLandscape ? 8 : 9;
  const colGap = 16;
  const rowGap = 16;

  const gridW = cols * cardW + (cols - 1) * colGap;
  const rowsPerPage = Math.ceil(perPage / cols);
  const gridH = rowsPerPage * cardH + (rowsPerPage - 1) * rowGap;
  const startX = (a4W - gridW) / 2;
  const startY = a4H - (a4H - gridH) / 2 - cardH;

  // Preload any image-slot images once
  const loadedImages = new Map<string, HTMLImageElement>();
  for (const layer of doc.layers) {
    if (layer.type === "image-slot" && layer.src && !loadedImages.has(layer.src)) {
      try {
        const img = await loadHtmlImage(layer.src);
        loadedImages.set(layer.src, img);
      } catch {
        // Ignore broken image
      }
    }
  }

  let page = pdfDoc.addPage([a4W, a4H]);

  for (let idx = 0; idx < rows.length; idx++) {
    if (idx > 0 && idx % perPage === 0) {
      page = pdfDoc.addPage([a4W, a4H]);
    }
    const slotIdx = idx % perPage;
    const col = slotIdx % cols;
    const rowIdx = Math.floor(slotIdx / cols);
    const x = startX + col * (cardW + colGap);
    const y = startY - rowIdx * (cardH + rowGap);

    const pngBytes = await renderCardRowToPng(doc, rows[idx], loadedImages);
    const pngImg = await pdfDoc.embedPng(pngBytes);
    page.drawImage(pngImg, { x, y, width: cardW, height: cardH });

    // Subtle cut border
    page.drawRectangle({
      x,
      y,
      width: cardW,
      height: cardH,
      borderColor: rgb(0.75, 0.75, 0.75),
      borderWidth: 0.4,
    });
  }

  const pdfBytes = await pdfDoc.save();
  triggerDownload(pdfBytes, filename, "application/pdf");
}

function loadHtmlImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new window.Image();
    img.crossOrigin = "anonymous";
    img.onload = () => resolve(img);
    img.onerror = reject;
    img.src = src;
  });
}

async function renderCardRowToPng(
  doc: TemplateDocument,
  row: BulkIdRow,
  loadedImages: Map<string, HTMLImageElement>
): Promise<Uint8Array> {
  const canvas = document.createElement("canvas");
  canvas.width = doc.canvas.width;
  canvas.height = doc.canvas.height;
  const ctx = canvas.getContext("2d")!;

  // Background
  if (doc.canvas.gradient) {
    const grad = ctx.createLinearGradient(0, 0, canvas.width, canvas.height);
    grad.addColorStop(0, doc.canvas.gradient.from);
    grad.addColorStop(1, doc.canvas.gradient.to);
    ctx.fillStyle = grad;
  } else {
    ctx.fillStyle = doc.canvas.background;
  }
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  for (const layer of doc.layers) {
    ctx.save();
    ctx.globalAlpha = layer.opacity ?? 1;

    if (layer.type === "rect") {
      if (layer.gradient) {
        const g = ctx.createLinearGradient(layer.x, layer.y, layer.x, layer.y + layer.height);
        g.addColorStop(0, layer.gradient.from);
        g.addColorStop(1, layer.gradient.to);
        ctx.fillStyle = g;
      } else {
        ctx.fillStyle = layer.fill;
      }
      ctx.beginPath();
      ctx.roundRect(layer.x, layer.y, layer.width, layer.height, layer.cornerRadius ?? 0);
      ctx.fill();
      if (layer.stroke && (layer.strokeWidth ?? 0) > 0) {
        ctx.strokeStyle = layer.stroke;
        ctx.lineWidth = layer.strokeWidth!;
        ctx.stroke();
      }
    } else if (layer.type === "circle") {
      ctx.fillStyle = layer.fill;
      ctx.beginPath();
      ctx.arc(layer.x, layer.y, layer.radius, 0, Math.PI * 2);
      ctx.fill();
    } else if (layer.type === "image-slot" && layer.src) {
      const img = loadedImages.get(layer.src);
      if (img) {
        ctx.beginPath();
        ctx.roundRect(layer.x, layer.y, layer.width, layer.height, layer.cornerRadius ?? 0);
        ctx.clip();
        const scale =
          layer.fit === "cover"
            ? Math.max(layer.width / img.naturalWidth, layer.height / img.naturalHeight)
            : Math.min(layer.width / img.naturalWidth, layer.height / img.naturalHeight);
        const dw = img.naturalWidth * scale;
        const dh = img.naturalHeight * scale;
        const dx = layer.x + (layer.width - dw) / 2;
        const dy = layer.y + (layer.height - dh) / 2;
        ctx.drawImage(img, dx, dy, dw, dh);
      }
    } else if (layer.type === "text") {
      let text = layer.text;
      if (/(student-name|staff-name|person-name)/i.test(layer.id)) {
        text = row.name;
      } else if (/(dept-text|staff-role|person-role)/i.test(layer.id)) {
        text = row.role;
      } else if (/(info-lines|meta)/i.test(layer.id)) {
        text = `ID : ${row.idNo}\nBlood : ${row.blood}`;
      }

      ctx.fillStyle = layer.fill;
      ctx.font = `${layer.fontWeight ?? 700} ${layer.fontSize}px "${layer.fontFamily}", sans-serif`;
      ctx.textBaseline = "top";
      ctx.textAlign = layer.align ?? "left";
      const tx =
        layer.align === "center"
          ? layer.x + layer.width / 2
          : layer.align === "right"
          ? layer.x + layer.width
          : layer.x;
      const lineH = layer.fontSize * (layer.lineHeight ?? 1.28);
      text.split("\n").forEach((line, i) => {
        ctx.fillText(line, tx, layer.y + i * lineH, layer.width);
      });
    }

    ctx.restore();
  }

  const blob = await new Promise<Blob>((resolve) =>
    canvas.toBlob((b) => resolve(b!), "image/png")
  );
  return new Uint8Array(await blob.arrayBuffer());
}

function triggerDownload(bytes: Uint8Array, filename: string, mimeType: string) {
  const blob = new Blob([bytes.buffer as ArrayBuffer], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
