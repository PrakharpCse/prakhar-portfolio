"use client";

import { useEffect, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Leaf,
  AlertTriangle,
  CheckCircle2,
  Zap,
  Upload,
  RefreshCw,
  Pill,
  Info,
  Loader2,
  XCircle,
  ChevronDown,
  ChevronUp,
  Server,
  Cpu,
} from "lucide-react";
import { sfx } from "./audio";
import { computeSobelEdges } from "../lib/plantDiseaseModel";
import type { usePlantScanner } from "./usePlantScanner";

export function PlantDiseaseVisualizer({scanner, isEmbedded = false}: {
  scanner: ReturnType<typeof usePlantScanner>; isEmbedded?: boolean;
}) {
  const {apiUrl, setActive, filterMode, setFilterMode, uploadedImage, uploadedImageEl,
    inferenceMode, engineStatus, engineStatusError, prediction, isInferring, isLoadingSample, inferenceError,
    showAllClasses, setShowAllClasses, handleFileUpload, handleSwitchEngine, handleSampleImage, handleClearImage, handleRescan} = scanner;
  const fileInputRef = useRef<HTMLInputElement>(null);
  const visibleSobelCanvasRef = useRef<HTMLCanvasElement>(null);
  const visibleGradcamCanvasRef = useRef<HTMLCanvasElement>(null);
  useEffect(() => { setActive(true); }, [setActive]);

  // Compute genuine Sobel Edge Map onto visible canvas whenever edges tab is active
  useEffect(() => {
    if (filterMode === "edges" && prediction && uploadedImageEl && visibleSobelCanvasRef.current) {
      computeSobelEdges(uploadedImageEl, visibleSobelCanvasRef.current);
    }
  }, [filterMode, prediction, uploadedImageEl]);

  // Composite genuine Grad-CAM heatmap over the exact 224x224 tensor crop preview
  useEffect(() => {
    if (
      filterMode !== "gradcam" ||
      !visibleGradcamCanvasRef.current ||
      !prediction?.gradcamDataUrl
    ) {
      return;
    }

    const canvas = visibleGradcamCanvasRef.current;
    const baseSrc = prediction.modelCropPreviewDataUrl || uploadedImage;
    if (!baseSrc) return;

    const baseImg = new Image();
    const camImg = new Image();
    let loaded = 0;

    const drawComposite = () => {
      loaded += 1;
      if (loaded < 2) return;
      canvas.width = 224;
      canvas.height = 224;
      const ctx = canvas.getContext("2d");
      if (!ctx) return;
      ctx.clearRect(0, 0, 224, 224);
      ctx.drawImage(baseImg, 0, 0, 224, 224);
      ctx.drawImage(camImg, 0, 0, 224, 224);
    };

    baseImg.onload = drawComposite;
    camImg.onload = drawComposite;
    baseImg.src = baseSrc;
    camImg.src = prediction.gradcamDataUrl;
    return () => { camImg.onload = null; baseImg.onload = null; };
  }, [filterMode, prediction, uploadedImage]);

  const ambientColor = prediction && !prediction.isUncertain && prediction.isTomato ? prediction.color : "#10b981";

  const renderStatusBadge = () => {
    if (engineStatus === "loading") {
      return (
        <span className="px-1.5 py-0.5 rounded text-[10px] font-bold bg-amber-500/20 border border-amber-500/40 text-amber-300 flex items-center gap-1">
          <Loader2 className="w-3 h-3 animate-spin" />
          LOADING MODEL...
        </span>
      );
    }
    if (engineStatus === "ready") {
      return (
        <span className="px-1.5 py-0.5 rounded text-[10px] font-bold bg-emerald-500/20 border border-emerald-500/40 text-emerald-400">
          {inferenceMode === "backend" ? "FASTAPI ONNX READY" : "ONNX WASM READY"}
        </span>
      );
    }
    if (engineStatus !== "error") return null;
    return (
      <span
        className="px-1.5 py-0.5 rounded text-[10px] font-bold bg-red-500/20 border border-red-500/40 text-red-400 flex items-center gap-1"
        title={engineStatusError || "Model unavailable"}
      >
        <XCircle className="w-3 h-3" />
        {inferenceMode === "backend" ? "BACKEND UNAVAILABLE" : "MODEL UNAVAILABLE"}
      </span>
    );
  };

  return (
    <div
      className={`w-full rounded-2xl bg-[#0a0d14] border border-white/10 overflow-hidden shadow-2xl relative ${
        isEmbedded ? "" : "p-4 sm:p-6"
      }`}
    >
      {/* Background Cyberpunk Ambient Glow */}
      <div className="absolute inset-0 bg-grid-mesh opacity-20 pointer-events-none" />
      <div
        className="absolute top-0 right-0 w-80 h-80 rounded-full blur-3xl pointer-events-none transition-all duration-700 opacity-20"
        style={{ backgroundColor: ambientColor }}
      />

      {/* Header HUD Bar */}
      <div className="relative z-10 flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-white/10 font-mono text-xs">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-lg bg-emerald-500/10 border border-emerald-500/30 flex items-center justify-center text-emerald-400">
            <Leaf className="w-4 h-4 animate-pulse" />
          </div>
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <span className="font-syne font-bold text-white text-sm">
                AI TOMATO LEAF ANALYSIS SYSTEM
              </span>
              {renderStatusBadge()}
            </div>
            <p className="text-[11px] text-slate-400">
              Pretrained MobileNetV2 (10 supported tomato classes) •{" "}
              {inferenceMode === "backend" ? "FastAPI CPU Runtime" : "In-Browser ONNX Runtime Web"}
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {/* Engine Mode Selector (shown when API URL is configured, or let users inspect active runtime) */}
          {apiUrl && (
            <div className="flex items-center gap-1 bg-[#121622] p-1 rounded-xl border border-white/10">
              <button
                type="button"
                onClick={() => handleSwitchEngine("browser")}
                className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold transition-all flex items-center gap-1 ${
                  inferenceMode === "browser"
                    ? "bg-cyan-500/20 text-cyan-300 border border-cyan-500/40"
                    : "text-slate-400 hover:text-white"
                }`}
              >
                <Cpu className="w-3 h-3" />
                <span>Browser ONNX</span>
              </button>
              <button
                type="button"
                onClick={() => handleSwitchEngine("backend")}
                className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold transition-all flex items-center gap-1 ${
                  inferenceMode === "backend"
                    ? "bg-cyan-500/20 text-cyan-300 border border-cyan-500/40"
                    : "text-slate-400 hover:text-white"
                }`}
              >
                <Server className="w-3 h-3" />
                <span>FastAPI API</span>
              </button>
            </div>
          )}

          {/* View Filter Toggles */}
          <div className="flex items-center gap-1 bg-[#121622] p-1 rounded-xl border border-white/10">
            <button
              type="button"
              onClick={() => {
                sfx.playClick();
                setFilterMode("rgb");
              }}
              className={`px-3 py-1 rounded-lg text-xs font-semibold transition-all disabled:opacity-40 ${
                filterMode === "rgb"
                  ? "bg-emerald-500 text-black font-bold shadow-md shadow-emerald-500/20"
                  : "text-slate-400 hover:text-white"
              }`}
            >
              Original Image
            </button>
            <button
              type="button"
              disabled={!prediction}
              onClick={() => {
                sfx.playClick();
                setFilterMode("edges");
              }}
              className={`px-3 py-1 rounded-lg text-xs font-semibold transition-all disabled:opacity-40 ${
                filterMode === "edges"
                  ? "bg-emerald-500 text-black font-bold shadow-md shadow-emerald-500/20"
                  : "text-slate-400 hover:text-white"
              }`}
            >
              Sobel Edge Map
            </button>
            <button
              type="button"
              disabled={!prediction?.gradcamDataUrl}
              onClick={() => {
                sfx.playClick();
                setFilterMode("gradcam");
              }}
              className={`px-3 py-1 rounded-lg text-xs font-semibold transition-all disabled:opacity-40 ${
                filterMode === "gradcam"
                  ? "bg-emerald-500 text-black font-bold shadow-md shadow-emerald-500/20"
                  : "text-slate-400 hover:text-white"
              }`}
            >
              Grad-CAM Heatmap
            </button>
          </div>
        </div>
      </div>

      <p className="relative z-10 mt-3 text-xs font-space leading-relaxed text-slate-300">
        Analyse the health of a tomato leaf with pretrained MobileNetV2. Upload a clear photo of one isolated leaf and keep fruit out of the frame.
      </p>
      <details className="relative z-10 mt-2 text-xs font-space text-slate-300">
        <summary className="cursor-pointer font-semibold text-emerald-300">Model Information &amp; Limitations</summary>
        <p className="mt-2 leading-relaxed">
          This educational scanner supports 10 tomato classes and displays scores from all 38 model classes. Non-tomato winners are marked Unsupported Crop. Earlier multi-crop testing found 18/18 clean images and 4/18 real-world photos correct. This small sample does not establish field or tomato-only accuracy. High-confidence results can be wrong, including on unsupported images. Symptoms and severity are catalog information.
        </p>
      </details>

      {/* Main Grid: Visualizer Stage & Diagnosis Panel */}
      <div className="relative z-10 py-5 grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left Column: Interactive Leaf Viewport & Controls */}
        <div className="lg:col-span-6 space-y-4">
          {/* Leaf Viewport Container */}
          <div className="relative w-full aspect-[4/3] rounded-2xl bg-gradient-to-b from-[#111622] to-[#0c0f17] border border-white/15 overflow-hidden flex items-center justify-center p-4 group">
            <div className="absolute inset-0 bg-grid-mesh opacity-30 pointer-events-none" />

            <div className="relative w-full h-full max-w-[340px] max-h-[260px] flex items-center justify-center">
              {uploadedImage && uploadedImageEl ? (
                <>
                  {/* Mode 1: Raw RGB image */}
                  {(filterMode === "rgb" || !prediction) && (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={uploadedImage}
                      alt="Uploaded plant leaf for disease classification"
                      className="w-full h-full object-contain filter drop-shadow-[0_15px_30px_rgba(0,0,0,0.8)] rounded-lg"
                    />
                  )}

                  {/* Mode 2: Real 2D Sobel Edge Map canvas */}
                  {filterMode === "edges" && prediction && (
                      <canvas
                        ref={visibleSobelCanvasRef}
                        aria-label="Computed Sobel edge map"
                        className="w-full h-full object-contain rounded-lg border border-emerald-500/20"
                      />
                  )}

                  {/* Mode 3: Genuine 7x7->224x224 Grad-CAM Saliency Map overlaid on 224x224 center crop */}
                  {filterMode === "gradcam" && prediction &&
                    (prediction?.gradcamDataUrl ? (
                      <div className="flex flex-col items-center justify-center gap-1.5 w-full h-full">
                        <canvas
                          ref={visibleGradcamCanvasRef}
                          aria-label="CNN Grad-CAM class activation heatmap overlay"
                          className="max-w-[224px] max-h-[224px] w-auto h-auto rounded-lg border border-cyan-500/30 shadow-lg"
                        />
                        <span className="text-[9px] font-mono text-slate-400 text-center">
                          7×7 Last-Conv Class Saliency (224×224 Center Crop) • Not Lesion Segmentation
                        </span>
                      </div>
                    ) : (
                      <div className="text-center font-mono text-xs text-slate-400 px-4">
                        Grad-CAM is unavailable for this result.
                      </div>
                    ))}
                </>
              ) : (
                <div className="text-center space-y-2 px-4">
                  <Upload className="w-8 h-8 mx-auto text-emerald-400" />
                  <p className="text-sm font-syne font-semibold text-slate-100">Tomato leaf image input</p>
                  <p className="text-xs font-space text-slate-400">Choose a photograph to begin analysis.</p>
                </div>
              )}

              {/* Inference Loading Overlay */}
              {isInferring && (
                <div className="absolute inset-0 flex items-center justify-center bg-black/50 backdrop-blur-sm rounded-xl z-20">
                  <div className="flex flex-col items-center gap-2">
                    <Loader2 className="w-8 h-8 text-emerald-400 animate-spin" />
                    <span className="text-xs font-mono text-emerald-300 font-bold">
                      RUNNING CNN INFERENCE...
                    </span>
                  </div>
                </div>
              )}
            </div>

            {/* Scanning Laser Line Animation */}
            {isInferring && (
              <motion.div
                initial={{ top: "0%" }}
                animate={{ top: ["0%", "100%", "0%"] }}
                transition={{ duration: 1.2, repeat: Infinity, ease: "linear" }}
                className="absolute left-0 right-0 h-1 bg-gradient-to-r from-transparent via-emerald-400 to-transparent shadow-[0_0_15px_#10b981] z-20 pointer-events-none"
              >
                <div className="absolute right-4 -top-3 px-2 py-0.5 rounded bg-black/80 font-mono text-[9px] text-emerald-300 font-bold border border-emerald-500/50">
                  SCANNING TENSOR
                </div>
              </motion.div>
            )}

            {/* Viewport Corner HUD Indicators (flex-wrapped so badges never collide on narrow mobile viewports) */}
            <div className="absolute top-2.5 inset-x-2.5 flex flex-wrap items-center justify-between gap-1.5 pointer-events-none z-10">
              <div className="flex items-center gap-2 font-mono text-[10px] text-slate-400 bg-black/75 backdrop-blur-md px-2.5 py-1 rounded-md border border-white/10">
                <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
                <span>{prediction ? "INPUT // 224×224" : "IMAGE INPUT"}</span>
              </div>

              {prediction && <div className="font-mono text-[10px] text-slate-300 bg-black/75 backdrop-blur-md px-2.5 py-1 rounded-md border border-white/10">
                LATENCY: {prediction.inferenceTimeMs.toFixed(1)}ms
              </div>}
            </div>

            <div className="absolute bottom-2.5 inset-x-2.5 flex flex-wrap items-center justify-between gap-1.5 pointer-events-none z-10">
              <div className="font-mono text-[10px] text-slate-300 bg-black/75 backdrop-blur-md px-2.5 py-1 rounded-md border border-white/10">
                <span>MODE: {prediction ? filterMode.toUpperCase() : "ORIGINAL"}</span>
              </div>

              <div className="font-mono text-[10px] bg-black/75 backdrop-blur-md px-2.5 py-1 rounded-md border border-white/10">
                {prediction ? (
                  <span className="text-cyan-400 font-bold flex items-center gap-1">
                    <Zap className="w-3 h-3" />
                    LIVE ({prediction.engine === "fastapi-onnx" ? "API" : "WASM"})
                  </span>
                ) : inferenceError || isInferring || isLoadingSample ? (
                  <span className="text-red-400 font-bold flex items-center gap-1">
                    <AlertTriangle className="w-3 h-3" />
                    {isInferring || isLoadingSample ? "PROCESSING" : "NO VALID RESULT"}
                  </span>
                ) : (
                  <span className="text-amber-400 font-bold flex items-center gap-1">
                    <Info className="w-3 h-3" />
                    AWAITING IMAGE
                  </span>
                )}
              </div>
            </div>
          </div>

          {/* Error & Uncertainty Banners */}
          <AnimatePresence>
            {inferenceError && (
              <motion.div
                initial={{ opacity: 0, y: -8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                className="p-3.5 rounded-xl bg-red-500/10 border border-red-500/40 space-y-2 text-xs font-mono text-red-300"
              >
                <div className="flex items-start gap-2">
                  <XCircle className="w-4 h-4 text-red-400 shrink-0 mt-0.5" />
                  <div>
                    <p className="font-bold text-red-400">
                      {inferenceError.reasons.length ? "IMAGE REJECTED" : "INFERENCE ERROR"}
                    </p>
                    <p className="text-[11px] font-space text-red-200/90 mt-0.5">{inferenceError.message}</p>
                    {inferenceError.reasons.length > 0 && (
                      <ul className="text-[11px] font-space text-red-200/90 mt-0.5">
                        {inferenceError.reasons.map(({code, message}) => <li key={code}>{message}</li>)}
                      </ul>
                    )}
                  </div>
                </div>
                {inferenceMode === "backend" && (
                  <button
                    type="button"
                    onClick={() => handleSwitchEngine("browser")}
                    className="px-3 py-1.5 rounded-lg bg-white/10 hover:bg-white/15 border border-white/15 text-[11px] text-cyan-300 font-bold transition-colors"
                  >
                    Switch to In-Browser ONNX Runtime Web
                  </button>
                )}
              </motion.div>
            )}

            {prediction?.isUncertain && (
              <motion.div
                initial={{ opacity: 0, y: -8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                className="p-3.5 rounded-xl bg-amber-500/10 border border-amber-500/40 flex items-start gap-2.5 text-xs font-mono text-amber-300"
              >
                <AlertTriangle className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
                <div>
                  <p className="font-bold text-amber-300">
                    WHY THE RESULT IS INCONCLUSIVE
                  </p>
                  <ul className="text-[11px] font-space text-amber-200/90 mt-0.5">
                    {prediction.uncertaintyReasons.map(({code, message}) => <li key={code}>{message}</li>)}
                  </ul>
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          <div className="space-y-2">
            {/* Custom Upload Button */}
            <div className="pt-1">
              <input
                type="file"
                ref={fileInputRef}
                onChange={handleFileUpload}
                accept="image/jpeg,image/png,image/webp,image/bmp"
                className="hidden"
              />
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="w-full py-2.5 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-slate-300 hover:text-white font-mono text-xs font-semibold transition-all flex items-center justify-center gap-2"
              >
                <Upload className="w-3.5 h-3.5 text-emerald-400" />
                <span>Upload Tomato Leaf Photo (.jpg / .png / .webp / .bmp)</span>
              </button>
            </div>
            <div className="flex flex-wrap items-center gap-3 font-mono text-xs">
              <button type="button" onClick={() => void handleSampleImage()} disabled={isLoadingSample}
                className="px-3 py-2 rounded-lg border border-white/10 text-emerald-300 hover:border-emerald-400/40 disabled:opacity-50">
                {isLoadingSample ? "Loading Sample Image..." : "Try Sample Image"}
              </button>
              {(uploadedImage || inferenceError || isLoadingSample) && (
                <button type="button" onClick={handleClearImage} className="px-3 py-2 text-slate-300 hover:text-white">
                  Clear Image
                </button>
              )}
            </div>
            <p className="text-[11px] font-space text-slate-400">
              Sample photograph from <a className="text-emerald-300 underline" href="https://huggingface.co/datasets/mohanty/PlantVillage">PlantVillage</a> by Mohanty, Hughes and Salathé · <a className="text-emerald-300 underline" href="https://creativecommons.org/licenses/by-sa/3.0/">CC BY-SA 3.0</a>.
            </p>
          </div>
        </div>

        {/* Right Column: Analysis and Catalog Reference */}
        <div className="lg:col-span-6 space-y-4">
          {!prediction ? (
            <div className="p-6 rounded-2xl bg-gradient-to-b from-[#111622] to-[#0c0e14] border border-white/10 space-y-4 shadow-xl min-h-[340px] flex flex-col justify-center items-center text-center">
              {isInferring ? (
                <>
                  <Loader2 className="w-10 h-10 text-emerald-400 animate-spin" />
                  <h4 className="font-syne text-lg font-bold text-white">
                    Running MobileNetV2 Forward Pass...
                  </h4>
                  <p className="text-xs font-space text-slate-400 max-w-sm">
                    Resizing shortest edge to 256px, center-cropping to 224×224, normalizing RGB channels, and computing 38-class softmax logits &amp; Grad-CAM features.
                  </p>
                </>
              ) : inferenceError ? (
                <>
                  <XCircle className="w-10 h-10 text-red-400" />
                  <h4 className="font-syne text-lg font-bold text-white">
                    {inferenceError?.reasons.length ? "Choose Another Image" : "Classification Failed"}
                  </h4>
                  <p className="text-xs font-space text-red-300/90 max-w-md">
                    {inferenceError?.message || "Unable to produce a valid diagnosis for the uploaded file."}
                  </p>
                  <p className="text-[11px] font-mono text-slate-500">
                    Choose a sharp photo of one tomato leaf, centered and evenly lit.
                  </p>
                </>
              ) : (
                <>
                  {isLoadingSample ? <Loader2 className="w-10 h-10 text-emerald-400 animate-spin" /> : <Leaf className="w-10 h-10 text-emerald-400" />}
                  <h4 className="font-syne text-lg font-bold text-white">{isLoadingSample ? "Loading Sample Image" : "Awaiting Analysis"}</h4>
                  <p className="text-xs font-space text-slate-400 max-w-sm">Upload a tomato leaf photograph or try the sample image to run live model inference.</p>
                </>
              )}
            </div>
          ) : (
            (() => {
              const { displayName: name, scientificName, severity, confidence, diagnosis, symptoms, treatment, probabilities: allProbs } = prediction;
              const isUncertain = prediction.isUncertain;
              const isUnsupported = !prediction.isTomato;
              const visibleProbs = showAllClasses ? allProbs : allProbs.slice(0, 5);

              return (
                <>
                  {/* Top Diagnosis Card */}
                  <div className="p-5 rounded-2xl bg-gradient-to-b from-[#111622] to-[#0c0e14] border border-white/10 space-y-4 shadow-xl">
                    <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/10 pb-3">
                      <div>
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="text-[10px] font-mono text-slate-400 uppercase tracking-widest font-bold">
                            DIAGNOSTIC OUTCOME
                          </span>
                          {isUncertain ? (
                            <span className="px-1.5 py-0.5 rounded text-[9px] font-mono font-bold bg-amber-500/20 border border-amber-500/40 text-amber-300">
                              INCONCLUSIVE ANALYSIS
                            </span>
                          ) : (
                            <span className="px-1.5 py-0.5 rounded text-[9px] font-mono font-bold bg-cyan-500/20 border border-cyan-500/40 text-cyan-300">
                              LIVE CNN OUTPUT
                            </span>
                          )}
                          {isUnsupported && prediction && (
                            <span className="px-1.5 py-0.5 rounded text-[9px] font-mono font-bold bg-indigo-500/20 border border-indigo-500/40 text-indigo-300">
                              TOP-RANKED CROP · {prediction.crop.toUpperCase()}
                            </span>
                          )}
                        </div>
                        <h4 className={`font-syne text-xl sm:text-2xl font-bold mt-0.5 ${isUncertain || isUnsupported ? "text-amber-300" : "text-white"}`}>
                          {isUnsupported ? "Unsupported Crop" : isUncertain ? "Inconclusive Analysis" : name}
                        </h4>
                        <p className="text-xs font-mono text-slate-400 italic">
                          {isUncertain
                            ? "Image or model uncertainty"
                            : isUnsupported ? "The highest model score belongs to a non-tomato class."
                            : scientificName + ` • Class: ${prediction.predictedClass}`}
                        </p>
                      </div>

                      <div className="flex items-center gap-2">
                        {isUncertain ? (
                          <span className="px-2.5 py-1 rounded-lg text-xs font-mono font-bold bg-amber-500/20 border border-amber-500/50 text-amber-400">
                            INCONCLUSIVE
                          </span>
                        ) : !isUnsupported && (
                          <span
                            className={`px-2.5 py-1 rounded-lg text-xs font-mono font-bold border ${
                              severity === "Critical"
                                ? "bg-red-500/20 border-red-500/50 text-red-400 animate-pulse"
                                : severity === "High"
                                ? "bg-orange-500/20 border-orange-500/50 text-orange-400"
                                : severity === "Moderate"
                                ? "bg-amber-500/20 border-amber-500/50 text-amber-400"
                                : "bg-emerald-500/20 border-emerald-500/50 text-emerald-400"
                            }`}
                          >
                            CATALOG RISK · {severity.toUpperCase()}
                          </span>
                        )}

                        {prediction && (
                          <span className="px-2 py-1 rounded-lg text-[10px] font-mono font-bold bg-slate-500/20 border border-slate-500/30 text-slate-300">
                            ⚡ {prediction.inferenceTimeMs.toFixed(1)}ms
                          </span>
                        )}
                      </div>
                    </div>

                    {/* Unverified Model Candidate (Requirement 8) */}
                    {isUncertain && prediction && (
                      <div className="p-3.5 rounded-xl bg-amber-500/10 border border-amber-500/30 space-y-1.5">
                        <div className="flex items-center gap-2">
                          <AlertTriangle className="w-4 h-4 text-amber-400 shrink-0" />
                          <span className="text-xs font-mono font-bold text-amber-300 uppercase tracking-wider">
                            Unverified Model Candidate: {prediction.displayName}
                          </span>
                        </div>
                        <p className="text-[11px] font-space text-slate-300 leading-relaxed">
                          Model probability <strong className="text-white font-mono">{prediction.confidence.toFixed(1)}%</strong> among the 38 known classes. This candidate needs independent confirmation.
                        </p>
                      </div>
                    )}

                    <p className="text-xs font-space text-slate-300 leading-relaxed">
                      {isUnsupported
                        ? "This scanner supports tomato leaves only. Try a clear photograph of a tomato leaf rather than the fruit."
                        : isUncertain ? "Recapture a single tomato leaf before interpreting this result." : diagnosis}
                    </p>

                    {/* Confidence Probability Bars */}
                    <div className="space-y-2 pt-1">
                      <div className="flex items-center justify-between font-mono text-xs">
                        <span className="text-slate-400 font-semibold uppercase text-[10px] tracking-wider">
                          {isUncertain ? "Unverified Softmax Distribution (38 Classes)" : "Calibrated Softmax Distribution (38 Classes)"}
                        </span>
                        <span className="text-white font-bold">
                          {confidence.toFixed(1)}% {isUncertain ? "CANDIDATE MATCH" : "MODEL PROBABILITY"}
                        </span>
                      </div>

                      <div className="space-y-1.5 max-h-60 overflow-y-auto pr-1">
                        {visibleProbs.map((item) => (
                          <div key={item.rawLabel} className="space-y-1">
                            <div className="flex items-center justify-between text-[11px] font-mono gap-2">
                              <span className="text-slate-300 truncate">{item.label}</span>
                              <span className="font-bold shrink-0" style={{ color: item.color }}>
                                {item.prob.toFixed(2)}%
                              </span>
                            </div>
                            <div className="w-full h-1.5 bg-white/5 rounded-full overflow-hidden">
                              <motion.div
                                initial={{ width: 0 }}
                                animate={{ width: `${Math.max(item.prob, 0.5)}%` }}
                                transition={{ duration: 0.4, ease: "easeOut" }}
                                className="h-full rounded-full"
                                style={{ backgroundColor: item.color }}
                              />
                            </div>
                          </div>
                        ))}
                      </div>

                      {allProbs.length > 5 && (
                        <button
                          type="button"
                          onClick={() => setShowAllClasses((v) => !v)}
                          className="text-[11px] font-mono text-emerald-400 hover:text-emerald-300 flex items-center gap-1 pt-1"
                        >
                          {showAllClasses ? (
                            <>
                              <ChevronUp className="w-3.5 h-3.5" />
                              <span>Show Top 5 Classes</span>
                            </>
                          ) : (
                            <>
                              <ChevronDown className="w-3.5 h-3.5" />
                              <span>Inspect All {allProbs.length} Model Classes</span>
                            </>
                          )}
                        </button>
                      )}
                    </div>

                    {/* Catalog Profile Reference Symptoms (Requirement 11) */}
                    {!isUncertain && !isUnsupported && (
                      <div className="space-y-1.5 pt-2 border-t border-white/10">
                        <p className="text-[11px] font-space text-slate-400 pb-0.5">
                          Symptoms and severity shown here come from the class catalog. The scanner only predicts the class.
                        </p>
                        {symptoms.length > 0 && (
                          <span className="text-[10px] font-mono text-slate-400 uppercase tracking-widest font-semibold">
                            Catalog Reference Symptoms
                          </span>
                        )}
                        <div className="space-y-1">
                          {symptoms.map((sym, idx) => (
                            <div
                              key={idx}
                              className="flex items-start gap-2 text-xs font-mono text-slate-300"
                            >
                              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0 mt-0.5" />
                              <span>{sym}</span>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>

                  {/* Treatment Box or Photography Guidance Box (Requirements 9 & 10) */}
                  {isUncertain || isUnsupported ? (
                    <div className="p-4 sm:p-5 rounded-2xl bg-[#090b10] border border-amber-500/30 space-y-3 font-mono text-xs shadow-lg">
                      <div className="flex items-center gap-2 text-amber-400 font-bold border-b border-white/10 pb-2">
                        <Info className="w-4 h-4 text-amber-400 shrink-0" />
                        <span>GUIDANCE FOR CAPTURING A CLEARER TOMATO LEAF PHOTOGRAPH</span>
                      </div>

                      <div className="space-y-2.5 text-[11px] font-space text-slate-300">
                        <p className="text-slate-200">
                          These steps can make leaf details easier to see.
                        </p>
                        <ul className="space-y-2 text-slate-300">
                          <li className="flex items-start gap-2">
                            <span className="text-emerald-400 font-bold font-mono shrink-0">1.</span>
                            <span><strong className="text-white">Isolate a single leaf blade:</strong> Place one leaf flat against a clean, plain, neutral background (such as white paper, neutral cardboard, or a solid dark matte surface) rather than cluttered garden soil or stems.</span>
                          </li>
                          <li className="flex items-start gap-2">
                            <span className="text-emerald-400 font-bold font-mono shrink-0">2.</span>
                            <span><strong className="text-white">Diffuse, uniform illumination:</strong> Photograph under bright, indirect daylight. Avoid harsh direct sun glare, flash hotspots, or high-contrast cast shadows across the leaf lamina.</span>
                          </li>
                          <li className="flex items-start gap-2">
                            <span className="text-emerald-400 font-bold font-mono shrink-0">3.</span>
                            <span><strong className="text-white">Direct top-down angle:</strong> Hold the camera lens parallel to the leaf surface so the blade fills 70–80% of the field of view without steep perspective distortion.</span>
                          </li>
                          <li className="flex items-start gap-2">
                            <span className="text-emerald-400 font-bold font-mono shrink-0">4.</span>
                            <span><strong className="text-white">Sharp focus on leaf venation:</strong> Tap to ensure sharp camera focus directly on leaf veins and lesion margins, eliminating motion or lens blur.</span>
                          </li>
                          <li className="flex items-start gap-2">
                            <span className="text-emerald-400 font-bold font-mono shrink-0">5.</span>
                            <span><strong className="text-white">Domain confirmation:</strong> Confirm the plant is a tomato and photograph a leaf rather than the fruit.</span>
                          </li>
                        </ul>
                      </div>
                    </div>
                  ) : (
                    <div className="p-4 sm:p-5 rounded-2xl bg-[#090b10] border border-white/10 space-y-3 font-mono text-xs">
                      <div className="flex items-center justify-between border-b border-white/10 pb-2">
                        <div className="flex items-center gap-2 text-emerald-400 font-bold">
                          <Pill className="w-4 h-4" />
                          <span>CATALOG MANAGEMENT REFERENCE</span>
                        </div>
                      </div>

                      <div className="space-y-2.5 text-[11px]">
                        <div className="p-2.5 rounded-xl bg-white/5 border border-white/5 space-y-1">
                          <span className="text-[#e65c24] font-bold uppercase text-[10px]">
                            🌿 Biological &amp; Organic:
                          </span>
                          <p className="text-slate-300 font-space">{treatment.organic}</p>
                        </div>

                        <div className="p-2.5 rounded-xl bg-white/5 border border-white/5 space-y-1">
                          <span className="text-cyan-400 font-bold uppercase text-[10px]">
                            🧪 Chemical Control Guidance
                          </span>
                          <p className="text-slate-300 font-space">
                            Confirm the disease with a local agricultural extension service before choosing any pesticide.
                          </p>
                        </div>

                        <div className="p-2.5 rounded-xl bg-white/5 border border-white/5 space-y-1">
                          <span className="text-amber-400 font-bold uppercase text-[10px]">
                            🚜 Cultural &amp; Preventive Canopy Practice:
                          </span>
                          <p className="text-slate-300 font-space">{treatment.cultural}</p>
                        </div>
                      </div>
                    </div>
                  )}
                </>
              );
            })()
          )}

          {/* Trigger Scan Button */}
          {uploadedImage && <button
            type="button"
            onClick={handleRescan}
            disabled={isInferring}
            className="w-full py-3.5 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-500 hover:opacity-95 text-black font-mono font-bold text-xs tracking-wider shadow-lg shadow-emerald-500/20 active:scale-98 transition-all flex items-center justify-center gap-2 disabled:opacity-60"
          >
            <RefreshCw className={`w-4 h-4 ${isInferring ? "animate-spin" : ""}`} />
            <span>
              {isInferring ? "RUNNING CNN INFERENCE..." : "RE-RUN ANALYSIS"}
            </span>
          </button>}
        </div>
      </div>
    </div>
  );
}
