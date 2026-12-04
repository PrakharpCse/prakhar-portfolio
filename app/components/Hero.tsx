"use client";

import { motion, type Variants } from "framer-motion";
import { TerminalPlayground } from "./Terminal";
import { ScrambleText } from "./ScrambleText";

const containerVariants: Variants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: 0.12,
      delayChildren: 0.1,
    },
  },
};

const itemVariants: Variants = {
  hidden: { opacity: 0, y: 24 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.5 },
  },
};

export function Hero() {
  return (
    <section id="main-hero" className="relative pt-24 pb-20 md:pt-32 md:pb-32 overflow-hidden bg-[#0c0d0e]">
      {/* Background Mesh Grid Overlay */}
      <div className="absolute inset-0 bg-grid-mesh opacity-30 pointer-events-none" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10 space-y-8">
        {/* Top HUD Status Bar */}
        <div className="flex flex-wrap items-center justify-between gap-4 py-3 border-b border-white/10 font-mono text-xs text-slate-400">
          <div className="flex items-center gap-3">
            <span className="w-2.5 h-2.5 rounded-full bg-[#e65c24]" />
            <span className="font-bold text-white tracking-widest uppercase">PRAKHAR PIYUSH</span>
            <span className="text-slate-600">/</span>
            <span>KOLKATA, INDIA</span>
            <span className="text-slate-600">/</span>
            <span className="flex items-center gap-1.5 text-emerald-400 font-semibold">
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping" />
              OPEN TO OPPORTUNITIES
            </span>
          </div>

          <div className="hidden lg:flex items-center gap-6 text-slate-300 font-medium">
            <a href="#about" className="hover:text-[#e65c24] transition-colors">PHILOSOPHY</a>
            <a href="#skills" className="hover:text-[#e65c24] transition-colors">SKILLS</a>
            <a href="#education" className="hover:text-[#e65c24] transition-colors">JOURNEY</a>
            <a href="#projects" className="hover:text-[#e65c24] transition-colors">WORK</a>
            <a href="#contact" className="hover:text-[#e65c24] transition-colors">CONTACT</a>
            <a href="https://github.com/PrakharpCse" target="_blank" rel="noopener noreferrer" className="text-[#e65c24] hover:underline font-bold">
              GITHUB ↗
            </a>
          </div>
        </div>

        {/* Sub-HUD Line */}
        <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-mono text-slate-400">
          <div className="flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-[#e65c24]" />
            <span>PORTFOLIO / 2026</span>
            <span>·</span>
            <span className="text-slate-200">B.TECH CSE (2027)</span>
          </div>
          <div className="flex items-center gap-4">
            <span>ADAMAS UNIVERSITY</span>
            <span className="text-[#e65c24] font-bold">CGPA: 7.26 / 10</span>
          </div>
        </div>

        {/* Top Giant Kinetic Headline (Full Width - Zero Overlap) */}
        <motion.div
          variants={itemVariants}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true }}
          className="space-y-3 text-left pt-2 pb-4 border-b border-white/10"
        >
          <span className="text-xs font-mono text-[#e65c24] tracking-widest uppercase font-semibold flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-[#e65c24] animate-ping" />
            COMPUTER SCIENCE &amp; ENGINEERING STUDENT
          </span>
          <h1 className="font-syne text-5xl sm:text-7xl md:text-8xl lg:text-9xl font-black tracking-tighter text-white leading-[0.9] break-words">
            <ScrambleText text="PRAKHAR" />{" "}
            <span className="text-gradient-orange">
              <ScrambleText text="PIYUSH" />
            </span>
            <span className="text-[#e65c24]">.</span>
          </h1>
        </motion.div>

        {/* 2-Column Content Grid Below Headline */}
        <motion.div
          variants={containerVariants}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true }}
          className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start pt-4"
        >
          {/* Left Column: Bio Paragraph, Action Buttons & Interactive Terminal */}
          <div className="lg:col-span-7 space-y-6 text-left">
            <motion.p
              variants={itemVariants}
              className="text-base sm:text-lg text-slate-300 font-space leading-relaxed max-w-2xl"
            >
              Hands-on experience in Python, JavaScript, Flask, SQL, React.js, Next.js, and IoT-based monitoring systems. 
              Currently pursuing <span className="text-white font-semibold underline decoration-[#e65c24]">B.Tech in CSE at Adamas University, Kolkata</span> (CGPA: 7.26). Seeking an entry-level technical role.
            </motion.p>

            {/* Action Buttons */}
            <motion.div variants={itemVariants} className="flex flex-wrap items-center gap-4 pt-2">
              <a
                href="#projects"
                className="px-6 py-3.5 rounded-xl font-mono font-bold text-xs tracking-wider bg-gradient-to-r from-[#e65c24] to-[#ff7043] text-white hover:opacity-95 shadow-xl shadow-orange-500/20 transition-all duration-300"
              >
                EXPLORE WORK
              </a>
              <a
                href="#contact"
                className="px-6 py-3.5 rounded-xl font-mono font-bold text-xs tracking-wider bg-white/5 border border-white/10 text-slate-200 hover:bg-white/10 hover:border-[#e65c24]/40 transition-all duration-300"
              >
                GET IN TOUCH
              </a>
            </motion.div>

            {/* Interactive Terminal Playground */}
            <motion.div variants={itemVariants} className="pt-2">
              <TerminalPlayground />
            </motion.div>
          </div>

          {/* Right Column: FIG 01. A GLIMPSE Developer Card (Large & Prominent) */}
          <div className="lg:col-span-5 w-full">
            <motion.div variants={itemVariants} className="space-y-4">
              <div className="bento-card rounded-2xl border border-white/15 p-4 sm:p-5 relative overflow-hidden group shadow-2xl">
                {/* Fig Header */}
                <div className="flex items-center justify-between text-xs font-mono text-slate-400 pb-3 border-b border-white/10">
                  <div className="flex items-center gap-2">
                    <span className="w-2 h-2 rounded-full bg-[#e65c24]" />
                    <span className="font-bold text-white tracking-widest">FIG. 01</span>
                  </div>
                  <span className="uppercase tracking-widest text-[10px] text-slate-500">A GLIMPSE</span>
                </div>

                {/* Fig Image Container */}
                <div className="relative mt-3 rounded-xl overflow-hidden aspect-[4/5] bg-[#121316] border border-white/10 flex items-center justify-center p-3">
                  <div className="absolute inset-0 bg-grid-mesh opacity-25 pointer-events-none" />
                  <div className="absolute inset-8 rounded-full bg-[#e65c24]/20 blur-2xl pointer-events-none group-hover:bg-[#e65c24]/30 transition-all duration-500" />
                  <img
                    src="/avatar_cutout.png"
                    alt="Prakhar Piyush Developer Cutout Glimpse"
                    className="w-full h-full object-contain group-hover:scale-105 transition-transform duration-700 relative z-10 filter drop-shadow-[0_10px_25px_rgba(0,0,0,0.8)]"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#0c0d0e]/90 via-transparent to-transparent opacity-80 z-10" />

                  <div className="absolute bottom-4 left-4 right-4 flex items-center justify-between text-xs font-mono text-white z-20">
                    <div>
                      <p className="font-bold tracking-wider">PRAKHAR PIYUSH</p>
                      <p className="text-[10px] text-slate-400">CSE DEVELOPER</p>
                    </div>
                    <span className="text-xs font-bold text-[#e65c24]">KOLKATA, IN</span>
                  </div>
                </div>
              </div>
            </motion.div>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
