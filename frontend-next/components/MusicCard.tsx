"use client";

import { motion } from "framer-motion";
import { Song } from "../lib/mock-data";

interface MusicCardProps {
  key?: string;
  song: Song;
  index?: number;
  onPlay?: (song: Song) => void;
}

export default function MusicCard({ song, index = 0, onPlay }: MusicCardProps) {
  return (
    <motion.div
      initial={false}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: (index ?? 0) * 0.05 }}
      whileHover={{ scale: 1.02, y: -4 }}
      className="group relative glass rounded-xl p-4 cursor-pointer overflow-hidden"
      onClick={() => onPlay?.(song)}
    >
      <div className="aspect-square rounded-lg bg-gradient-to-br from-sky-day/20 to-weather-night/20 mb-4 flex items-center justify-center overflow-hidden relative group/cover border border-sky-day/10">
        {song.imageUrl ? (
          <img src={song.imageUrl} alt={song.title} className="w-full h-full object-cover" />
        ) : (
          <span className="text-4xl opacity-50">♪</span>
        )}
        <div className="absolute inset-0 flex items-center justify-center bg-black/40 backdrop-blur-sm opacity-0 group-hover/cover:opacity-100 transition-opacity">
          <motion.button
            whileHover={{ scale: 1.1 }}
            whileTap={{ scale: 0.95 }}
            className="w-14 h-14 rounded-full bg-weather-sunny flex items-center justify-center shadow-glow-sun"
            onClick={(e: React.MouseEvent<HTMLButtonElement>) => {
              e.stopPropagation();
              onPlay?.(song);
            }}
          >
            <svg className="w-6 h-6 text-black ml-1" fill="currentColor" viewBox="0 0 24 24">
              <path d="M8 5v14l11-7z" />
            </svg>
          </motion.button>
        </div>
      </div>
      <h3 className="font-semibold truncate">{song.title}</h3>
      <p className="text-sm text-gray-400 truncate">{song.artist}</p>
      {song.previewUrl && (
        <span className="inline-block mt-1 text-[10px] px-2 py-0.5 rounded bg-weather-rain/20 text-weather-rain">
          30s preview
        </span>
      )}
    </motion.div>
  );
}
