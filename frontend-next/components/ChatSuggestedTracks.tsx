"use client";

import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import Link from "next/link";
import { usePlayer } from "./PlayerProvider";
import { searchSpotifyTracks } from "@/lib/api";
import type { Song } from "@/lib/mock-data";

function IconMusic() {
  return (
    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19V6l12-3v13M9 19c0 1.105-1.343 2-3 2s-3-.895-3-2 1.343-2 3-2 3 .895 3 2zm12-3c0 1.105-1.343 2-3 2s-3-.895-3-2 1.343-2 3-2 3 .895 3 2z" />
    </svg>
  );
}

function deriveSearchQuery(text: string): string {
  const t = text.toLowerCase();
  if (/\b(rain|rainy)\b/.test(t)) return "rainy lofi chill";
  if (/\b(sunny|sun|bright|upbeat)\b/.test(t)) return "sunny pop upbeat";
  if (/\b(night|evening|mellow)\b/.test(t)) return "night indie mellow";
  if (/\b(workout|energetic|gym)\b/.test(t)) return "workout energetic";
  if (/\b(chill|relax)\b/.test(t)) return "chill lo-fi";
  if (/\b(sad|melancholic)\b/.test(t)) return "sad acoustic";
  if (/\b(party|happy)\b/.test(t)) return "party upbeat pop";
  if (/\b(jazz)\b/.test(t)) return "jazz instrumental";
  if (/\b(lo-fi)\b/.test(t)) return "lofi beats";
  if (/\b(pop)\b/.test(t)) return "pop hits";
  return "chill music";
}

interface ChatSuggestedTracksProps {
  messageText: string;
}

export default function ChatSuggestedTracks({ messageText }: ChatSuggestedTracksProps) {
  const { playSong } = usePlayer();
  const [tracks, setTracks] = useState<Song[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const query = deriveSearchQuery(messageText);
    searchSpotifyTracks(query, 4)
      .then(setTracks)
      .catch(() => setTracks([]))
      .finally(() => setLoading(false));
  }, [messageText]);

  if (loading) {
    return (
      <div className="mt-4 pt-4 border-t border-white/10">
        <p className="text-xs text-weather-cloud/80 mb-3">Loading suggested tracks...</p>
        <div className="flex gap-2">
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="w-16 h-16 rounded-lg bg-sky-night/50 animate-pulse" />
          ))}
        </div>
      </div>
    );
  }

  if (tracks.length === 0) return null;

  return (
    <div className="mt-4 pt-4 border-t border-white/10">
      <p className="text-xs text-weather-cloud/80 mb-3">Suggested tracks</p>
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        {tracks.map((song, j) => (
          <motion.div
            key={song.id}
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: j * 0.05 }}
            whileHover={{ scale: 1.03 }}
            onClick={() => playSong(song)}
            className="flex flex-col rounded-xl bg-sky-night/50 p-2 border border-sky-day/10 hover:border-weather-sunny/40 transition-colors cursor-pointer"
          >
            <div className="aspect-square rounded-lg overflow-hidden bg-gradient-to-br from-sky-day/20 to-weather-night/20 flex items-center justify-center mb-2 relative group">
              {song.imageUrl ? (
                <img src={song.imageUrl} alt={song.title} className="w-full h-full object-cover" />
              ) : (
                <IconMusic />
              )}
              <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 flex items-center justify-center transition-opacity">
                <div className="w-10 h-10 rounded-full bg-weather-sunny flex items-center justify-center">
                  <svg className="w-5 h-5 text-sky-midnight ml-0.5" fill="currentColor" viewBox="0 0 24 24">
                    <path d="M8 5v14l11-7z" />
                  </svg>
                </div>
              </div>
            </div>
            <p className="text-xs font-medium truncate">{song.title}</p>
            <p className="text-[10px] text-weather-cloud/70 truncate">{song.artist}</p>
          </motion.div>
        ))}
      </div>
    </div>
  );
}
