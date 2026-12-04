"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Mail,
  Send,
  MapPin,
  Copy,
  Check,
  MessageSquare,
  User,
  AtSign,
  FileText,
  Clock,
  Zap,
  ArrowRight,
  Briefcase,
  Code2,
  Coffee,
  Handshake,
} from "lucide-react";
import { GithubIcon, LinkedinIcon } from "./icons";

const QUICK_SUBJECTS = [
  { label: "Internship", icon: Briefcase, color: "#e65c24" },
  { label: "Collaboration", icon: Handshake, color: "#a78bfa" },
  { label: "Open Source", icon: Code2, color: "#10b981" },
  { label: "Just Chat", icon: Coffee, color: "#f59e0b" },
];

export function Contact() {
  const [copied, setCopied] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [sending, setSending] = useState(false);
  const [focused, setFocused] = useState<string | null>(null);
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    subject: "",
    message: "",
  });

  const emailAddress = "prakharcse1@gmail.com";
  const [emailError, setEmailError] = useState<string | null>(null);

  const validateEmail = (val: string) => {
    if (!val) { setEmailError(null); return; }
    const ok = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(val);
    setEmailError(ok ? null : "Please enter a valid email address");
  };

  const handleCopyEmail = () => {
    navigator.clipboard.writeText(emailAddress);
    setCopied(true);
    setTimeout(() => setCopied(false), 2500);
  };

  const handleQuickSubject = (label: string) => {
    setFormData((prev) => ({ ...prev, subject: label + " Inquiry" }));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (emailError) return;
    setSending(true);

    // Open the visitor’s email client with the draft.
    const to = encodeURIComponent(emailAddress);
    const subject = encodeURIComponent(
      `[Portfolio] ${formData.subject} — from ${formData.name}`
    );
    const body = encodeURIComponent(
      `Name: ${formData.name}\nEmail: ${formData.email}\n\n${formData.message}`
    );

    setTimeout(() => {
      window.location.href = `mailto:${to}?subject=${subject}&body=${body}`;
      setSending(false);
      setSubmitted(true);
      setTimeout(() => {
        setSubmitted(false);
        setFormData({ name: "", email: "", subject: "", message: "" });
      }, 5000);
    }, 900);
  };

  const inputClass = (field: string) =>
    `w-full px-4 py-3 rounded-xl bg-white/5 border text-white font-space text-sm focus:outline-none transition-all duration-300 resize-none ${
      focused === field
        ? "border-[#e65c24] shadow-[0_0_0_3px_rgba(230,92,36,0.15)] bg-[#e65c24]/5"
        : "border-white/10 hover:border-white/20"
    }`;

  return (
    <section id="contact" className="section-wrapper relative bg-[#0c0d0e] overflow-hidden">
      {/* Ambient background glows */}
      <div className="pointer-events-none absolute inset-0 z-0">
        <div className="absolute top-0 left-1/4 w-96 h-96 bg-[#e65c24]/5 rounded-full blur-[120px]" />
        <div className="absolute bottom-0 right-1/4 w-80 h-80 bg-purple-600/5 rounded-full blur-[100px]" />
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        {/* Section Header */}
        <div className="space-y-3 mb-14">
          <div className="inline-flex items-center gap-2 text-xs font-mono text-[#e65c24] tracking-widest uppercase font-semibold">
            <MessageSquare className="w-4 h-4" />
            <span>LET&apos;S CONNECT</span>
          </div>
          <div className="flex flex-wrap items-end gap-6">
            <h2 className="font-syne text-4xl sm:text-5xl font-bold text-white tracking-tight">
              GET IN <span className="text-gradient-orange">TOUCH</span>
            </h2>
            {/* Open to Work badge */}
            <motion.div
              initial={{ opacity: 0, scale: 0.85 }}
              whileInView={{ opacity: 1, scale: 1 }}
              viewport={{ once: true }}
              className="flex items-center gap-2 px-4 py-2 rounded-full bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 text-xs font-mono font-bold mb-1"
            >
              <span className="relative flex h-2.5 w-2.5">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" />
                <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-emerald-500" />
              </span>
              OPEN TO OPPORTUNITIES
            </motion.div>
          </div>
          <p className="text-slate-400 font-space text-sm sm:text-base max-w-xl">
            Final-year CSE undergrad building real things — open for internships, campus placements, open-source collabs, and hackathon teams.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Left Column */}
          <div className="lg:col-span-5 space-y-5">

            {/* Direct Email Card */}
            <motion.div
              initial={{ opacity: 0, x: -20 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5 }}
              className="relative group rounded-2xl p-[1px] bg-gradient-to-br from-[#e65c24]/30 via-transparent to-transparent"
            >
              <div className="bento-card p-6 rounded-2xl space-y-5 bg-[#0f1117]">
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 rounded-xl bg-[#e65c24]/10 border border-[#e65c24]/30 flex items-center justify-center text-[#e65c24] group-hover:bg-[#e65c24]/20 transition-colors">
                    <Mail className="w-6 h-6" />
                  </div>
                  <div>
                    <span className="text-xs font-mono text-slate-500 uppercase tracking-widest">
                      Direct Email
                    </span>
                    <h3 className="font-syne text-lg font-bold text-white">
                      Drop a Message
                    </h3>
                  </div>
                </div>

                <div className="p-3.5 rounded-xl bg-white/5 border border-white/10 flex items-center justify-between gap-2 group/email hover:border-[#e65c24]/30 transition-colors">
                  <a href={`mailto:${emailAddress}`} className="font-mono text-xs text-slate-200 truncate hover:underline">
                    {emailAddress}
                  </a>
                  <button
                    onClick={handleCopyEmail}
                    className="px-3 py-1.5 rounded-lg bg-[#e65c24] hover:bg-orange-500 text-white font-mono text-xs font-bold transition-all flex items-center gap-1.5 shrink-0 active:scale-95"
                  >
                    <AnimatePresence mode="wait">
                      {copied ? (
                        <motion.span
                          key="copied"
                          initial={{ scale: 0.7, opacity: 0 }}
                          animate={{ scale: 1, opacity: 1 }}
                          exit={{ scale: 0.7, opacity: 0 }}
                          className="flex items-center gap-1.5"
                        >
                          <Check className="w-3.5 h-3.5" />
                          COPIED!
                        </motion.span>
                      ) : (
                        <motion.span
                          key="copy"
                          initial={{ scale: 0.7, opacity: 0 }}
                          animate={{ scale: 1, opacity: 1 }}
                          exit={{ scale: 0.7, opacity: 0 }}
                          className="flex items-center gap-1.5"
                        >
                          <Copy className="w-3.5 h-3.5" />
                          COPY
                        </motion.span>
                      )}
                    </AnimatePresence>
                  </button>
                </div>

                <div className="flex items-center justify-between pt-3 border-t border-white/8">
                  <div className="flex items-center gap-2 text-xs font-mono text-slate-400">
                    <MapPin className="w-3.5 h-3.5 text-[#e65c24]" />
                    <span>Kolkata, West Bengal, India</span>
                  </div>
                  <div className="flex items-center gap-1.5 text-xs font-mono text-emerald-400">
                    <Clock className="w-3.5 h-3.5" />
                    <span>~24h reply</span>
                  </div>
                </div>
              </div>
            </motion.div>

            {/* Social Links Card */}
            <motion.div
              initial={{ opacity: 0, x: -20 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5, delay: 0.1 }}
              className="bento-card p-6 rounded-2xl border border-white/10 space-y-4 bg-[#0f1117]"
            >
              <span className="text-xs font-mono text-slate-500 uppercase tracking-widest block">
                Social Links &amp; Profiles
              </span>
              <div className="grid grid-cols-2 gap-3">
                <a
                  href="https://github.com/PrakharpCse"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="group p-3.5 rounded-xl bg-white/5 hover:bg-[#24292e] border border-white/10 hover:border-white/30 flex items-center gap-2.5 text-xs font-mono text-slate-300 hover:text-white transition-all duration-300"
                >
                  <GithubIcon className="w-4 h-4 group-hover:scale-110 transition-transform" />
                  <div>
                    <div className="font-bold">GitHub</div>
                    <div className="text-slate-500 text-[10px]">PrakharpCse</div>
                  </div>
                  <ArrowRight className="w-3.5 h-3.5 ml-auto opacity-0 group-hover:opacity-100 -translate-x-1 group-hover:translate-x-0 transition-all text-slate-400" />
                </a>
                <a
                  href="https://linkedin.com/in/prakhar-p-1b6291270"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="group p-3.5 rounded-xl bg-white/5 hover:bg-[#0077b5]/20 border border-white/10 hover:border-[#0077b5]/50 flex items-center gap-2.5 text-xs font-mono text-slate-300 hover:text-white transition-all duration-300"
                >
                  <LinkedinIcon className="w-4 h-4 group-hover:text-[#0077b5] group-hover:scale-110 transition-all" />
                  <div>
                    <div className="font-bold">LinkedIn</div>
                    <div className="text-slate-500 text-[10px]">Prakhar P.</div>
                  </div>
                  <ArrowRight className="w-3.5 h-3.5 ml-auto opacity-0 group-hover:opacity-100 -translate-x-1 group-hover:translate-x-0 transition-all text-[#0077b5]" />
                </a>
              </div>
            </motion.div>

            {/* Availability info card */}
            <motion.div
              initial={{ opacity: 0, x: -20 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5, delay: 0.2 }}
              className="bento-card p-5 rounded-2xl border border-white/10 bg-[#0f1117] space-y-3"
            >
              <div className="flex items-center gap-2 text-xs font-mono text-slate-500 uppercase tracking-widest">
                <Zap className="w-3.5 h-3.5 text-[#e65c24]" />
                <span>What I&apos;m Looking For</span>
              </div>
              <div className="flex flex-wrap gap-2">
                {["Internship", "Job"].map((item) => (
                  <span
                    key={item}
                    className="px-3 py-1 rounded-lg bg-[#e65c24]/10 border border-[#e65c24]/20 text-[#e65c24] text-[11px] font-mono font-medium"
                  >
                    {item}
                  </span>
                ))}
              </div>
            </motion.div>
          </div>

          {/* Right Column: Contact Form */}
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5, delay: 0.1 }}
            className="lg:col-span-7"
          >
            <div className="relative rounded-2xl p-[1px] bg-gradient-to-br from-white/10 via-transparent to-[#e65c24]/10">
              <div className="bento-card p-6 sm:p-8 rounded-2xl space-y-6 bg-[#0f1117]">
                <div className="flex items-center justify-between">
                  <h3 className="font-syne text-2xl font-bold text-white">
                    Send a Direct Message
                  </h3>
                  <span className="text-[10px] font-mono text-slate-500 bg-white/5 px-2.5 py-1 rounded-lg border border-white/10">
                    RESPONSE GUARANTEED
                  </span>
                </div>

                {/* Quick subject chips */}
                <div className="space-y-2">
                  <span className="text-[10px] font-mono text-slate-500 uppercase tracking-widest">
                    Quick Topics
                  </span>
                  <div className="flex flex-wrap gap-2">
                    {QUICK_SUBJECTS.map(({ label, icon: Icon, color }) => (
                      <button
                        key={label}
                        type="button"
                        onClick={() => handleQuickSubject(label)}
                        style={{
                          borderColor: formData.subject.startsWith(label)
                            ? color + "60"
                            : undefined,
                          color: formData.subject.startsWith(label) ? color : undefined,
                          background: formData.subject.startsWith(label)
                            ? color + "15"
                            : undefined,
                        }}
                        className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white/5 border border-white/10 hover:border-white/25 text-slate-400 hover:text-white text-[11px] font-mono transition-all duration-200 active:scale-95"
                      >
                        <Icon className="w-3.5 h-3.5" />
                        {label}
                      </button>
                    ))}
                  </div>
                </div>

                <AnimatePresence mode="wait">
                  {submitted ? (
                    <motion.div
                      key="success"
                      initial={{ opacity: 0, scale: 0.9 }}
                      animate={{ opacity: 1, scale: 1 }}
                      exit={{ opacity: 0, scale: 0.9 }}
                      className="py-14 text-center rounded-xl bg-emerald-500/10 border border-emerald-500/30 space-y-4"
                    >
                      <motion.div
                        initial={{ scale: 0 }}
                        animate={{ scale: 1 }}
                        transition={{ type: "spring", delay: 0.1 }}
                        className="w-16 h-16 mx-auto rounded-full bg-emerald-500/20 border border-emerald-500/40 flex items-center justify-center text-emerald-400"
                      >
                        <Check className="w-8 h-8" />
                      </motion.div>
                      <div>
                        <h4 className="font-syne text-xl font-bold text-white mb-1">
                          Email Draft Ready
                        </h4>
                        <p className="text-sm font-space text-slate-400">
                          If your email app opened, send the draft there. You can also use the email address shown here.
                        </p>
                      </div>
                    </motion.div>
                  ) : (
                    <motion.form
                      key="form"
                      onSubmit={handleSubmit}
                      className="space-y-4"
                    >
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <div className="space-y-1.5">
                          <label className="text-xs font-mono text-slate-400 flex items-center gap-1.5">
                            <User className="w-3.5 h-3.5 text-[#e65c24]" />
                            <span>YOUR NAME</span>
                          </label>
                          <input
                            type="text"
                            required
                            value={formData.name}
                            onChange={(e) =>
                              setFormData({ ...formData, name: e.target.value })
                            }
                            onFocus={() => setFocused("name")}
                            onBlur={() => setFocused(null)}
                            placeholder="John Doe"
                            className={inputClass("name")}
                          />
                        </div>

                        <div className="space-y-1.5">
                          <label className="text-xs font-mono text-slate-400 flex items-center gap-1.5">
                            <AtSign className="w-3.5 h-3.5 text-[#e65c24]" />
                            <span>YOUR EMAIL</span>
                          </label>
                          <input
                            type="email"
                            required
                            value={formData.email}
                            onChange={(e) => {
                              setFormData({ ...formData, email: e.target.value });
                              validateEmail(e.target.value);
                            }}
                            onFocus={() => setFocused("email")}
                            onBlur={() => { setFocused(null); validateEmail(formData.email); }}
                            placeholder="john@example.com"
                            className={`${inputClass("email")} ${emailError ? "!border-red-500/70 !shadow-[0_0_0_3px_rgba(239,68,68,0.12)]" : ""}`}
                          />
                          {emailError && (
                            <motion.p
                              initial={{ opacity: 0, y: -4 }}
                              animate={{ opacity: 1, y: 0 }}
                              className="text-[11px] font-mono text-red-400 flex items-center gap-1 mt-1"
                            >
                              <span>⚠</span> {emailError}
                            </motion.p>
                          )}
                        </div>
                      </div>

                      <div className="space-y-1.5">
                        <label className="text-xs font-mono text-slate-400 flex items-center gap-1.5">
                          <FileText className="w-3.5 h-3.5 text-[#e65c24]" />
                          <span>SUBJECT</span>
                        </label>
                        <input
                          type="text"
                          required
                          value={formData.subject}
                          onChange={(e) =>
                            setFormData({ ...formData, subject: e.target.value })
                          }
                          onFocus={() => setFocused("subject")}
                          onBlur={() => setFocused(null)}
                          placeholder="Internship Opportunity / Project Inquiry"
                          className={inputClass("subject")}
                        />
                      </div>

                      <div className="space-y-1.5">
                        <label className="text-xs font-mono text-slate-400 flex items-center gap-1.5">
                          <MessageSquare className="w-3.5 h-3.5 text-[#e65c24]" />
                          <span>YOUR MESSAGE</span>
                        </label>
                        <textarea
                          required
                          rows={4}
                          value={formData.message}
                          onChange={(e) =>
                            setFormData({ ...formData, message: e.target.value })
                          }
                          onFocus={() => setFocused("message")}
                          onBlur={() => setFocused(null)}
                          placeholder="Hi Prakhar, I came across your portfolio and would like to connect regarding..."
                          className={inputClass("message")}
                        />
                        <div className="text-right text-[10px] font-mono text-slate-600">
                          {formData.message.length} / 500
                        </div>
                      </div>

                      <button
                        type="submit"
                        disabled={sending || !!emailError}
                        className="relative w-full py-4 rounded-xl bg-gradient-to-r from-[#e65c24] to-[#ff7043] text-white font-mono font-bold text-xs tracking-wider shadow-lg shadow-orange-500/20 hover:shadow-orange-500/40 hover:opacity-95 transition-all duration-300 flex items-center justify-center gap-2.5 overflow-hidden group active:scale-[0.98] disabled:opacity-70 disabled:cursor-not-allowed"
                      >
                        {/* Button shimmer sweep */}
                        <span className="absolute inset-0 w-full h-full bg-gradient-to-r from-transparent via-white/10 to-transparent -translate-x-full group-hover:translate-x-full transition-transform duration-700" />

                        <AnimatePresence mode="wait">
                          {sending ? (
                            <motion.span
                              key="sending"
                              initial={{ opacity: 0 }}
                              animate={{ opacity: 1 }}
                              exit={{ opacity: 0 }}
                              className="flex items-center gap-2"
                            >
                              <svg className="w-4 h-4 animate-spin" viewBox="0 0 24 24" fill="none">
                                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                              </svg>
                              OPENING EMAIL…
                            </motion.span>
                          ) : (
                            <motion.span
                              key="send"
                              initial={{ opacity: 0 }}
                              animate={{ opacity: 1 }}
                              exit={{ opacity: 0 }}
                              className="flex items-center gap-2"
                            >
                              OPEN EMAIL DRAFT
                              <Send className="w-4 h-4 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
                            </motion.span>
                          )}
                        </AnimatePresence>
                      </button>
                    </motion.form>
                  )}
                </AnimatePresence>
              </div>
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
