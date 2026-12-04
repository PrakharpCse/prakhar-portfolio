"use client";

import { useRef } from "react";
import { motion, useInView } from "framer-motion";
import { Award, ExternalLink } from "lucide-react";

type Cert = {
  title: string;
  issuer: string;
  description: string;
  color: string;
  verifyUrl: string | null;
};

const certifications: Cert[] = [
  {
    title: "AWS Academy Graduate – Machine Learning Foundations",
    issuer: "Amazon Web Services",
    description:
      "Foundational understanding of machine learning concepts, AWS ML services, and practical application of ML workflows in the AWS cloud ecosystem.",
    color: "#f59e0b",
    verifyUrl: null, // TODO: Add verification URL
  },
  {
    title: "Google Cloud Arcade",
    issuer: "Google Cloud",
    description:
      "Completed hands-on labs and challenges covering core Google Cloud services, infrastructure, and developer tools.",
    color: "#4f8ef7",
    verifyUrl: null, // TODO: Add verification URL
  },
  {
    title: "Flutter Development Course",
    issuer: "Online Learning",
    description:
      "Completed a Flutter course covering Dart programming, widget-based UI design, state management, and cross-platform mobile app development.",
    color: "#06b6d4",
    verifyUrl: null, // TODO: Add verification URL
  },
  {
    title: "Cybersecurity Skills",
    issuer: "Online Learning",
    description:
      "Covered foundational cybersecurity principles including threat identification, secure coding practices, network security, and vulnerability awareness.",
    color: "#f97316",
    verifyUrl: null, // TODO: Add verification URL
  },
  {
    title: "IBM Full Stack Software Developer",
    issuer: "IBM",
    description:
      "Learning path covering full-stack development with React, Node.js, Django, and cloud-native application deployment via IBM Cloud.",
    color: "#a78bfa",
    verifyUrl: null, // TODO: Add verification URL
  },
];

function CertCard({ cert, index }: { cert: Cert; index: number }) {
  const ref = useRef(null);
  const isInView = useInView(ref, { once: true, margin: "-50px" });

  return (
    <motion.div
      ref={ref}
      initial={{ opacity: 0, y: 30 }}
      animate={isInView ? { opacity: 1, y: 0 } : {}}
      transition={{
        duration: 0.55,
        delay: index * 0.08,
        ease: "easeOut",
      }}
      className="glass-card rounded-2xl p-5 group hover:border-white/10 transition-all duration-300 flex flex-col gap-3"
      aria-label={`Certification: ${cert.title}`}
    >
      <div
        className="w-10 h-10 rounded-xl flex items-center justify-center shrink-0"
        style={{
          background: `${cert.color}12`,
          border: `1px solid ${cert.color}25`,
        }}
      >
        <Award className="w-5 h-5" style={{ color: cert.color }} />
      </div>

      <div className="space-y-1">
        <h3 className="font-semibold text-[#e8eaf0] text-sm leading-snug group-hover:text-white transition-colors">
          {cert.title}
        </h3>
        <p
          className="text-xs font-mono font-medium"
          style={{ color: cert.color }}
        >
          {cert.issuer}
        </p>
      </div>

      <p className="text-[#8b9ab0] text-xs leading-relaxed flex-1">
        {cert.description}
      </p>

      {cert.verifyUrl ? (
        <motion.a
          href={cert.verifyUrl}
          target="_blank"
          rel="noopener noreferrer"
          aria-label={`Verify certificate: ${cert.title}`}
          whileHover={{ scale: 1.03 }}
          whileTap={{ scale: 0.97 }}
          className="inline-flex items-center gap-1.5 text-xs font-medium mt-1 transition-colors"
          style={{ color: cert.color }}
        >
          <ExternalLink className="w-3 h-3" />
          Verify Certificate
        </motion.a>
      ) : (
        <span className="text-[#4a5568] text-xs font-mono italic">
          {/* TODO: Add verification link */}
          Verification link coming soon
        </span>
      )}
    </motion.div>
  );
}

export default function Certifications() {
  const ref = useRef(null);
  const isInView = useInView(ref, { once: true, margin: "-80px" });

  return (
    <section
      id="certifications"
      className="section-padding"
      aria-label="Certifications section"
    >
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        <motion.div
          ref={ref}
          initial={{ opacity: 0, y: 30 }}
          animate={isInView ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.7, ease: "easeOut" }}
          className="mb-12"
        >
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/4 border border-white/8 text-[#8b9ab0] text-xs font-mono tracking-widest uppercase mb-6">
            Certifications
          </div>
          <div className="flex flex-col lg:flex-row gap-4 lg:gap-10 items-start">
            <h2 className="font-display text-3xl sm:text-4xl font-bold text-[#e8eaf0] leading-tight lg:max-w-xs">
              Learning &amp;{" "}
              <span className="gradient-text">credentials</span>
            </h2>
            <p className="text-[#8b9ab0] text-[15px] leading-relaxed max-w-lg lg:pt-2">
              Certifications and courses completed across cloud, cybersecurity,
              full-stack development, and machine learning disciplines.
            </p>
          </div>
        </motion.div>

        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {certifications.map((cert, i) => (
            <CertCard key={cert.title} cert={cert} index={i} />
          ))}
        </div>
      </div>
    </section>
  );
}
