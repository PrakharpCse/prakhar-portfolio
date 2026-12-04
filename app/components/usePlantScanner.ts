"use client";

import { useEffect, useRef, useState } from "react";
import { InvalidImage, checkDimensions, checkImageEncoding, type UncertaintyReason } from "../lib/leafImage";
import { sfx } from "./audio";
import {
  checkBackendHealth,
  getApiUrl,
  getInitialInferenceMode,
  loadBrowserModel,
  predictInBrowser,
  predictViaBackend,
  type EngineLoadStatus,
  type InferenceMode,
  type PredictionResult,
} from "../lib/plantDiseaseModel";

const ALLOWED_EXTENSIONS = /\.(jpe?g|png|webp|bmp)$/i;
const ALLOWED_MIME_TYPES = new Set([
  "image/jpeg",
  "image/jpg",
  "image/png",
  "image/webp",
  "image/bmp",
]);
const MAX_UPLOAD_BYTES = 10 * 1024 * 1024;

export function usePlantScanner() {
  const apiUrl = getApiUrl();
  const [active, setActive] = useState(false);
  const [filterMode, setFilterMode] = useState<"rgb" | "edges" | "gradcam">("rgb");
  const [uploadedImage, setUploadedImage] = useState<string | null>(null);
  const [uploadedImageEl, setUploadedImageEl] = useState<HTMLImageElement | null>(null);
  const [inferenceMode, setInferenceMode] = useState<InferenceMode>(getInitialInferenceMode);
  const [engineStatus, setEngineStatus] = useState<EngineLoadStatus>("idle");
  const [engineStatusError, setEngineStatusError] = useState<string | null>(null);
  const [prediction, setPrediction] = useState<PredictionResult | null>(null);
  const [isInferring, setIsInferring] = useState(false);
  const [isLoadingSample, setIsLoadingSample] = useState(false);
  const [inferenceError, setInferenceError] = useState<{ message: string; reasons: UncertaintyReason[] } | null>(null);
  const [showAllClasses, setShowAllClasses] = useState(false);
  const current = useRef<{ file: File; url: string; image?: HTMLImageElement } | null>(null);
  const request = useRef<AbortController | null>(null);
  const readiness = useRef<{ mode: InferenceMode; controller: AbortController } | null>(null);

  useEffect(() => () => {
    request.current?.abort();
    if (current.current) URL.revokeObjectURL(current.current.url);
  }, []);

  useEffect(() => {
    if (!active) return;
    const controller = new AbortController();
    readiness.current = { mode: inferenceMode, controller };
    setEngineStatus("loading");
    setEngineStatusError(null);
    async function initialize() {
      if (inferenceMode === "browser") await loadBrowserModel();
      else {
        const health = await checkBackendHealth(apiUrl, controller.signal);
        if (!health.ok) throw new Error(health.error || "Model unavailable.");
      }
    }
    initialize().then(() => {
      if (!controller.signal.aborted) setEngineStatus("ready");
    }).catch((error: Error) => {
      if (!controller.signal.aborted) {
        setEngineStatus("error");
        setEngineStatusError(error.message);
      }
    });
    return () => controller.abort();
  }, [active, apiUrl, inferenceMode]);

  function invalidate() {
    request.current?.abort();
    request.current = null;
    setPrediction(null);
    setInferenceError(null);
    setIsInferring(false);
    setIsLoadingSample(false);
    setShowAllClasses(false);
  }

  function clearUpload() {
    if (current.current) URL.revokeObjectURL(current.current.url);
    current.current = null;
    setUploadedImage(null);
    setUploadedImageEl(null);
  }

  async function classify(mode: InferenceMode) {
    const input = current.current;
    if (!input) return;
    invalidate();
    // The controller identity is also the request ID for non-abortable decode/WASM work.
    const controller = new AbortController();
    request.current = controller;
    const latest = () => request.current === controller && !controller.signal.aborted;
    setIsInferring(true);
    sfx.playScanTone();
    try {
      let img = input.image;
      if (!img) {
        await checkImageEncoding(input.file);
        if (!latest()) return;
        img = new Image();
        img.src = input.url;
        try {
          await img.decode();
        } catch {
          throw new InvalidImage("The image could not be decoded. Choose a readable JPG, PNG, WebP or BMP.");
        }
        if (!latest()) return;
        checkDimensions(img.naturalWidth, img.naturalHeight);
        input.image = img;
        setUploadedImageEl(img);
      }
      const result = mode === "browser"
        ? await predictInBrowser(img, controller.signal)
        : await predictViaBackend(input.file, apiUrl, controller.signal);
      if (!latest()) return;
      if (readiness.current?.mode === mode) readiness.current.controller.abort();
      setPrediction(result);
      setEngineStatus("ready");
      setEngineStatusError(null);
      sfx.playScanSuccess();
    } catch (error) {
      if (latest()) {
        setInferenceError({
          message: error instanceof Error ? error.message : "Classification failed.",
          reasons: error instanceof InvalidImage ? error.reasons : [],
        });
      }
    } finally {
      if (latest()) {
        request.current = null;
        setIsInferring(false);
      }
    }
  }

  function handleSwitchEngine(mode: InferenceMode) {
    if (mode === inferenceMode) return;
    sfx.playClick();
    readiness.current?.controller.abort();
    setInferenceMode(mode);
    invalidate();
    void classify(mode);
  }

  function handleClearImage() {
    invalidate();
    clearUpload();
    setFilterMode("rgb");
  }

  function selectFile(file: File) {
    handleClearImage();
    if (!file.size || file.size > MAX_UPLOAD_BYTES || !ALLOWED_EXTENSIONS.test(file.name) ||
        (file.type && !ALLOWED_MIME_TYPES.has(file.type.toLowerCase()))) {
      const error = new InvalidImage("Choose a nonempty JPG, PNG, WebP or BMP up to 10 MB.");
      setInferenceError({ message: error.message, reasons: error.reasons });
      return;
    }
    const url = URL.createObjectURL(file);
    current.current = {file, url};
    setUploadedImage(url);
    void classify(inferenceMode);
  }

  function handleFileUpload(event: React.ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (file) selectFile(file);
  }

  async function handleSampleImage() {
    handleClearImage();
    const controller = new AbortController();
    request.current = controller;
    setIsLoadingSample(true);
    try {
      const response = await fetch("/samples/tomato-healthy.jpg", { signal: controller.signal });
      if (!response.ok) throw new Error("The sample image could not be loaded.");
      const image = await response.blob();
      if (request.current === controller && !controller.signal.aborted) {
        selectFile(new File([image], "tomato-healthy.jpg", { type: "image/jpeg" }));
      }
    } catch {
      if (request.current === controller && !controller.signal.aborted) {
        setInferenceError({ message: "The sample image could not be loaded. Try uploading a tomato leaf photo.", reasons: [] });
      }
    } finally {
      if (request.current === controller) {
        request.current = null;
        setIsLoadingSample(false);
      }
    }
  }

  function handleRescan() {
    if (current.current) void classify(inferenceMode);
  }

  return {apiUrl, setActive, filterMode, setFilterMode, uploadedImage, uploadedImageEl,
    inferenceMode, engineStatus, engineStatusError, prediction, isInferring, isLoadingSample, inferenceError,
    showAllClasses, setShowAllClasses, handleFileUpload, handleSwitchEngine, handleSampleImage, handleClearImage, handleRescan};
}
