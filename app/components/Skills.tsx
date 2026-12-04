"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Layers } from "lucide-react";

const skillCategories = {
  languages: {
    label: "Programming Languages", badge: "Languages",
    color: "from-amber-500/20 to-orange-500/10 border-amber-500/30 text-amber-400",
  },
  frontend: {
    label: "Frontend Development", badge: "Frontend",
    color: "from-cyan-500/20 to-sky-500/10 border-cyan-500/30 text-cyan-400",
  },
  backend: {
    label: "Backend Development", badge: "Backend",
    color: "from-[#e65c24]/20 to-orange-500/10 border-[#e65c24]/30 text-[#e65c24]",
  },
  databases: {
    label: "Databases", badge: "Databases",
    color: "from-blue-500/20 to-sky-500/10 border-blue-500/30 text-blue-400",
  },
  ml: {
    label: "AI & Machine Learning", badge: "AI & ML",
    color: "from-purple-500/20 to-indigo-500/10 border-purple-500/30 text-purple-400",
  },
  tools: {
    label: "Cloud & Development Tools", badge: "Tools",
    color: "from-slate-500/20 to-zinc-500/10 border-slate-500/30 text-slate-300",
  },
  iot: {
    label: "IoT & Embedded Systems", badge: "IoT",
    color: "from-emerald-500/20 to-green-500/10 border-emerald-500/30 text-emerald-400",
  },
};

type SkillCategory = keyof typeof skillCategories;
type SkillFilter = "all" | SkillCategory;

interface SkillItem {
  name: string;
  category: SkillCategory;
  icon: string;
  usage: string;
}

const skillsData: SkillItem[] = [
  {
    name: "Python", category: "languages", icon: "🐍",
    usage: "Flask and FastAPI services, image preprocessing, and inference scripts.",
  },
  {
    name: "Java", category: "languages", icon: "☕",
    usage: "Object-oriented programming and data structures from coursework and training.",
  },
  {
    name: "JavaScript", category: "languages", icon: "📜",
    usage: "Interactive web interfaces and dashboards.",
  },
  {
    name: "TypeScript", category: "languages", icon: "📘",
    usage: "Typed React components, scanner state, and inference responses.",
  },
  {
    name: "HTML5 & CSS3", category: "frontend", icon: "🎨",
    usage: "Semantic markup and responsive layouts.",
  },
  {
    name: "React.js & Next.js", category: "frontend", icon: "⚛️",
    usage: "Portfolio and standalone scanner interfaces built with React and Next.js.",
  },
  {
    name: "Tailwind CSS", category: "frontend", icon: "🎨",
    usage: "Responsive component styling and consistent spacing.",
  },
  {
    name: "Flask & REST APIs", category: "backend", icon: "⚡",
    usage: "Endpoints for sensor readings, crowd counts, and threshold alerts.",
  },
  {
    name: "FastAPI", category: "backend", icon: "⚡",
    usage: "Image upload, model readiness, and ONNX inference endpoints.",
  },
  {
    name: "PostgreSQL & SQL", category: "databases", icon: "🗄️",
    usage: "Relational data, schema design, and queries.",
  },
  {
    name: "Supabase", category: "databases", icon: "⚡",
    usage: "Database and authentication for web applications.",
  },
  {
    name: "ML Fundamentals & CNN Fundamentals", category: "ml", icon: "🧠",
    usage: "Model evaluation, classification scores, and convolutional network concepts.",
  },
  {
    name: "Image Classification & Computer Vision", category: "ml", icon: "🍃",
    usage: "Leaf image preprocessing, class predictions, and uncertainty checks.",
  },
  {
    name: "ONNX Runtime & Grad-CAM", category: "ml", icon: "🔍",
    usage: "Pretrained MobileNetV2 inference in the browser and on CPU, with class activation maps.",
  },
  {
    name: "AWS Fundamentals", category: "tools", icon: "☁️",
    usage: "Foundational cloud concepts and AWS Academy labs.",
  },
  {
    name: "Git, GitHub & VS Code", category: "tools", icon: "🔀",
    usage: "Version control, repository workflows, and local development.",
  },
  {
    name: "ESP32 & Arduino", category: "iot", icon: "🔌",
    usage: "Microcontroller prototyping and embedded programming.",
  },
  {
    name: "Sensor Integration", category: "iot", icon: "📡",
    usage: "IR sensor inputs for real-time entry and exit counts.",
  },
];

const categories: { id: SkillFilter; label: string }[] = [
  { id: "all", label: "All Skills" },
  ...(Object.keys(skillCategories) as SkillCategory[]).map((id) => ({ id, label: skillCategories[id].label })),
];

export function Skills() {
  const [activeFilter, setActiveFilter] = useState<SkillFilter>("all");

  const filteredSkills =
    activeFilter === "all"
      ? skillsData
      : skillsData.filter((s) => s.category === activeFilter);

  return (
    <section id="skills" className="section-wrapper scroll-mt-24 relative bg-[#090b10] border-t border-b border-white/5">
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
            <Layers className="w-4 h-4" />
            <span>TECHNICAL CAPABILITIES</span>
          </div>
          <h2 className="font-syne text-4xl sm:text-5xl font-bold text-white tracking-tight">
            TECHNICAL <span className="text-gradient-orange">SKILLS</span>
          </h2>
          <p className="text-slate-400 font-space text-sm sm:text-base max-w-xl">
            Technologies used in my projects, coursework, and hands-on labs.
          </p>
        </div>

        {/* Category Filters */}
        <div className="flex flex-wrap gap-2 mb-10">
          {categories.map((cat) => (
            <button
              key={cat.id}
              type="button"
              aria-pressed={activeFilter === cat.id}
              onClick={() => setActiveFilter(cat.id)}
              className={`px-4 py-2 rounded-xl text-xs font-mono font-medium transition-all duration-200 border ${
                activeFilter === cat.id
                  ? "bg-[#e65c24] text-white border-[#e65c24] shadow-lg shadow-orange-500/20"
                  : "bg-white/5 text-slate-300 border-white/10 hover:border-white/20 hover:text-white"
              }`}
            >
              {cat.label}
            </button>
          ))}
        </div>

        {/* Skills Cards Grid */}
        <motion.div layout className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6">
          <AnimatePresence mode="popLayout">
            {filteredSkills.map((skill) => (
              <motion.div
                layout
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.9 }}
                transition={{ duration: 0.3 }}
                key={skill.name}
                className="bento-card p-5 rounded-2xl border border-white/10 flex flex-col justify-between space-y-4 group hover:border-[#e65c24]/40"
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="flex items-center gap-3">
                    <span className="text-2xl">{skill.icon}</span>
                    <div>
                      <h3 className="font-syne font-bold text-white text-base group-hover:text-[#e65c24] transition-colors">
                        {skill.name}
                      </h3>
                    </div>
                  </div>
                  <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-mono font-semibold bg-gradient-to-r ${skillCategories[skill.category].color} border shrink-0`}>
                    {skillCategories[skill.category].badge}
                  </span>
                </div>

                <p className="text-xs font-space text-slate-300 leading-relaxed">
                  {skill.usage}
                </p>

              </motion.div>
            ))}
          </AnimatePresence>
        </motion.div>
      </motion.div>
    </section>
  );
}
