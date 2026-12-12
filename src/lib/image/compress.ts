export interface CompressOptions {
  targetKb: number;
  width?: number;
  height?: number;
  fitMode: "contain" | "cover";
  format: "image/jpeg" | "image/webp";
  backgroundColor?: string;
}

export interface CompressResult {
  blob: Blob;
  url: string;
  width: number;
  height: number;
  sizeBytes: number;
  qualityUsed: number;
}

function loadImage(file: File): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      URL.revokeObjectURL(url);
      resolve(img);
    };
    img.onerror = (err) => {
      URL.revokeObjectURL(url);
      reject(err);
    };
    img.src = url;
  });
}

function canvasToBlob(
  canvas: HTMLCanvasElement,
  mimeType: string,
  quality: number
): Promise<Blob> {
  return new Promise((resolve, reject) => {
    canvas.toBlob(
      (blob) => {
        if (blob) resolve(blob);
        else reject(new Error("Canvas export failed"));
      },
      mimeType,
      quality
    );
  });
}

function drawToCanvas(
  img: HTMLImageElement,
  targetW: number,
  targetH: number,
  fitMode: "contain" | "cover",
  bgColor: string
): HTMLCanvasElement {
  const canvas = document.createElement("canvas");
  canvas.width = Math.max(1, Math.round(targetW));
  canvas.height = Math.max(1, Math.round(targetH));
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("2D context unavailable");

  ctx.fillStyle = bgColor;
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  if (fitMode === "cover") {
    const scale = Math.max(canvas.width / img.naturalWidth, canvas.height / img.naturalHeight);
    const drawW = img.naturalWidth * scale;
    const drawH = img.naturalHeight * scale;
    const dx = (canvas.width - drawW) / 2;
    const dy = (canvas.height - drawH) / 2;
    ctx.drawImage(img, dx, dy, drawW, drawH);
  } else {
    ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
  }

  return canvas;
}

/**
 * Compresses and optionally resizes an image inside the browser to stay <= targetKb
 * using binary search over quality with gentle dimension fallback for very low KB targets.
 */
export async function compressImageToTargetKb(
  file: File,
  options: CompressOptions
): Promise<CompressResult> {
  const img = await loadImage(file);
  const targetBytes = Math.max(5, options.targetKb) * 1024;
  const bg = options.backgroundColor || "#ffffff";

  // Determine initial dimensions (cap at 2400px on mobile memory safety)
  let outW = options.width || img.naturalWidth;
  let outH = options.height || img.naturalHeight;
  const fixedExactSize = Boolean(options.width && options.height);

  if (!fixedExactSize) {
    const maxDim = 2400;
    if (outW > maxDim || outH > maxDim) {
      const ratio = Math.min(maxDim / outW, maxDim / outH);
      outW = Math.round(outW * ratio);
      outH = Math.round(outH * ratio);
    } else if (options.width && !options.height) {
      outH = Math.round((img.naturalHeight / img.naturalWidth) * options.width);
    } else if (!options.width && options.height) {
      outW = Math.round((img.naturalWidth / img.naturalHeight) * options.height);
    }
  }

  let bestBlob: Blob | null = null;
  let bestQuality = 0.92;
  let finalW = outW;
  let finalH = outH;

  const maxScalePasses = fixedExactSize ? 1 : 4;

  for (let pass = 0; pass < maxScalePasses; pass++) {
    const scaleFactor = pass === 0 ? 1 : Math.pow(0.82, pass);
    const w = Math.max(40, Math.round(outW * scaleFactor));
    const h = Math.max(40, Math.round(outH * scaleFactor));

    const canvas = drawToCanvas(img, w, h, options.fitMode, bg);

    // Check highest quality first
    const maxBlob = await canvasToBlob(canvas, options.format, 0.94);
    if (maxBlob.size <= targetBytes) {
      bestBlob = maxBlob;
      bestQuality = 0.94;
      finalW = w;
      finalH = h;
      canvas.width = 0;
      canvas.height = 0;
      break;
    }

    // Binary search quality between 0.12 and 0.92
    let low = 0.12;
    let high = 0.92;
    let passBest: Blob | null = null;
    let passQuality = low;

    for (let step = 0; step < 7; step++) {
      const mid = (low + high) / 2;
      const candidate = await canvasToBlob(canvas, options.format, mid);
      if (candidate.size <= targetBytes) {
        passBest = candidate;
        passQuality = mid;
        low = mid;
      } else {
        high = mid;
      }
    }

    if (passBest) {
      bestBlob = passBest;
      bestQuality = passQuality;
      finalW = w;
      finalH = h;
      canvas.width = 0;
      canvas.height = 0;
      break;
    }

    // Keep lowest-quality result in case all passes exceed target
    const minBlob = await canvasToBlob(canvas, options.format, 0.12);
    bestBlob = minBlob;
    bestQuality = 0.12;
    finalW = w;
    finalH = h;
    canvas.width = 0;
    canvas.height = 0;
  }

  if (!bestBlob) {
    throw new Error("Could not compress image");
  }

  return {
    blob: bestBlob,
    url: URL.createObjectURL(bestBlob),
    width: finalW,
    height: finalH,
    sizeBytes: bestBlob.size,
    qualityUsed: Math.round(bestQuality * 100),
  };
}
