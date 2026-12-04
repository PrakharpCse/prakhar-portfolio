"use client";

import { useState, useEffect } from "react";
import { createPortal } from "react-dom";
import { motion, AnimatePresence } from "framer-motion";
import { FolderGit2, ExternalLink, Zap, Cpu, Database, Radio, Sparkles, X, Maximize2, Leaf } from "lucide-react";
import { GithubIcon } from "./icons";
import { CrowdMonitorVisualizer } from "./CrowdMonitorVisualizer";
import { PlantDiseaseVisualizer } from "./PlantDiseaseVisualizer";
import { usePlantScanner } from "./usePlantScanner";
import { sfx } from "./audio";

interface Project {
  id: string;
  title: string;
  category: "iot" | "api" | "web";
  description: string;
  longDescription: string;
  tags: string[];
  metrics: string;
  github?: string;
  demoUrl?: string;
  featured: boolean;
  bannerType: "iot" | "api" | "web";
}

const projectsList: Project[] = [
  {
    id: "crowd-density-monitoring",
    title: "Crowd Density Monitoring & Alert System",
    category: "iot",
    description:
      "IoT crowd monitoring system using ESP32 & IR sensors to track entry, exit, and real-time crowd count with threshold alerts and Flask REST API dashboard.",
    longDescription:
      "Implemented a crowd monitoring system using ESP32 and IR sensors to track entry, exit, and crowd count. Developed Flask REST APIs for sensor-data collection, retrieval, and logging. Added threshold-based alerts and a web dashboard for monitoring crowd statistics.",
    tags: ["Python", "Flask", "REST APIs", "JavaScript", "ESP32", "IR Sensors"],
    metrics: "📡 Real-Time IoT Telemetry & Alerts",
    github: "https://github.com/PrakharpCse/crowd-density-monitoring-system",
    bannerType: "iot",
    featured: true,
  },
  {
    id: "plant-disease-detection",
    title: "Tomato Leaf Disease Detection System",
    category: "api",
    description:
      "An educational scanner for 10 tomato leaf health and disease classifications. Runs pretrained MobileNetV2 in the browser or through FastAPI.",
    longDescription:
      "The scanner shows model scores, uncertainty signals, and Grad-CAM overlays. It retains the full 38-class ranking and flags non-tomato winners as Unsupported Crop.",
    tags: ["Python", "Machine Learning", "Image Classification", "Computer Vision", "Model Prediction"],
    metrics: "🍃 Automated Leaf Image Classification",
    bannerType: "api",
    featured: true,
  },
  {
    id: "student-rental-platform",
    title: "Student Rental Platform",
    category: "web",
    description:
      "Full-stack rental marketplace connecting students with property owners, featuring Supabase Auth, SQL database operations, and role-based views.",
    longDescription:
      "Created a web platform connecting students with property owners for student rental listings. Integrated Supabase for authentication, database operations, and property data management. Implemented responsive interfaces, property listings, and role-based functionality for students and owners.",
    tags: ["Next.js", "JavaScript", "Supabase", "Authentication", "SQL", "Role-Based Access"],
    metrics: "🏠 Multi-Role Property Marketplace",
    bannerType: "web",
    featured: true,
  },
];

