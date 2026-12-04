"use client";

import { motion, type Variants } from "framer-motion";
import { GraduationCap, MapPin, Code2, Cpu, Compass, CheckCircle2 } from "lucide-react";

const sectionVariants: Variants = {
  hidden: { opacity: 0, y: 30 },
  visible: {
    opacity: 1,
    y: 0,
    transition: {
      duration: 0.6,
      staggerChildren: 0.15,
    },
  },
};

const cardVariants: Variants = {
  hidden: { opacity: 0, y: 24 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.5 },
  },
};

export function About() {
  return (
    <section id="about" className="section-wrapper scroll-mt-24 relative bg-[#0c0d0e]">
      <motion.div
        initial="hidden"
        whileInView="visible"
        viewport={{ once: true, margin: "-80px" }}
        variants={sectionVariants}
        className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10"
      >
        {/* Section Header */}
        <motion.div variants={cardVariants} className="space-y-2 mb-12">
          <div className="inline-flex items-center gap-2 text-xs font-mono text-[#e65c24] tracking-widest uppercase font-semibold">
            <Compass className="w-4 h-4" />
            <span>BACKGROUND &amp; PHILOSOPHY</span>
          </div>
          <h2 className="font-syne text-4xl sm:text-5xl font-bold text-white tracking-tight">
            ABOUT <span className="text-gradient-orange">ME</span>
          </h2>
          <p className="text-slate-400 font-space text-sm sm:text-base max-w-xl">
            Computer Science student seeking an entry-level technical role to apply problem-solving and development skills.
          </p>
        </motion.div>

        {/* Bento Grid Layout */}
        <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-4 gap-6">
          {/* Main Bio Card */}
          <motion.div
            variants={cardVariants}
            className="md:col-span-2 lg:col-span-2 bento-card p-6 sm:p-8 rounded-2xl flex flex-col justify-between space-y-6"
          >
            <div className="space-y-4">
              <div className="w-12 h-12 rounded-xl bg-[#e65c24]/10 border border-[#e65c24]/30 flex items-center justify-center text-[#e65c24]">
                <Code2 className="w-6 h-6" />
              </div>
              <h3 className="font-syne text-2xl font-bold text-white">
                Professional Summary
              </h3>
              <p className="text-slate-300 font-space text-sm sm:text-base leading-relaxed">
                Computer Science and Engineering student with hands-on experience in Python, JavaScript, Flask, SQL, and web development through academic and practice projects. Worked on REST APIs, database integration, IoT-based monitoring, machine learning, and responsive web applications.
              </p>
              <p className="text-slate-400 font-space text-sm leading-relaxed">
                Seeking an entry-level technical role to apply problem-solving and development skills while learning and working with new technologies.
              </p>
            </div>

            <div className="pt-4 border-t border-white/10 flex flex-wrap gap-4 text-xs font-mono text-slate-300">
              <span className="flex items-center gap-1.5 text-emerald-400">
                <CheckCircle2 className="w-4 h-4" /> REST APIs &amp; Flask
              </span>
              <span className="flex items-center gap-1.5 text-cyan-400">
                <CheckCircle2 className="w-4 h-4" /> React.js &amp; Next.js
              </span>
              <span className="flex items-center gap-1.5 text-orange-400">
                <CheckCircle2 className="w-4 h-4" /> SQL &amp; Supabase
              </span>
            </div>
          </motion.div>

          {/* Education Card */}
          <motion.div
            variants={cardVariants}
            className="bento-card bento-card-cyan p-6 sm:p-8 rounded-2xl flex flex-col justify-between space-y-6"
          >
            <div className="space-y-4">
              <div className="w-12 h-12 rounded-xl bg-cyan-500/10 border border-cyan-500/30 flex items-center justify-center text-cyan-400">
                <GraduationCap className="w-6 h-6" />
              </div>
              <div>
                <span className="text-xs font-mono text-cyan-400 font-semibold tracking-wider uppercase">
                  EDUCATION
                </span>
                <h3 className="font-syne text-xl font-bold text-white mt-1">
                  Adamas University
                </h3>
              </div>
              <p className="text-slate-300 font-space text-sm">
                B.Tech in Computer Science &amp; Engineering
              </p>
              <div className="flex items-center justify-between gap-2">
                <div className="inline-block px-3 py-1 rounded-md bg-white/5 border border-white/10 text-xs font-mono text-slate-300">
                  2023 – 2027
                </div>
                <div className="inline-block px-3 py-1 rounded-md bg-emerald-500/10 border border-emerald-500/30 text-xs font-mono text-emerald-400 font-bold">
                  CGPA: 7.26
                </div>
              </div>
            </div>

            <div className="pt-4 border-t border-white/10 flex items-center gap-2 text-xs font-mono text-slate-400">
              <MapPin className="w-4 h-4 text-cyan-400" />
              <span>Kolkata, West Bengal</span>
            </div>
          </motion.div>

          {/* Tech Competencies Card */}
          <motion.div
            variants={cardVariants}
            className="bento-card p-6 sm:p-8 rounded-2xl flex flex-col justify-between space-y-6"
          >
            <div className="space-y-4">
              <div className="w-12 h-12 rounded-xl bg-purple-500/10 border border-purple-500/30 flex items-center justify-center text-purple-400">
                <Cpu className="w-6 h-6" />
              </div>
              <span className="text-xs font-mono text-purple-400 font-semibold tracking-wider uppercase">
                CORE FOCUS
              </span>
              <h3 className="font-syne text-xl font-bold text-white">
                Web &amp; Systems Dev
              </h3>
              <ul className="space-y-2 text-xs font-mono text-slate-300">
                <li className="flex items-center gap-2">
                  <span className="w-1.5 h-1.5 rounded-full bg-[#e65c24]" />
                  <span>Python, Java &amp; JavaScript</span>
                </li>
                <li className="flex items-center gap-2">
                  <span className="w-1.5 h-1.5 rounded-full bg-cyan-400" />
                  <span>React.js, Next.js &amp; Flask</span>
                </li>
                <li className="flex items-center gap-2">
                  <span className="w-1.5 h-1.5 rounded-full bg-purple-400" />
                  <span>SQL, PostgreSQL &amp; Supabase</span>
                </li>
                <li className="flex items-center gap-2">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
                  <span>ESP32 IoT &amp; Machine Learning</span>
                </li>
              </ul>
            </div>

            <div className="pt-4 border-t border-white/10 text-xs font-mono text-slate-400 flex items-center justify-between">
              <span>Status: Active CSE Student</span>
              <span className="text-amber-400 font-bold">2023–2027</span>
            </div>
          </motion.div>
        </div>
      </motion.div>
    </section>
  );
}
