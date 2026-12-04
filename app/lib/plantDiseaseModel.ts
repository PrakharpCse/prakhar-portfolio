"use client";

import policy from "../../shared/inference-policy.json";
import { modelCrop, uncertainty, InvalidImage, type UncertaintyReason } from "./leafImage";

export type InferenceMode = "browser" | "backend";
export type EngineLoadStatus = "idle" | "loading" | "ready" | "error";

export interface ClassProbability {
  classId: number;
  rawLabel: string;
  label: string;
  crop: string;
  prob: number; // percentage 0..100
  color: string;
}

export interface DiseaseMetadata {
  id: number;
  crop: string;
  displayName: string;
  scientificName: string;
  type: "bacterial" | "fungal" | "viral" | "pest" | "healthy";
  severity: "Critical" | "High" | "Moderate" | "Optimal";
  color: string;
  diagnosis: string;
  symptoms: string[];
  treatment: {
    organic: string;
    chemical: string;
    cultural: string;
  };
}

export interface PredictionResult {
  predictedClass: string;
  displayName: string;
  crop: string;
  isTomato: boolean;
  scientificName: string;
  type: "bacterial" | "fungal" | "viral" | "pest" | "healthy";
  severity: "Critical" | "High" | "Moderate" | "Optimal";
  color: string;
  confidence: number;
  normalizedEntropy: number;
  isUncertain: boolean;
  uncertaintyReason: string | null;
  uncertaintyReasons: UncertaintyReason[];
  probabilities: ClassProbability[];
  diagnosis: string;
  symptoms: string[];
  treatment: {
    organic: string;
    chemical: string;
    cultural: string;
  };
  inferenceTimeMs: number;
  engine: "onnxruntime-web" | "fastapi-onnx";
  maxLogit?: number;
  gradcamDataUrl: string | null;
  gradcamNote: string | null;
  modelCropPreviewDataUrl: string | null;
}

export interface ModelMetadataJson {
  model_name: string;
  base_model: string;
  license: string;
  source_url: string;
  dataset: string;
  id2label: Record<string, string>;
  temperature: number;
  uncertainty_threshold: number;
  preprocessing: {
    resize_shortest_edge: number;
    crop_size: number;
    rescale_factor: number;
    image_mean: number[];
    image_std: number[];
  };
  classifier_weight: number[][];
  classifier_bias: number[];
}

export interface DiseaseCatalogJson {
  model: {
    name: string;
    baseModel: string;
    license: string;
    dataset: string;
    numClasses: number;
    inputSize: number;
    resizeShortestEdge: number;
    temperature: number;
    uncertaintyThreshold: number;
  };
  classes: Record<string, DiseaseMetadata>;
}

const MODEL_ONNX_URL = "/models/plant-disease/model.onnx";
const MODEL_METADATA_URL = "/models/plant-disease/model_metadata.json";
const DISEASE_CATALOG_URL = "/models/plant-disease/disease_catalog.json";

export function getApiUrl(): string {
  return (process.env.NEXT_PUBLIC_API_URL || "").trim().replace(/\/+$/, "");
}

export function getInitialInferenceMode(): InferenceMode {
  const configuredMode = (process.env.NEXT_PUBLIC_INFERENCE_MODE || "").trim().toLowerCase();
  const apiUrl = getApiUrl();
  if (configuredMode === "backend" && apiUrl) return "backend";
  if (configuredMode === "browser") return "browser";
  return apiUrl ? "backend" : "browser";
}

// ---------- Singleton caches ----------

type OrtModule = typeof import("onnxruntime-web");
type OrtSession = import("onnxruntime-web").InferenceSession;

let ortPromise: Promise<OrtModule> | null = null;
let sessionPromise: Promise<OrtSession> | null = null;
let metadataPromise: Promise<ModelMetadataJson> | null = null;
let catalogPromise: Promise<DiseaseCatalogJson> | null = null;

async function getMetadata(): Promise<ModelMetadataJson> {
  if (!metadataPromise) {
    metadataPromise = fetch(MODEL_METADATA_URL).then((res) => {
      if (!res.ok) {
        metadataPromise = null;
        throw new Error(`Failed to fetch model metadata (${res.status})`);
      }
      return res.json() as Promise<ModelMetadataJson>;
    });
  }
  return metadataPromise;
}

