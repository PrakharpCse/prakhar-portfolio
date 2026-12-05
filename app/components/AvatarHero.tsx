"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { Volume2, VolumeX, Sparkles } from "lucide-react";
import { ScrambleText } from "./ScrambleText";
import { sfx } from "./audio";

export function AvatarHero() {
  const [sfxEnabled, setSfxEnabled] = useState(true);
  const [isTapped, setIsTapped] = useState(false);

  const toggleSfx = () => {
    const nextState = !sfxEnabled;
    setSfxEnabled(nextState);
    sfx.enabled = nextState;
    sfx.playToggle(nextState);
  };

  const handleAvatarTap = () => {
    sfx.playAvatarTap();
    setIsTapped(true);
    setTimeout(() => setIsTapped(false), 800);
  };

  return (
    <section className="relative min-h-screen w-full bg-[#0c0d0e] text-[#f4f3ef] overflow-hidden flex flex-col justify-between pt-20 pb-8 px-4 sm:px-8">
      {/* Background Mesh & Radial Beams */}
      <div className="absolute inset-0 bg-grid-mesh opacity-20 pointer-events-none" />
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[700px] h-[700px] bg-gradient-to-tr from-[#e65c24]/15 via-orange-600/5 to-cyan-500/10 rounded-full blur-[140px] pointer-events-none" />

      {/* Top HUD Line */}
      <div className="relative z-20 flex items-center justify-between w-full max-w-7xl mx-auto pt-4">
        {/* Left Pill */}
        <div className="flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#16171a] border border-white/10 shadow-lg font-mono text-xs">
          <div className="w-6 h-6 rounded-full bg-slate-800 border border-white/20 overflow-hidden flex items-center justify-center">
            <span className="text-[10px] font-bold text-[#e65c24]">PP</span>
          </div>
          <span className="font-semibold text-white tracking-wider">PRAKHAR P.</span>
          <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
        </div>

        {/* Right SFX & Location Pills */}
        <div className="flex items-center gap-3 font-mono text-xs">
          <button
            onClick={toggleSfx}
            onMouseEnter={() => sfx.playHover()}
            className="flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#16171a] border border-white/10 hover:border-[#e65c24]/50 transition-all text-slate-300 hover:text-white active:scale-95"
          >
            {sfxEnabled ? (
              <>
                <Volume2 className="w-3.5 h-3.5 text-[#e65c24]" />
                <span>SFX ON</span>
              </>
            ) : (
              <>
                <VolumeX className="w-3.5 h-3.5 text-slate-500" />
                <span>SFX OFF</span>
              </>
            )}
          </button>
          <div className="hidden sm:flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-[#16171a] border border-white/10 text-slate-400">
            <span>ADAMAS // KOLKATA</span>
          </div>
        </div>
      </div>

      {/* Centerpiece: Kinetic Text & Real Developer Portrait Cutout */}
      <div className="relative z-10 max-w-7xl mx-auto w-full flex-1 flex flex-col items-center justify-center my-8">
        <div className="relative w-full text-center flex flex-col items-center justify-center">
          {/* Background Giant Kinetic Display Typography */}
          <div className="select-none font-syne font-extrabold text-5xl sm:text-7xl lg:text-9xl tracking-tighter uppercase leading-none opacity-95 space-y-1 sm:space-y-2">
            <div className="text-transparent bg-clip-text bg-gradient-to-r from-white via-slate-200 to-slate-400">
              <ScrambleText text="WELCOME" />
            </div>
            <div className="text-[#e65c24] drop-shadow-[0_0_35px_rgba(230,92,36,0.35)]">
              <ScrambleText text="LET'S EXPLORE" />
            </div>
          </div>

          {/* Real Photo Portrait Cutout Standing On Top Of Text */}
          <motion.div
            animate={{
              y: isTapped ? [0, -25, 0] : [0, -12, 0],
              scale: isTapped ? 1.06 : 1,
            }}
            transition={{
              y: {
                duration: 4,
                repeat: Infinity,
                repeatType: "reverse",
                ease: "easeInOut",
              },
              scale: { duration: 0.3 },
            }}
            onClick={handleAvatarTap}
            onMouseEnter={() => sfx.playHover()}
            className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-[52%] cursor-pointer group z-20"
          >
            <div className="relative w-52 h-52 sm:w-68 sm:h-68 lg:w-80 lg:h-80 flex items-center justify-center">
              {/* Drop Glow behind Cutout */}
              <div className="absolute inset-4 rounded-full bg-[#e65c24]/20 blur-3xl group-hover:bg-[#e65c24]/35 transition-all duration-500 pointer-events-none" />
              
              {/* Developer Portrait */}
              <img
                src="/prakhar-portrait.webp"
                alt="Prakhar Piyush Developer Portrait"
                className="w-full h-full rounded-full object-cover object-center filter drop-shadow-[0_15px_30px_rgba(0,0,0,0.8)] group-hover:drop-shadow-[0_20px_40px_rgba(230,92,36,0.5)] transition-all duration-300"
              />
            </div>
          </motion.div>

          {/* Clean Badge Below Portrait */}
          <div className="mt-32 sm:mt-40 z-20">
            <button
              onClick={handleAvatarTap}
              onMouseEnter={() => sfx.playHover()}
              className="px-4 py-1.5 rounded-full bg-[#16171a]/90 backdrop-blur-md border border-[#e65c24]/40 text-[#e65c24] hover:bg-[#e65c24] hover:text-white font-mono text-[11px] tracking-wider transition-all duration-300 shadow-lg shadow-orange-500/20 active:scale-95 flex items-center gap-2"
            >
              <Sparkles className="w-3.5 h-3.5" />
              <span># PORTRAIT // PRAKHAR PIYUSH</span>
            </button>
          </div>
        </div>
      </div>

      {/* Bottom HUD Bar */}
      <div className="relative z-20 w-full max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4 font-mono text-xs pt-4 border-t border-white/10 text-slate-400">
        {/* Left Subtitle */}
        <div className="text-center sm:text-left space-y-0.5">
          <p className="text-white font-semibold">
            Hey, glad you&apos;re here. Take a look around.
          </p>
          <p className="text-slate-500 text-[11px]">
            Prakhar Piyush // Portfolio 2026
          </p>
        </div>

        {/* Right Scroll Indicator */}
        <a
          href="#main-hero"
          onClick={() => sfx.playClick()}
          onMouseEnter={() => sfx.playHover()}
          className="flex items-center gap-3 text-slate-300 hover:text-[#e65c24] transition-colors group"
        >
          <span className="tracking-widest uppercase text-[11px] font-bold">
            SCROLL TO EXPLORE
          </span>
          <div className="w-5 h-8 rounded-full border-2 border-slate-400 group-hover:border-[#e65c24] flex items-start justify-center p-1 transition-colors">
            <div className="w-1.5 h-2 bg-[#e65c24] rounded-full animate-bounce" />
          </div>
        </a>
      </div>
    </section>
  );
}