export function Projects() {
  const scanner = usePlantScanner();
  const [activeFilter, setActiveFilter] = useState("all");
  const [isSimulatorOpen, setIsSimulatorOpen] = useState(false);
  const [isPlantScannerOpen, setIsPlantScannerOpen] = useState(false);
  const [featuredTwinTab, setFeaturedTwinTab] = useState<"crowd" | "plant">("crowd");

  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    if (!isSimulatorOpen && !isPlantScannerOpen) return;
    const root = document.documentElement;
    const body = document.body;
    const scrollX = window.scrollX;
    const scrollY = window.scrollY;
    const scrollbarWidth = window.innerWidth - root.clientWidth;
    const paddingRight = parseFloat(getComputedStyle(body).paddingRight) || 0;
    const changes: Array<() => void> = [];

    const lockStyle = (element: HTMLElement, property: string, value: string) => {
      const previous = element.style.getPropertyValue(property);
      const priority = element.style.getPropertyPriority(property);
      element.style.setProperty(property, value, "important");
      changes.push(() => {
        if (previous) element.style.setProperty(property, previous, priority);
        else element.style.removeProperty(property);
      });
    };

    lockStyle(root, "overflow", "hidden");
    lockStyle(root, "overscroll-behavior", "none");
    lockStyle(root, "scroll-behavior", "auto");
    lockStyle(body, "overflow", "hidden");
    lockStyle(body, "position", "fixed");
    lockStyle(body, "top", `-${scrollY}px`);
    lockStyle(body, "left", `-${scrollX}px`);
    lockStyle(body, "width", "100%");
    lockStyle(body, "box-sizing", "border-box");
    if (scrollbarWidth > 0) {
      lockStyle(body, "padding-right", `${paddingRight + scrollbarWidth}px`);
    }

    // Prevent interaction and scrolling in the underlying portfolio.
    const main = document.querySelector("main");
    const wasInert = main?.inert ?? false;
    const previousFocus = document.activeElement;
    if (main) main.inert = true;
    const frame = requestAnimationFrame(() => {
      document.querySelector<HTMLElement>("[data-project-modal]")?.focus({ preventScroll: true });
    });

    return () => {
      cancelAnimationFrame(frame);
      if (main) main.inert = wasInert;
      // Restore scroll-behavior last to avoid smooth scrolling on close.
      const restoreScrollBehavior = changes.splice(2, 1)[0];
      changes.reverse().forEach((restore) => restore());
      window.scrollTo(scrollX, scrollY);
      restoreScrollBehavior();
      if (previousFocus instanceof HTMLElement) previousFocus.focus({ preventScroll: true });
    };
  }, [isSimulatorOpen, isPlantScannerOpen]);

  // Keep twin tab synced with filter
  const currentTwinTab = activeFilter === "iot" ? "crowd" : activeFilter === "api" ? "plant" : featuredTwinTab;

  const filteredProjects =
    activeFilter === "all"
      ? projectsList
      : projectsList.filter((p) => p.category === activeFilter);

  return (
    <section id="projects" className="section-wrapper scroll-mt-24 relative bg-[#0c0d0e]">
      <motion.div
        initial={{ opacity: 0, y: 30 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, margin: "-80px" }}
        transition={{ duration: 0.6 }}
        className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10"
      >
        {/* Section Header */}
        <div className="space-y-2 mb-10">
          <div className="inline-flex items-center gap-2 text-xs font-mono text-[#e65c24] tracking-widest uppercase font-semibold">
            <FolderGit2 className="w-4 h-4" />
            <span>FEATURED WORK &amp; BUILD</span>
          </div>
          <h2 className="font-syne text-4xl sm:text-5xl font-bold text-white tracking-tight">
            PROJECTS &amp; <span className="text-gradient-orange">BUILD SHOWCASE</span>
          </h2>
          <p className="text-slate-400 font-space text-sm sm:text-base max-w-xl">
            Selected academic and practical projects built using Python, Flask, Machine Learning, Web technologies, and IoT microcontrollers.
          </p>
        </div>

        {/* Filter Tabs */}
        <div className="flex flex-wrap items-center justify-between gap-4 mb-8">
          <div className="flex flex-wrap gap-2">
            {[
              { id: "all", label: "All Projects" },
              { id: "iot", label: "IoT & Hardware" },
              { id: "api", label: "ML & Backend APIs" },
              { id: "web", label: "Web Applications" },
            ].map((tab) => (
              <button
                key={tab.id}
                onClick={() => {
                  sfx.playClick();
                  setActiveFilter(tab.id);
                  if (tab.id === "iot") setFeaturedTwinTab("crowd");
                  if (tab.id === "api") setFeaturedTwinTab("plant");
                }}
                className={`px-4 py-2 rounded-xl text-xs font-mono font-medium transition-all duration-200 border ${
                  activeFilter === tab.id
                    ? "bg-[#e65c24] text-white border-[#e65c24] shadow-lg shadow-orange-500/20"
                    : "bg-white/5 text-slate-300 border-white/10 hover:border-white/20 hover:text-white"
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          {/* Interactive Twin Showcase Selector Pill (for All View) */}
          {activeFilter === "all" && (
            <div className="flex items-center gap-1.5 p-1 rounded-xl bg-white/5 border border-white/10 font-mono text-xs">
              <span className="text-[10px] text-slate-400 px-2 font-semibold uppercase">Interactive Twin:</span>
              <button
                onClick={() => { sfx.playClick(); setFeaturedTwinTab("crowd"); }}
                className={`px-3 py-1 rounded-lg text-xs font-bold transition-all flex items-center gap-1.5 ${
                  featuredTwinTab === "crowd"
                    ? "bg-[#e65c24] text-white shadow-md shadow-orange-500/20"
                    : "text-slate-400 hover:text-white"
                }`}
              >
                <Radio className="w-3.5 h-3.5" />
                <span>IoT Crowd Twin</span>
              </button>
              <button
                onClick={() => { sfx.playClick(); setFeaturedTwinTab("plant"); }}
                className={`px-3 py-1 rounded-lg text-xs font-bold transition-all flex items-center gap-1.5 ${
                  featuredTwinTab === "plant"
                    ? "bg-emerald-500 text-black shadow-md shadow-emerald-500/20"
                    : "text-slate-400 hover:text-white"
                }`}
              >
                <Leaf className="w-3.5 h-3.5" />
                <span>AI Leaf Scanner</span>
              </button>
            </div>
          )}
        </div>

        {/* FEATURED INTERACTIVE SYSTEM BANNER */}
        {(activeFilter === "all" || activeFilter === "iot" || activeFilter === "api") && (
          <motion.div
            key={currentTwinTab}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4 }}
            className="mb-14"
          >
            {currentTwinTab === "crowd" ? (
              /* Crowd Density Banner */
              <div className="p-[1px] rounded-2xl bg-gradient-to-r from-[#e65c24]/50 via-cyan-500/30 to-purple-500/30 shadow-2xl">
                <div className="p-5 sm:p-7 rounded-2xl bg-[#0b0e14]/95 backdrop-blur-md border border-white/10 space-y-6">
                  <div className="flex flex-wrap items-center justify-between gap-4 border-b border-white/10 pb-5">
                    <div className="space-y-1">
                      <div className="flex items-center gap-2 text-xs font-mono text-[#e65c24] font-bold">
                        <span className="w-2 h-2 rounded-full bg-[#e65c24] animate-ping" />
                        <span>FEATURED HARDWARE TWIN • REAL-TIME IOT TELEMETRY</span>
                      </div>
                      <h3 className="font-syne text-2xl sm:text-3xl font-bold text-white">
                        Crowd Density Monitoring &amp; Alert System
                      </h3>
                      <p className="text-xs sm:text-sm font-space text-slate-300 max-w-2xl leading-relaxed">
                        Physical IoT architecture engineered with an ESP32 microcontroller, bidirectional optical IR beam sensors (GPIO 26 &amp; 27), automated threshold buzzer alerts (GPIO 25), and Flask REST API live streaming.
                      </p>
                    </div>

                    <div className="flex flex-wrap items-center gap-3 font-mono text-xs">
                      <button
                        onClick={() => {
                          sfx.playAvatarTap();
                          setIsSimulatorOpen(true);
                        }}
                        className="px-4 py-2.5 rounded-xl bg-gradient-to-r from-[#e65c24] to-[#ff7043] text-white font-bold tracking-wider hover:opacity-95 active:scale-95 transition-all shadow-lg shadow-orange-500/20 flex items-center gap-2"
                      >
                        <Maximize2 className="w-4 h-4" />
                        <span>EXPAND SIMULATOR</span>
                      </button>

                      <a
                        href="https://github.com/PrakharpCse/crowd-density-monitoring-system"
                        target="_blank"
                        rel="noopener noreferrer"
                        className="px-4 py-2.5 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-slate-200 hover:text-white transition-all flex items-center gap-2 hover:border-[#e65c24]/50 font-bold"
                      >
                        <GithubIcon className="w-4 h-4" />
                        <span>GitHub Repository</span>
                        <ExternalLink className="w-3.5 h-3.5 text-[#e65c24]" />
                      </a>
                    </div>
                  </div>

                  {/* Embedded Live Hardware Visualizer */}
                  <CrowdMonitorVisualizer isEmbedded={true} />
                </div>
              </div>
            ) : (
              /* Plant Disease AI Scanner Banner */
              <div className="p-[1px] rounded-2xl bg-gradient-to-r from-emerald-500/50 via-teal-500/30 to-amber-500/30 shadow-2xl">
                <div className="p-5 sm:p-7 rounded-2xl bg-[#0b0e14]/95 backdrop-blur-md border border-white/10 space-y-6">
                  <div className="flex flex-wrap items-center justify-between gap-4 border-b border-white/10 pb-5">
                    <div className="space-y-1">
                      <div className="flex items-center gap-2 text-xs font-mono text-emerald-400 font-bold">
                        <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping" />
                        <span>FEATURED COMPUTER VISION TWIN • LIVE CNN DIAGNOSIS</span>
                      </div>
                      <h3 className="font-syne text-2xl sm:text-3xl font-bold text-white">
                        Tomato Leaf Disease Detection System
                      </h3>
                      <p className="text-xs sm:text-sm font-space text-slate-300 max-w-2xl leading-relaxed">
                        Explore 10 tomato leaf health and disease classifications with browser ONNX or FastAPI, Grad-CAM, and uncertainty guidance. Upload a tomato leaf photograph rather than a picture of the fruit.
                      </p>
                    </div>

                    <div className="flex flex-wrap items-center gap-3 font-mono text-xs">
                      <button
                        onClick={() => {
                          sfx.playAvatarTap();
                          setIsPlantScannerOpen(true);
                        }}
                        className="px-4 py-2.5 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-500 text-black font-bold tracking-wider hover:opacity-95 active:scale-95 transition-all shadow-lg shadow-emerald-500/20 flex items-center gap-2"
                      >
                        <Maximize2 className="w-4 h-4" />
                        <span>EXPAND AI SCANNER</span>
                      </button>

                      <a
                        href="https://github.com/PrakharpCse"
                        target="_blank"
                        rel="noopener noreferrer"
                        className="px-4 py-2.5 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-slate-200 hover:text-white transition-all flex items-center gap-2 hover:border-emerald-500/50 font-bold"
                      >
                        <GithubIcon className="w-4 h-4" />
                        <span>GitHub Profile</span>
                        <ExternalLink className="w-3.5 h-3.5 text-emerald-400" />
                      </a>
                    </div>
                  </div>

                  {/* Embedded Live Plant Disease Visualizer */}
                  <PlantDiseaseVisualizer scanner={scanner} isEmbedded />
                </div>
              </div>
            )}
          </motion.div>
        )}

        {/* Section Sub-heading for Full Grid */}
        <div className="flex items-center justify-between mb-6 font-mono text-xs text-slate-400">
          <span className="uppercase tracking-widest font-semibold flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-[#e65c24]" />
            ALL PROJECT REPOSITORIES &amp; BUILDS
          </span>
          <span className="text-[11px] text-slate-500">3 SELECTED PROJECTS</span>
        </div>

        {/* Projects Grid */}
        <motion.div layout className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-8">
          <AnimatePresence mode="popLayout">
            {filteredProjects.map((project) => (
              <motion.div
                layout
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.95 }}
                transition={{ duration: 0.4 }}
                key={project.id}
                className="bento-card rounded-2xl border border-white/10 overflow-hidden flex flex-col justify-between group hover:border-[#e65c24]/50"
              >
                {/* Abstract Visual Header */}
                <div className="h-44 bg-gradient-to-br from-[#121622] to-[#0c0e14] p-5 border-b border-white/10 relative overflow-hidden flex flex-col justify-between">
                  <div className="absolute inset-0 bg-grid-mesh opacity-30" />
                  <div className="absolute -right-10 -bottom-10 w-32 h-32 bg-[#e65c24]/10 rounded-full blur-2xl group-hover:bg-[#e65c24]/20 transition-all" />

                  <div className="flex items-center justify-between relative z-10">
                    <span className="px-2.5 py-1 rounded-md text-[10px] font-mono font-semibold bg-white/10 border border-white/10 text-slate-200 backdrop-blur-md">
                      {project.metrics}
                    </span>
                    {project.featured && (
                      <span className="px-2.5 py-1 rounded-md text-[10px] font-mono font-bold bg-[#e65c24]/20 border border-[#e65c24]/40 text-[#e65c24]">
                        FEATURED
                      </span>
                    )}
                  </div>

                  <div className="relative z-10 flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl bg-[#e65c24]/10 border border-[#e65c24]/30 flex items-center justify-center text-[#e65c24]">
                      {project.bannerType === "iot" ? (
                        <Cpu className="w-5 h-5" />
                      ) : project.bannerType === "api" ? (
                        <Database className="w-5 h-5" />
                      ) : (
                        <Zap className="w-5 h-5" />
                      )}
                    </div>
                    <div>
                      <span className="text-[10px] font-mono text-slate-400 uppercase tracking-widest">
                        {project.category.toUpperCase()}
                      </span>
                      <h4 className="font-syne font-bold text-white text-sm line-clamp-1 group-hover:text-[#e65c24] transition-colors">
                        {project.title}
                      </h4>
                    </div>
                  </div>
                </div>

                {/* Card Body */}
                <div className="p-6 flex-1 flex flex-col justify-between space-y-5">
                  <div className="space-y-3">
                    <p className="text-xs font-space text-slate-300 leading-relaxed">
                      {project.description}
                    </p>

                    {/* Tags */}
                    <div className="flex flex-wrap gap-1.5 pt-2">
                      {project.tags.map((tag) => (
                        <span
                          key={tag}
                          className="px-2.5 py-1 rounded-md bg-white/5 border border-white/5 text-[11px] font-mono text-slate-300"
                        >
                          {tag}
                        </span>
                      ))}
                    </div>
                  </div>

                  {/* Links Footer */}
                  <div className="pt-4 border-t border-white/10 flex items-center justify-between">
                    {project.github && <a
                      href={project.github}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex items-center gap-2 text-xs font-mono text-slate-300 hover:text-white hover:underline transition-colors"
                    >
                      <GithubIcon className="w-4 h-4" />
                      <span>Repository</span>
                    </a>}

                    {project.id === "crowd-density-monitoring" ? (
                      <button
                        onClick={() => {
                          sfx.playAvatarTap();
                          setIsSimulatorOpen(true);
                        }}
                        className="flex items-center gap-1.5 px-3 py-1 rounded-lg bg-[#e65c24]/20 border border-[#e65c24]/40 text-[#e65c24] hover:bg-[#e65c24] hover:text-white text-xs font-mono font-bold transition-all"
                      >
                        <Sparkles className="w-3.5 h-3.5" />
                        <span>Live Twin</span>
                      </button>
                    ) : project.id === "plant-disease-detection" ? (
                      <button
                        onClick={() => {
                          sfx.playAvatarTap();
                          setIsPlantScannerOpen(true);
                        }}
                        className="flex items-center gap-1.5 px-3 py-1 rounded-lg bg-emerald-500/20 border border-emerald-500/40 text-emerald-400 hover:bg-emerald-500 hover:text-black text-xs font-mono font-bold transition-all"
                      >
                        <Leaf className="w-3.5 h-3.5" />
                        <span>AI Scanner</span>
                      </button>
                    ) : project.demoUrl ? (
                      <a
                        href={project.demoUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="flex items-center gap-1.5 text-xs font-mono font-semibold text-[#e65c24] hover:text-orange-400 transition-colors"
                      >
                        <span>Live Demo</span>
                        <ExternalLink className="w-3.5 h-3.5" />
                      </a>
                    ) : (
                      <span className="text-[11px] font-mono text-slate-500">Academic Build</span>
                    )}
                  </div>
                </div>
              </motion.div>
            ))}
          </AnimatePresence>
        </motion.div>

        {mounted && createPortal(
          <>
        {/* FULLSCREEN / MODAL EXPAND FOR IOT SIMULATOR */}
        <AnimatePresence>
          {isSimulatorOpen && (
            <div className="fixed inset-0 z-[9999] overflow-hidden overscroll-none flex items-center justify-center p-3 sm:p-6 bg-black/85 backdrop-blur-md">
              <motion.div
                initial={{ opacity: 0, scale: 0.95, y: 20 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.95, y: 20 }}
                transition={{ duration: 0.3 }}
                data-project-modal
                role="dialog"
                aria-modal="true"
                aria-label="Project simulator"
                tabIndex={-1}
                className="w-full max-w-5xl max-h-[calc(100dvh-1.5rem)] sm:max-h-[calc(100dvh-3rem)] overflow-y-auto overscroll-contain touch-pan-y outline-none rounded-2xl bg-[#0c0d12] border border-[#e65c24]/50 shadow-2xl relative"
              >
                {/* Modal Top Header */}
                <div className="sticky top-0 z-30 flex items-center justify-between px-6 py-4 bg-[#0e121c]/95 backdrop-blur-md border-b border-white/10">
                  <div className="flex items-center gap-2 text-xs font-mono text-[#e65c24]">
                    <Radio className="w-4 h-4 animate-pulse" />
                    <span className="font-bold tracking-wider">CROWD DENSITY HARDWARE TWIN &amp; IOT SIMULATOR</span>
                  </div>
                  <button
                    onClick={() => {
                      sfx.playClick();
                      setIsSimulatorOpen(false);
                    }}
                    className="p-1.5 rounded-lg bg-white/10 hover:bg-white/20 text-slate-300 hover:text-white transition-colors"
                    title="Close simulator modal"
                  >
                    <X className="w-5 h-5" />
                  </button>
                </div>

                {/* Modal Content */}
                <div className="p-4 sm:p-6">
                  <CrowdMonitorVisualizer onClose={() => setIsSimulatorOpen(false)} />
                </div>
              </motion.div>
            </div>
          )}
        </AnimatePresence>

        {/* FULLSCREEN / MODAL EXPAND FOR PLANT DISEASE AI SCANNER */}
        <AnimatePresence>
          {isPlantScannerOpen && (
            <div className="fixed inset-0 z-[9999] overflow-hidden overscroll-none flex items-center justify-center p-3 sm:p-6 bg-black/85 backdrop-blur-md">
              <motion.div
                initial={{ opacity: 0, scale: 0.95, y: 20 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.95, y: 20 }}
                transition={{ duration: 0.3 }}
                data-project-modal
                role="dialog"
                aria-modal="true"
                aria-label="Tomato leaf disease scanner"
                tabIndex={-1}
                className="w-full max-w-5xl max-h-[calc(100dvh-1.5rem)] sm:max-h-[calc(100dvh-3rem)] overflow-y-auto overscroll-contain touch-pan-y outline-none rounded-2xl bg-[#0c0d12] border border-emerald-500/50 shadow-2xl relative"
              >
                {/* Modal Top Header */}
                <div className="sticky top-0 z-30 flex items-center justify-between px-6 py-4 bg-[#0e121c]/95 backdrop-blur-md border-b border-white/10">
                  <div className="flex items-center gap-2 text-xs font-mono text-emerald-400">
                    <Leaf className="w-4 h-4 animate-pulse" />
                    <span className="font-bold tracking-wider">TOMATO LEAF COMPUTER VISION TWIN &amp; AI SCANNER</span>
                  </div>
                  <button
                    onClick={() => {
                      sfx.playClick();
                      setIsPlantScannerOpen(false);
                    }}
                    className="p-1.5 rounded-lg bg-white/10 hover:bg-white/20 text-slate-300 hover:text-white transition-colors"
                    title="Close scanner modal"
                  >
                    <X className="w-5 h-5" />
                  </button>
                </div>

                {/* Modal Content */}
                <div className="p-4 sm:p-6">
                  <PlantDiseaseVisualizer scanner={scanner} />
                </div>
              </motion.div>
            </div>
          )}
        </AnimatePresence>
          </>,
          document.body
        )}
      </motion.div>
    </section>
  );
}