async function getCatalog(): Promise<DiseaseCatalogJson> {
  if (!catalogPromise) {
    catalogPromise = fetch(DISEASE_CATALOG_URL).then((res) => {
      if (!res.ok) {
        catalogPromise = null;
        throw new Error(`Failed to fetch disease catalog (${res.status})`);
      }
      return res.json() as Promise<DiseaseCatalogJson>;
    });
  }
  return catalogPromise;
}

async function getOrt(): Promise<OrtModule> {
  if (!ortPromise) {
    ortPromise = import("onnxruntime-web").then((ort) => {
      // Single-threaded WASM avoids SharedArrayBuffer COOP/COEP header issues on static hosts
      ort.env.wasm.wasmPaths = "/ort/";
      ort.env.wasm.numThreads = 1;
      ort.env.wasm.simd = true;
      return ort;
    });
  }
  return ortPromise;
}

export async function loadBrowserModel(): Promise<{
  modelName: string;
  license: string;
  numClasses: number;
}> {
  const [ort, meta] = await Promise.all([getOrt(), getMetadata(), getCatalog()]);

  if (!sessionPromise) {
    sessionPromise = ort.InferenceSession.create(MODEL_ONNX_URL, {
      executionProviders: ["wasm"],
      graphOptimizationLevel: "all",
    }).catch((err) => {
      sessionPromise = null;
      throw err;
    });
  }

  await sessionPromise;
  return {
    modelName: meta.model_name,
    license: meta.license,
    numClasses: Object.keys(meta.id2label).length,
  };
}

export async function checkBackendHealth(apiUrl = getApiUrl(), signal?: AbortSignal): Promise<{
  ok: boolean;
  modelLoaded: boolean;
  modelName?: string;
  license?: string;
  numClasses?: number;
  error?: string;
}> {
  if (!apiUrl) {
    return {
      ok: false,
      modelLoaded: false,
      error: "NEXT_PUBLIC_API_URL is not configured.",
    };
  }

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 5000);
  try {
    const res = await fetch(`${apiUrl}/health`, {
      method: "GET",
      signal: signal ? AbortSignal.any([signal, controller.signal]) : controller.signal,
    });
    if (!res.ok) {
      return {
        ok: false,
        modelLoaded: false,
        error: `Backend health check returned HTTP ${res.status}`,
      };
    }
    const data = await res.json();
    return {
      ok: data.status === "ok" && Boolean(data.model_loaded),
      modelLoaded: Boolean(data.model_loaded),
      modelName: data.model_info?.name,
      license: data.model_info?.license,
      numClasses: data.num_classes,
      error: data.load_error || undefined,
    };
  } catch (err: unknown) {
    const msg =
      err instanceof Error && err.name === "AbortError"
        ? "Backend connection timed out."
        : err instanceof Error
        ? err.message
        : "Cannot reach backend inference server.";
    return { ok: false, modelLoaded: false, error: msg };
  } finally {
    clearTimeout(timer);
  }
}

// ---------- Image Preprocessing (Browser) ----------

/**
 * Matches `neghani/plantvillage-mobilenetv2` preprocessor_config.json:
 * - Resize shortest edge to 256 (bilinear)
 * - Center crop 224 x 224
 * - Rescale to [0, 1], normalize with mean=[0.5, 0.5, 0.5], std=[0.5, 0.5, 0.5]
 * - Layout: NCHW Float32Array [1, 3, 224, 224]
 */
