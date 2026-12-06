"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { Mic, Sparkles, Share2, Music } from "lucide-react";

const features = [
  {
    icon: <Mic size={28} />,
    title: "Blow out candles",
    desc: "Real mic-based blow detection using the Web Audio API & Meyda.",
    color: "text-rose-400",
    bg: "bg-rose-500/10",
    border: "border-rose-500/20",
  },
  {
    icon: <Sparkles size={28} />,
    title: "AI message",
    desc: "OpenAI generates a unique birthday message tailored to the person.",
    color: "text-purple-400",
    bg: "bg-purple-500/10",
    border: "border-purple-500/20",
  },
  {
    icon: <Music size={28} />,
    title: "Custom music",
    desc: "Pick a preset track or upload your own song for the moment.",
    color: "text-amber-400",
    bg: "bg-amber-500/10",
    border: "border-amber-500/20",
  },
  {
    icon: <Share2 size={28} />,
    title: "Magic link",
    desc: "Generate a shareable link — no account needed. Stored in Supabase.",
    color: "text-teal-400",
    bg: "bg-teal-500/10",
    border: "border-teal-500/20",
  },
];

export default function LandingPage() {
  return (
    <div className="min-h-screen flex flex-col items-center justify-center p-4 overflow-hidden relative">
      <div className="orb orb-pink w-[50vh] h-[50vh] top-0 left-0" />
      <div className="orb orb-purple w-[40vh] h-[40vh] bottom-0 right-0" style={{ animationDelay: "-2s" }} />
      <div className="noise" />

      <main className="z-10 w-full max-w-3xl text-center flex flex-col items-center gap-16">
        {/* Hero */}
        <section className="glass p-10 md:p-16 relative w-full">
          <div className="absolute -top-12 left-1/2 transform -translate-x-1/2 text-6xl animate-float">🎂</div>

          <motion.h1
            className="font-display text-5xl md:text-7xl mb-4 text-white drop-shadow-[0_0_15px_rgba(255,255,255,0.3)]"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
          >
            BlowWish <span className="gradient-text">AI</span>
          </motion.h1>

          <motion.p
            className="text-white/80 text-lg md:text-xl mb-10 max-w-lg mx-auto leading-relaxed"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.2 }}
          >
            Create magical birthday links. Your friends blow into their microphone to extinguish the
            candles, trigger confetti, and hear special music! 🎈
          </motion.p>

          <motion.div
            className="flex flex-col sm:flex-row gap-4 justify-center"
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.5, delay: 0.5 }}
          >
            <Link
              href="/create"
              className="btn-primary text-xl px-8 py-4 shadow-[0_0_40px_rgba(244,63,94,0.3)]"
            >
              Create a Birthday Link ✨
            </Link>
            <Link
              href="/wish/fallback?name=Demo&age=25&msg=Happy+demo+birthday+%F0%9F%8E%89"
              className="btn-secondary text-xl px-8 py-4"
            >
              See a Demo 🎁
            </Link>
          </motion.div>
        </section>

        {/* Feature grid */}
        <section className="w-full grid grid-cols-1 sm:grid-cols-2 gap-4">
          {features.map((f, i) => (
            <motion.div
              key={f.title}
              className={`glass glass-hover p-6 text-left flex gap-4 items-start border ${f.border}`}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.7 + i * 0.1 }}
            >
              <div className={`${f.bg} ${f.color} p-3 rounded-xl flex-shrink-0`}>{f.icon}</div>
              <div>
                <h3 className="text-white font-bold text-lg mb-1">{f.title}</h3>
                <p className="text-white/55 text-sm leading-relaxed">{f.desc}</p>
              </div>
            </motion.div>
          ))}
        </section>
      </main>

      <footer className="z-10 mt-16 mb-6 text-white/35 text-sm text-center space-y-1">
        <p>Built with Next.js 16 · Framer Motion · Web Audio API · Supabase · OpenAI</p>
        <p className="text-white/20">BlowWish AI — a portfolio project 🎂</p>
      </footer>
    </div>
  );
}
