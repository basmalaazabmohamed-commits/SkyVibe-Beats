"use client";

import { motion } from "framer-motion";
import Link from "next/link";

export default function Logo() {
  return (
    <Link href="/" className="flex items-center gap-2 group">
      <motion.div
        className="relative w-10 h-10 rounded-xl bg-gradient-to-br from-sky-day via-weather-sunny to-weather-night flex items-center justify-center shadow-glow-moon"
        whileHover={{ scale: 1.05 }}
        whileTap={{ scale: 0.98 }}
      >
        <svg viewBox="0 0 40 40" className="w-6 h-6 text-white drop-shadow-sm">
          {/* Music note */}
          <path d="M18 8v16M18 8l8 4M18 8l-8 4" stroke="currentColor" strokeWidth="2" fill="none" strokeLinecap="round" />
          <circle cx="26" cy="12" r="2" fill="currentColor" />
          <circle cx="14" cy="8" r="1.5" fill="currentColor" className="opacity-90" />
          {/* Weather cloud */}
          <ellipse cx="32" cy="18" rx="3" ry="2.5" stroke="currentColor" strokeWidth="1.5" fill="none" className="opacity-85" />
          {/* AI spark */}
          <circle cx="34" cy="10" r="1" fill="currentColor" className="opacity-80" />
        </svg>
      </motion.div>
      <span className="font-bold text-lg group-hover:text-weather-sunny transition-colors">SkyVibe Beats</span>
    </Link>
  );
}