export function preprocessImage(
  img: HTMLImageElement | HTMLCanvasElement,
  shortestEdge = 256,
  cropSize = 224,
  mean = [0.5, 0.5, 0.5],
  std = [0.5, 0.5, 0.5]
): {
  tensorData: Float32Array;
  cropCanvas: HTMLCanvasElement;
  cropDataUrl: string;
  vegRatio: number;
  pixelStd: number;
  noiseRatio: number;
} {
  const {canvas: cropCanvas, data} = modelCrop(img, shortestEdge, cropSize);
  const pixelCount = cropSize * cropSize;
  const tensorData = new Float32Array(3 * pixelCount);

  let greenPixels = 0;
  let sum = 0;
  let sumSq = 0;
  let edgeSum = 0;
  const luminance = new Float32Array(pixelCount);
  for (let i = 0; i < pixelCount; i++) {
    const r = data[i * 4] / 255.0;
    const g = data[i * 4 + 1] / 255.0;
    const b = data[i * 4 + 2] / 255.0;
    if (g > r * 0.85 && g > b * 1.05 && g > 30 / 255.0) {
      greenPixels += 1;
    }
    const y = 0.299*r + 0.587*g + 0.114*b;
    luminance[i] = y;
    sum += y;
    sumSq += y*y;
    if (i % cropSize) edgeSum += (y - luminance[i-1]) ** 2;
    if (i >= cropSize) edgeSum += (y - luminance[i-cropSize]) ** 2;
    tensorData[i] = (r - mean[0]) / std[0];
    tensorData[pixelCount + i] = (g - mean[1]) / std[1];
    tensorData[2 * pixelCount + i] = (b - mean[2]) / std[2];
  }

  const pixelStd = Math.sqrt(Math.max(0, sumSq / pixelCount - (sum / pixelCount) ** 2));
  const noiseRatio = pixelStd ? Math.sqrt(edgeSum / (2*cropSize*(cropSize-1))) / pixelStd : 0;
  if (pixelStd <= policy.blankTexture) {
    throw new InvalidImage("The center crop is blank. Photograph a single leaf in focus.", ["unsupported_or_invalid_image", "insufficient_spatial_texture"]);
  }

  return {
    tensorData,
    cropCanvas,
    cropDataUrl: cropCanvas.toDataURL("image/png"),
    vegRatio: greenPixels / pixelCount,
    pixelStd,
    noiseRatio,
  };
}

function softmax(logits: Float32Array | number[], temperature = 1.0): number[] {
  const safeT = Math.max(temperature, 1e-6);
  let maxLogit = -Infinity;
  const scaled = new Array<number>(logits.length);
  for (let i = 0; i < logits.length; i++) {
    const v = logits[i] / safeT;
    scaled[i] = v;
    if (v > maxLogit) maxLogit = v;
  }
  let sum = 0;
  const exps = new Array<number>(logits.length);
  for (let i = 0; i < scaled.length; i++) {
    const e = Math.exp(scaled[i] - maxLogit);
    exps[i] = e;
    sum += e;
  }
  return exps.map((e) => e / sum);
}

// ---------- Genuine Grad-CAM Rendering (Browser) ----------

function turboColor(v: number): [number, number, number, number] {
  const clamped = Math.max(0, Math.min(1, v));
  const r = Math.max(0, Math.min(1, 1.5 - Math.abs(4.0 * clamped - 3.0)));
  const g = Math.max(0, Math.min(1, 1.5 - Math.abs(4.0 * clamped - 2.0)));
  const b = Math.max(0, Math.min(1, 1.5 - Math.abs(4.0 * clamped - 1.0)));
  const a = Math.max(0.05, Math.min(0.82, clamped * 0.85));
  return [Math.round(r * 255), Math.round(g * 255), Math.round(b * 255), Math.round(a * 255)];
}

function renderGradCAMDataUrl(
  convFeatures: Float32Array,
  convDims: readonly number[], // [1, 1280, 7, 7]
  classIdx: number,
  classifierWeight: number[][],
  targetSize = 224
): string {
  const channels = convDims[1];
  const h = convDims[2];
  const w = convDims[3];
  const hw = h * w;
  const weights = classifierWeight[classIdx];

  const cam = new Float32Array(hw);
  let maxVal = 0;
  for (let spatial = 0; spatial < hw; spatial++) {
    let acc = 0;
    for (let c = 0; c < channels; c++) {
      acc += weights[c] * convFeatures[c * hw + spatial];
    }
    const relu = acc > 0 ? acc : 0;
    cam[spatial] = relu;
    if (relu > maxVal) maxVal = relu;
  }

  // Paint 7x7 scalar grid into small canvas then upsample smoothly to 224x224
  const gridCanvas = document.createElement("canvas");
  gridCanvas.width = w;
  gridCanvas.height = h;
  const gCtx = gridCanvas.getContext("2d");
  if (!gCtx) return "";

  const gridImg = gCtx.createImageData(w, h);
  for (let i = 0; i < hw; i++) {
    const norm = maxVal > 1e-8 ? cam[i] / maxVal : 0;
    const gray = Math.round(norm * 255);
    gridImg.data[i * 4] = gray;
    gridImg.data[i * 4 + 1] = gray;
    gridImg.data[i * 4 + 2] = gray;
    gridImg.data[i * 4 + 3] = 255;
  }
  gCtx.putImageData(gridImg, 0, 0);

  const upCanvas = document.createElement("canvas");
  upCanvas.width = targetSize;
  upCanvas.height = targetSize;
  const uCtx = upCanvas.getContext("2d");
  if (!uCtx) return "";
  uCtx.imageSmoothingEnabled = true;
  uCtx.imageSmoothingQuality = "high";
  uCtx.drawImage(gridCanvas, 0, 0, targetSize, targetSize);

  const upData = uCtx.getImageData(0, 0, targetSize, targetSize);
  for (let i = 0; i < targetSize * targetSize; i++) {
    const v = upData.data[i * 4] / 255.0;
    const [r, g, b, a] = turboColor(v);
    upData.data[i * 4] = r;
    upData.data[i * 4 + 1] = g;
    upData.data[i * 4 + 2] = b;
    upData.data[i * 4 + 3] = a;
  }
  uCtx.putImageData(upData, 0, 0);

  return upCanvas.toDataURL("image/png");
}

