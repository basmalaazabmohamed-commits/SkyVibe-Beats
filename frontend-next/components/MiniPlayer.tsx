"use client";

import { motion, AnimatePresence } from "framer-motion";
import { useState, useRef, useEffect } from "react";
import { Song } from "../lib/mock-data";

interface MiniPlayerProps {
  currentSong: Song | null;
  isPlaying: boolean;
  isFetchingPreview?: boolean;
  onPlayPause: () => void;
  onClose: () => void;
}

function formatTime(sec: number) {
  if (!isFinite(sec) || isNaN(sec)) return "0:00";
  const m = Math.floor(sec / 60);
  const s = Math.floor(sec % 60);
  return `${m}:${s.toString().padStart(2, "0")}`;
}

export default function MiniPlayer({ currentSong, isPlaying, isFetchingPreview = false, onPlayPause, onClose }: MiniPlayerProps) {
  const [progress, setProgress] = useState(0);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(30);
  const audioRef = useRef<HTMLAudioElement | null>(null);

  useEffect(() => {
    if (!currentSong) return;
    if (!currentSong.previewUrl) {
      setProgress(0);
      setCurrentTime(0);
      setDuration(30);
      return;
    }
    const audio = new Audio(currentSong.previewUrl);
    audioRef.current = audio;
    const onTimeUpdate = () => {
      if (audio.duration && isFinite(audio.duration)) {
        setProgress((audio.currentTime / audio.duration) * 100);
        setCurrentTime(audio.currentTime);
        setDuration(audio.duration);
      }
    };
    const onLoadedMetadata = () => {
      if (audio.duration && isFinite(audio.duration)) setDuration(audio.duration);
    };
    audio.addEventListener("timeupdate", onTimeUpdate);
    audio.addEventListener("loadedmetadata", onLoadedMetadata);
    audio.addEventListener("ended", () => {
      setProgress(0);
      setCurrentTime(0);
      onPlayPause();
    });
    if (isPlaying) audio.play().catch(() => {});
    return () => {
      audio.pause();
      audio.removeEventListener("timeupdate", onTimeUpdate);
      audio.removeEventListener("loadedmetadata", onLoadedMetadata);
      audioRef.current = null;
    };
  }, [currentSong?.id, currentSong?.previewUrl]);

  useEffect(() => {
    const audio = audioRef.current;
    if (!audio || !currentSong?.previewUrl) return;
    if (isPlaying) audio.play().catch(() => {});
    else audio.pause();
  }, [isPlaying, currentSong?.previewUrl]);

  if (!currentSong) return null;

  return (
    <AnimatePresence>
      <motion.div
        initial={{ y: 100, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        exit={{ y: 100, opacity: 0 }}
        className="fixed bottom-0 left-0 right-0 z-50 glass border-t border-sky-day/10"
      >
        <div className="max-w-7xl mx-auto px-6 py-4 flex items-center gap-6">
          <div className="flex items-center gap-4 flex-1 min-w-0">
            <div className="w-14 h-14 rounded-lg bg-gradient-to-br from-sky-day to-weather-night flex items-center justify-center shrink-0 overflow-hidden">
              {currentSong.imageUrl ? (
                <img src={currentSong.imageUrl} alt={currentSong.title} className="w-full h-full object-cover" />
              ) : (
                <span className="text-2xl">♪</span>
              )}
            </div>
            <div className="min-w-0">
              <p className="font-semibold truncate">{currentSong.title}</p>
              <p className="text-sm text-weather-cloud/90 truncate">{currentSong.artist}</p>
              {currentSong.previewUrl ? (
                <p className="text-xs text-gray-500 mt-0.5">30-sec preview • Spotify</p>
              ) : (
                <div className="flex items-center gap-2 mt-1 flex-wrap">
                  {isFetchingPreview ? (
                    <p className="text-xs text-weather-cloud/80">Loading 30-sec preview...</p>
                  ) : (
                    <>
                      <p className="text-xs text-weather-cloud/80">No 30-sec preview available for this track.</p>
                      <a
                        href={`https://open.spotify.com/search/${encodeURIComponent(`${currentSong.title} ${currentSong.artist}`)}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium bg-weather-sunny text-sky-midnight hover:bg-weather-sunny/90 transition-colors"
                      >
                        <svg className="w-4 h-4" viewBox="0 0 24 24" fill="currentColor">
                          <path d="M12 0C5.4 0 0 5.4 0 12s5.4 12 12 12 12-5.4 12-12S18.66 0 12 0zm5.521 17.34c-.24.359-.66.48-1.021.24-2.82-1.74-6.36-2.101-10.561-1.141-.418.122-.779-.179-.899-.539-.12-.421.18-.78.54-.9 4.56-1.021 8.52-.6 11.64 1.32.42.18.479.659.301 1.02zm1.44-3.3c-.301.42-.841.6-1.262.3-3.239-1.98-8.159-2.58-11.939-1.38-.479.12-1.02-.12-1.14-.6-.12-.48.12-1.021.6-1.141C9.6 9.9 15 10.561 18.72 12.84c.361.181.54.78.241 1.2zm.12-3.36C15.24 8.4 8.82 8.16 5.16 9.301c-.6.179-1.2-.181-1.38-.721-.18-.601.18-1.2.72-1.381 4.26-1.26 11.28-1.02 15.721 1.621.539.3.719 1.02.419 1.56-.299.421-1.02.599-1.559.3z" />
                        </svg>
                        Open in Spotify for full song
                      </a>
                    </>
                  )}
                </div>
              )}
            </div>
          </div>

          <div className="flex flex-col items-center gap-2 flex-1 max-w-xl">
            <div className="flex items-center gap-4">
              <button className="text-weather-cloud/60 hover:text-white transition-colors" disabled>
                <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
                  <path d="M6 6h2v12H6zm3.5 6l8.5 6V6z" />
                </svg>
              </button>
              <motion.button
                whileHover={{ scale: 1.1 }}
                whileTap={{ scale: 0.95 }}
                onClick={onPlayPause}
                disabled={!currentSong.previewUrl}
                className="w-12 h-12 rounded-full bg-weather-sunny flex items-center justify-center shadow-glow-sun disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {isPlaying ? (
                  <svg className="w-6 h-6 text-black" fill="currentColor" viewBox="0 0 24 24">
                    <path d="M6 4h4v16H6V4zm8 0h4v16h-4V4z" />
                  </svg>
                ) : (
                  <svg className="w-6 h-6 text-black ml-1" fill="currentColor" viewBox="0 0 24 24">
                    <path d="M8 5v14l11-7z" />
                  </svg>
                )}
              </motion.button>
              <button className="text-weather-cloud/60 hover:text-white transition-colors" disabled>
                <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
                  <path d="M6 18l8.5-6L6 6v12zM16 6v12h2V6h-2z" />
                </svg>
              </button>
            </div>
            <div className="w-full flex items-center gap-2">
              <span className="text-xs text-gray-500 w-10 text-right">
                {currentSong.previewUrl ? formatTime(currentTime) : "—"}
              </span>
              <div
                className="flex-1 h-1.5 bg-gray-700 rounded-full overflow-hidden cursor-pointer"
                onClick={(e: React.MouseEvent<HTMLDivElement>) => {
                  if (!currentSong.previewUrl) return;
                  const rect = e.currentTarget.getBoundingClientRect();
                  const x = e.clientX - rect.left;
                  const pct = Math.max(0, Math.min(100, (x / rect.width) * 100));
                  setProgress(pct);
                  const audio = audioRef.current;
                  if (audio && audio.duration) {
                    audio.currentTime = (pct / 100) * audio.duration;
                    setCurrentTime(audio.currentTime);
                  }
                }}
              >
                <motion.div
                  className="h-full bg-weather-sunny rounded-full"
                  initial={false}
                  animate={{ width: `${progress}%` }}
                  transition={{ type: "spring", stiffness: 300, damping: 30 }}
                />
              </div>
              <span className="text-xs text-gray-500 w-10">
                {currentSong.previewUrl ? formatTime(duration) : "—"}
              </span>
            </div>
          </div>

          <div className="flex items-center gap-2 flex-1 justify-end">
            <button onClick={onClose} className="text-weather-cloud/70 hover:text-white transition-colors p-2">
              <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
                <path d="M19 6.41L17.59 5 12 10.59 6.41 5 5 6.41 10.59 12 5 17.59 6.41 19 12 13.41 17.59 19 19 17.59 13.41 12z" />
              </svg>
            </button>
          </div>
        </div>
      </motion.div>
    </AnimatePresence>
  );
}
