"use client";

import { motion } from "framer-motion";
import { GraduationCap, Calendar, CheckCircle2 } from "lucide-react";

const timelineData = [
  {
    type: "education",
    title: "Bachelor of Technology (B.Tech) – CSE",
    institution: "Adamas University, Kolkata",
    period: "2023 – 2027",
    status: "CGPA: 7.26 / 10",
    description:
      "Currently in the final year of this B.Tech CSE program, with coursework in Object-Oriented Programming, Data Structures, Relational Databases, REST API architecture, and Software Engineering.",
    highlights: [
      "Adamas University, Kolkata (2023–2027)",
      "Current CGPA: 7.26 / 10.0",
      "Object-Oriented Programming & Data Structures",
      "Backend & Web Development Architecture",
    ],
  },
  {
    type: "certification",
    title: "6-Week Java & SQL Training",
    institution: "QSpiders",
    period: "6 Weeks",
    status: "Completed",
    description:
      "Hands-on intensive training in Java, Object-Oriented Programming, SQL queries, relational database concepts, and complex database operations.",
    highlights: [
      "Core Java & Object-Oriented Programming",
      "SQL Query Writing & Relational Database Design",
      "Database Operations & Schema Management",
      "Hands-On Project Practice",
    ],
  },
  {
    type: "certification",
    title: "AWS Academy Graduate – Machine Learning Foundations",
    institution: "AWS Academy",
    period: "Certificate",
    status: "Graduate",
    description:
      "Completed comprehensive training in machine learning fundamentals including supervised and unsupervised learning, data preprocessing, model training, and evaluation.",
    highlights: [
      "Supervised & Unsupervised ML Algorithms",
      "Data Preprocessing & Feature Engineering",
      "Model Training, Validation & Evaluation",
      "Cloud ML Ecosystem Practices",
    ],
  },
  {
    type: "certification",
    title: "Google Cloud Arcade",
    institution: "Google Cloud",
    period: "Cloud Skills",
    status: "Completed",
    description:
      "Completed hands-on labs covering cloud computing fundamentals, cloud resource deployment, infrastructure management, and system monitoring.",
    highlights: [
      "Cloud Infrastructure & Deployment",
      "Resource Management & Operations",
      "Cloud Monitoring & Diagnostics",
      "Interactive GCP Hands-on Labs",
    ],
  },
  {
    type: "certification",
    title: "Mobile App Development using Flutter",
    institution: "Infosys Springboard",
    period: "Training Course",
    status: "Completed",
    description:
      "Completed training in Flutter and Dart covering mobile application development, UI widgets, navigation patterns, and cross-platform user interfaces.",
    highlights: [
      "Dart Programming Language",
      "Flutter Widgets & Layout Composition",
      "Application State & Navigation",
      "Cross-Platform App Development",
    ],
  },
];

export function Education() {
  return (
    <section id="education" className="section-wrapper relative bg-[#090b10] border-t border-b border-white/5">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        {/* Section Header */}
        <div className="space-y-2 mb-14">
          <div className="inline-flex items-center gap-2 text-xs font-mono text-[#e65c24] tracking-widest uppercase font-semibold">
            <GraduationCap className="w-4 h-4" />
            <span>ACADEMIC &amp; LEARNING PATH</span>
          </div>
          <h2 className="font-syne text-4xl sm:text-5xl font-bold text-white tracking-tight">
            EDUCATION &amp; <span className="text-gradient-orange">TIMELINE</span>
          </h2>
          <p className="text-slate-400 font-space text-sm sm:text-base max-w-xl">
            My academic progression at Adamas University alongside hands-on software development milestones.
          </p>
        </div>

        {/* Vertical Glowing Timeline */}
        <div className="relative pl-6 sm:pl-8 border-l border-white/10 space-y-12 max-w-4xl">
          {timelineData.map((item, index) => (
            <motion.div
              initial={{ opacity: 0, x: -20 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5, delay: index * 0.15 }}
              key={item.title}
              className="relative group"
            >
              {/* Glowing Node Circle */}
              <div className="absolute -left-[31px] sm:-left-[39px] top-1.5 w-4 h-4 rounded-full bg-[#0c0d0e] border-2 border-[#e65c24] group-hover:bg-[#e65c24] group-hover:scale-125 transition-all duration-300 shadow-md shadow-orange-500/30" />

              {/* Bento Content Card */}
              <div className="bento-card p-6 sm:p-8 rounded-2xl border border-white/10 space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/10 pb-4">
                  <div>
                    <span className="text-xs font-mono text-[#e65c24] font-semibold tracking-wider uppercase">
                      {item.institution}
                    </span>
                    <h3 className="font-syne text-xl sm:text-2xl font-bold text-white mt-0.5">
                      {item.title}
                    </h3>
                  </div>

                  <div className="flex items-center gap-3">
                    <span className="px-3 py-1 rounded-md bg-white/5 border border-white/10 text-xs font-mono text-slate-300 flex items-center gap-1.5">
                      <Calendar className="w-3.5 h-3.5 text-[#e65c24]" />
                      {item.period}
                    </span>
                    <span className="px-2.5 py-1 rounded-md bg-emerald-500/10 border border-emerald-500/30 text-[11px] font-mono text-emerald-400 font-semibold">
                      {item.status}
                    </span>
                  </div>
                </div>

                <p className="text-sm font-space text-slate-300 leading-relaxed">
                  {item.description}
                </p>

                {/* Coursework / Highlights List */}
                <div className="space-y-2 pt-2">
                  <span className="text-xs font-mono text-slate-400 uppercase tracking-widest font-semibold">
                    Key Highlights &amp; Coursework:
                  </span>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 pt-1">
                    {item.highlights.map((hl) => (
                      <div key={hl} className="flex items-center gap-2 text-xs font-mono text-slate-300">
                        <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                        <span>{hl}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