// ---------- Real Sobel Edge Detection (Canvas API) ----------

/**
 * Computes genuine 2D Sobel gradient magnitude (Gx & Gy 3x3 kernels) over
 * perceptual luminance and renders high-contrast cyber-emerald edges on `targetCanvas`.
 */
export function computeSobelEdges(
  source: HTMLImageElement | HTMLCanvasElement,
  targetCanvas: HTMLCanvasElement,
  maxDim = 360
): void {
  const srcW = source instanceof HTMLImageElement ? source.naturalWidth || source.width : source.width;
  const srcH = source instanceof HTMLImageElement ? source.naturalHeight || source.height : source.height;
  if (srcW <= 0 || srcH <= 0) return;

  const scale = Math.min(1, maxDim / Math.max(srcW, srcH));
  const w = Math.max(3, Math.round(srcW * scale));
  const h = Math.max(3, Math.round(srcH * scale));

  targetCanvas.width = w;
  targetCanvas.height = h;
  const ctx = targetCanvas.getContext("2d");
  if (!ctx) return;

  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = "high";
  ctx.drawImage(source, 0, 0, w, h);

  const srcData = ctx.getImageData(0, 0, w, h);
  const pixels = srcData.data;
  const lum = new Float32Array(w * h);

  for (let i = 0; i < w * h; i++) {
    lum[i] =
      0.299 * pixels[i * 4] +
      0.587 * pixels[i * 4 + 1] +
      0.114 * pixels[i * 4 + 2];
  }

  const mag = new Float32Array(w * h);
  let maxMag = 0;

  for (let y = 1; y < h - 1; y++) {
    for (let x = 1; x < w - 1; x++) {
      const idx = y * w + x;
      const tl = lum[(y - 1) * w + (x - 1)];
      const tc = lum[(y - 1) * w + x];
      const tr = lum[(y - 1) * w + (x + 1)];
      const ml = lum[y * w + (x - 1)];
      const mr = lum[y * w + (x + 1)];
      const bl = lum[(y + 1) * w + (x - 1)];
      const bc = lum[(y + 1) * w + x];
      const br = lum[(y + 1) * w + (x + 1)];

      const gx = -tl + tr - 2 * ml + 2 * mr - bl + br;
      const gy = -tl - 2 * tc - tr + bl + 2 * bc + br;
      const g = Math.hypot(gx, gy);
      mag[idx] = g;
      if (g > maxMag) maxMag = g;
    }
  }

  const out = ctx.createImageData(w, h);
  const normScale = maxMag > 1e-5 ? 255 / (maxMag * 0.65) : 0;

  for (let i = 0; i < w * h; i++) {
    const val = Math.min(255, Math.round(mag[i] * normScale));
    // Dark background (#080c12) with sharp emerald-to-cyan gradient edges
    out.data[i * 4] = Math.round(val * 0.14);
    out.data[i * 4 + 1] = Math.min(255, Math.round(12 + val * 0.96));
    out.data[i * 4 + 2] = Math.min(255, Math.round(18 + val * 0.72));
    out.data[i * 4 + 3] = 255;
  }

  ctx.putImageData(out, 0, 0);
}

