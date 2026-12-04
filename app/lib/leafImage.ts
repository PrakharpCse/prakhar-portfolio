import policy from "../../shared/inference-policy.json";

export type ReasonCode = keyof typeof policy.messages;
export type UncertaintyReason = { code: ReasonCode; message: string };
export const reason = (code: ReasonCode): UncertaintyReason => ({ code, message: policy.messages[code] });

export class InvalidImage extends Error {
  readonly reasons: UncertaintyReason[];
  constructor(message: string, codes: ReasonCode[] = ["unsupported_or_invalid_image"]) {
    super(message);
    this.reasons = codes.map(reason);
  }
}

export async function checkImageEncoding(file: File) {
  const bytes = new Uint8Array(await file.slice(0, 12).arrayBuffer());
  const startsWith = (offset: number, magic: number[]) =>
    magic.every((byte, index) => bytes[offset + index] === byte);
  const allowed =
    startsWith(0, [0xff, 0xd8, 0xff]) ||
    startsWith(0, [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]) ||
    startsWith(0, [0x42, 0x4d]) ||
    (startsWith(0, [0x52, 0x49, 0x46, 0x46]) && startsWith(8, [0x57, 0x45, 0x42, 0x50]));
  if (!allowed) {
    throw new InvalidImage("Choose a readable JPG, PNG, WebP or BMP image.");
  }
}

export function checkDimensions(width: number, height: number) {
  if (Math.min(width, height) <= 0 || Math.max(width, height) > policy.maxSide ||
      width * height > policy.maxPixels || Math.max(width, height) / Math.min(width, height) > policy.maxAspect) {
    throw new InvalidImage("Image dimensions exceed the supported limits. Crop or resize the photo.");
  }
}

// Pillow's bilinear filter uses a wider triangle when downsampling and rounds
// each separable pass to a byte. Compute only the taps needed for the center crop.
function filterTaps(src: number, dst: number, crop: number) {
  const scale = src / dst;
  const support = Math.max(1, scale);
  const offset = Math.floor((dst - crop) / 2);
  return Array.from({ length: crop }, (_, i) => {
    const center = (offset + i + 0.5) * scale;
    const start = Math.max(0, Math.floor(center - support + 0.5));
    const end = Math.min(src, Math.floor(center + support + 0.5));
    const weights = Array.from({ length: end - start }, (_, j) =>
      Math.max(0, 1 - Math.abs(start + j + 0.5 - center) / support));
    const sum = weights.reduce((total, w) => total + w, 0);
    return { start, weights: weights.map(w => Math.round(w / sum * 4194304)) };
  });
}

export function modelCrop(img: HTMLImageElement | HTMLCanvasElement, shortest: number, size: number) {
  const w = img instanceof HTMLImageElement ? img.naturalWidth : img.width;
  const h = img instanceof HTMLImageElement ? img.naturalHeight : img.height;
  checkDimensions(w, h);
  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext("2d", { willReadFrequently: true });
  if (!ctx) throw new Error("Canvas unavailable.");
  ctx.fillStyle = "#fff";
  ctx.fillRect(0, 0, w, h);
  ctx.drawImage(img, 0, 0);
  const pixels = ctx.getImageData(0, 0, w, h).data;
  const xTaps = filterTaps(w, Math.floor(w * shortest / Math.min(w,h)), size);
  const yTaps = filterTaps(h, Math.floor(h * shortest / Math.min(w,h)), size);
  const firstRow = yTaps[0].start;
  const last = yTaps[size-1];
  const rows = last.start + last.weights.length - firstRow;
  const horizontal = new Uint8Array(rows * size * 3);
  for (let y = 0; y < rows; y++) {
    for (let x = 0; x < size; x++) {
      const tap = xTaps[x];
      for (let c = 0; c < 3; c++) {
        let sum = 0;
        const start = ((firstRow + y) * w + tap.start) * 4 + c;
        for (let j = 0; j < tap.weights.length; j++) sum += pixels[start + 4*j] * tap.weights[j];
        horizontal[(y*size+x)*3+c] = Math.round(sum / 4194304);
      }
    }
  }
  canvas.width = canvas.height = size;
  const crop = ctx.createImageData(size, size);
  for (let y = 0; y < size; y++) {
    const tap = yTaps[y];
    for (let x = 0; x < size; x++) {
      const i = y * size + x;
      crop.data[i*4+3] = 255;
      for (let c = 0; c < 3; c++) {
        const start = ((tap.start-firstRow)*size+x)*3+c;
        let sum = 0;
        for (let j = 0; j < tap.weights.length; j++) sum += horizontal[start+j*size*3] * tap.weights[j];
        crop.data[i*4+c] = Math.round(sum / 4194304);
      }
    }
  }
  ctx.putImageData(crop, 0, 0);
  return { canvas, data: crop.data };
}

export function uncertainty(confidence: number, threshold: number, entropy: number, logit: number,
  foliage: number, texture: number, noiseRatio: number): UncertaintyReason[] {
  const codes: ReasonCode[] = [];
  if (confidence < threshold) codes.push("low_confidence");
  if (entropy > policy.maxEntropy) codes.push("high_entropy");
  if (logit < policy.minLogit) codes.push("low_max_logit");
  if (foliage < policy.minFoliage) codes.push("insufficient_foliage");
  if (texture < policy.minTexture) codes.push("insufficient_spatial_texture");
  if (noiseRatio > policy.maxNoiseRatio) codes.push("noise_like_texture");
  return codes.map(reason);
}