// ---------- Browser-Based ONNX Inference ----------

let wasmQueue: Promise<void> = Promise.resolve();

export async function predictInBrowser(
  img: HTMLImageElement | HTMLCanvasElement, signal?: AbortSignal
): Promise<PredictionResult> {
  signal?.throwIfAborted();
  await loadBrowserModel();
  if (!sessionPromise) throw new Error("ONNX Runtime session failed to initialize.");

  const [session, ort, meta, catalog] = await Promise.all([
    sessionPromise,
    getOrt(),
    getMetadata(),
    getCatalog(),
  ]);
  signal?.throwIfAborted();

  const pre = meta.preprocessing;
  const { tensorData, cropDataUrl, vegRatio, pixelStd, noiseRatio } = preprocessImage(
    img,
    pre.resize_shortest_edge,
    pre.crop_size,
    pre.image_mean,
    pre.image_std
  );

  const inputName = session.inputNames[0] || "pixel_values";
  const inputTensor = new ort.Tensor("float32", tensorData, [
    1,
    3,
    pre.crop_size,
    pre.crop_size,
  ]);

  const t0 = performance.now();
  const run = wasmQueue.then(() => {
    signal?.throwIfAborted();
    return session.run({ [inputName]: inputTensor });
  });
  wasmQueue = run.then(() => undefined, () => undefined);
  const outputs = await run;
  signal?.throwIfAborted();
  const inferenceTimeMs = Math.max(0.1, performance.now() - t0);

  const logitsTensor = outputs["logits"] || outputs[session.outputNames[0]];
  const logits = logitsTensor.data as Float32Array;
  const probs = softmax(logits, meta.temperature);

  const indices = probs.map((_, i) => i).sort((a, b) => probs[b] - probs[a]);
  const topIdx = indices[0];
  const topProb = probs[topIdx];
  const maxLogit = logits[topIdx];

  let entropy = 0;
  for (let i = 0; i < probs.length; i++) {
    const p = Math.max(probs[i], 1e-12);
    entropy -= p * Math.log(p);
  }
  const normalizedEntropy = entropy / Math.log(Math.max(probs.length, 2));

  const rawLabel = meta.id2label[String(topIdx)];
  const info = catalog.classes[rawLabel];
  const displayName = info?.displayName || rawLabel.replace(/___/g, " — ").replace(/_/g, " ");
  const crop = info?.crop || rawLabel.split("___")[0].replace(/_/g, " ");
  const diseaseType = info?.type || (rawLabel.toLowerCase().includes("healthy") ? "healthy" : "fungal");
  const severity = info?.severity || (diseaseType === "healthy" ? "Optimal" : "Moderate");

  const uncertaintyReasons = uncertainty(topProb, meta.uncertainty_threshold, normalizedEntropy, maxLogit, vegRatio, pixelStd, noiseRatio);
  const isUncertain = uncertaintyReasons.length > 0;
  const uncertaintyReason = uncertaintyReasons.map(r => r.message).join(" ") || null;

  const probabilities: ClassProbability[] = indices.map((idx) => {
    const clsRaw = meta.id2label[String(idx)];
    const clsInfo = catalog.classes[clsRaw];
    return {
      classId: idx,
      rawLabel: clsRaw,
      label: clsInfo?.displayName || clsRaw.replace(/___/g, " — ").replace(/_/g, " "),
      crop: clsInfo?.crop || clsRaw.split("___")[0].replace(/_/g, " "),
      prob: Number((probs[idx] * 100).toFixed(2)),
      color: clsInfo?.color || "#64748b",
    };
  });

  let gradcamDataUrl: string | null = null;
  const convTensor = outputs["conv_features"];
  if (convTensor && meta.classifier_weight) {
    gradcamDataUrl = renderGradCAMDataUrl(
      convTensor.data as Float32Array,
      convTensor.dims,
      topIdx,
      meta.classifier_weight,
      pre.crop_size
    );
  }

  return {
    predictedClass: rawLabel,
    displayName,
    crop,
    isTomato: crop.toLowerCase() === "tomato",
    scientificName: info?.scientificName || "",
    type: diseaseType,
    severity,
    color: info?.color || "#10b981",
    confidence: Number((topProb * 100).toFixed(2)),
    normalizedEntropy: Number(normalizedEntropy.toFixed(4)),
    isUncertain,
    uncertaintyReason,
    uncertaintyReasons,
    probabilities,
    diagnosis: info?.diagnosis || "",
    symptoms: info?.symptoms || [],
    treatment: info?.treatment || {
      organic: "Consult a qualified local agronomist.",
      chemical: "Follow local extension-approved crop protection guidelines.",
      cultural: "Ensure balanced watering and clean canopy ventilation.",
    },
    inferenceTimeMs: Number(inferenceTimeMs.toFixed(2)),
    engine: "onnxruntime-web",
    maxLogit: Number(maxLogit.toFixed(2)),
    gradcamDataUrl,
    gradcamNote: gradcamDataUrl
      ? "Genuine 7x7 last-conv Grad-CAM saliency upsampled to 224x224; visualizes spatial class attention, not lesion bounding boxes."
      : null,
    modelCropPreviewDataUrl: cropDataUrl,
  };
}

// ---------- FastAPI Backend Inference ----------

export async function predictViaBackend(
  file: File,
  apiUrl = getApiUrl(), signal?: AbortSignal
): Promise<PredictionResult> {
  signal?.throwIfAborted();
  if (!apiUrl) {
    throw new Error("Backend API URL is not configured (NEXT_PUBLIC_API_URL is unset).");
  }

  const formData = new FormData();
  formData.append("file", file);

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 20000);

  let res: Response;
  let data;
  try {
    res = await fetch(`${apiUrl}/predict?include_gradcam=true`, {
      method: "POST",
      body: formData,
      signal: signal ? AbortSignal.any([signal, controller.signal]) : controller.signal,
    });
    data = await res.json().catch((error: unknown) => {
      if (signal?.aborted || controller.signal.aborted) throw error;
      return null;
    });
    signal?.throwIfAborted();
    controller.signal.throwIfAborted();
  } catch {
    signal?.throwIfAborted();
    if (controller.signal.aborted) {
      throw new Error("Backend inference request timed out after 20 seconds.");
    }
    throw new Error(
      `Backend inference server unavailable at ${apiUrl}. Ensure the FastAPI server is running.`
    );
  } finally {
    clearTimeout(timer);
  }

  if (!res.ok) {
    const detail = data?.detail;
    const message = (typeof detail === "string" ? detail : detail?.message) || `Backend returned HTTP ${res.status}`;
    if (Array.isArray(detail?.reasons)) {
      throw new InvalidImage(message, detail.reasons.map((r: UncertaintyReason) => r.code));
    }
    throw new Error(message);
  }
  if (!data || !Array.isArray(data.probabilities) || typeof data.predicted_class !== "string") {
    throw new Error("The backend returned an invalid prediction response.");
  }

  const probabilities: ClassProbability[] = (data.probabilities || []).map(
    (p: {
      class_id: number;
      raw_label: string;
      label: string;
      crop: string;
      probability: number;
      color: string;
    }) => ({
      classId: p.class_id,
      rawLabel: p.raw_label,
      label: p.label,
      crop: p.crop,
      prob: p.probability,
      color: p.color,
    })
  );

  return {
    predictedClass: data.predicted_class,
    displayName: data.display_name,
    crop: data.crop,
    isTomato: Boolean(data.is_tomato),
    scientificName: data.scientific_name || "",
    type: data.type || "fungal",
    severity: data.severity || "Moderate",
    color: data.color || "#10b981",
    confidence: Number(data.confidence),
    normalizedEntropy: Number(data.normalized_entropy ?? 0),
    isUncertain: Boolean(data.is_uncertain),
    uncertaintyReason: data.uncertainty_reason || null,
    uncertaintyReasons: data.uncertainty_reasons || [],
    probabilities,
    diagnosis: data.diagnosis || "",
    symptoms: data.symptoms || [],
    treatment: data.treatment || {
      organic: "",
      chemical: "",
      cultural: "",
    },
    inferenceTimeMs: Number(data.inference_latency_ms),
    engine: "fastapi-onnx",
    maxLogit: data.max_logit != null ? Number(data.max_logit) : undefined,
    gradcamDataUrl: data.gradcam_heatmap || null,
    gradcamNote: data.gradcam_note || null,
    modelCropPreviewDataUrl: data.model_crop_preview || null,
  };
}
