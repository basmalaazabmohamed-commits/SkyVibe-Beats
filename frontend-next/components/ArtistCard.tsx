"use client";

import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import Link from "next/link";
import { getArtistInfo } from "../lib/api";
import type { Artist } from "../lib/mock-data";

interface ArtistCardProps {
  artist: Artist;
  index?: number;
}

export default function ArtistCard({ artist, index = 0 }: ArtistCardProps) {
  const [imageUrl, setImageUrl] = useState(artist.imageUrl);

  useEffect(() => {
    if (!imageUrl && artist.name) {
      getArtistInfo(artist.name).then((info) => {
        if (info?.image_url) setImageUrl(info.image_url);
      });
    }
  }, [artist.name, imageUrl]);

  return (
    <Link href={`/artist?name=${encodeURIComponent(artist.name)}`}>
      <motion.div
        initial={false}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: index * 0.05 }}
        whileHover={{ scale: 1.05, y: -4 }}
        className="glass rounded-xl p-4 text-center cursor-pointer group"
      >
        <div className="aspect-square w-24 rounded-full mx-auto mb-3 flex items-center justify-center overflow-hidden relative bg-gradient-to-br from-sky-day/30 to-weather-night/30 border border-sky-day/20">
          {imageUrl ? (
            <img
              src={imageUrl}
              alt={artist.name}
              className="w-full h-full object-cover"
            />
          ) : (
            <span className="text-4xl opacity-60">♪</span>
          )}
          <motion.div
            initial={false}
            whileHover={{ opacity: 1 }}
            className="absolute inset-0 flex items-center justify-center bg-black/40 rounded-full opacity-0 group-hover:opacity-100 transition-opacity"
          >
            <div className="w-10 h-10 rounded-full bg-weather-sunny flex items-center justify-center">
              <svg className="w-5 h-5 text-black ml-0.5" fill="currentColor" viewBox="0 0 24 24">
                <path d="M8 5v14l11-7z" />
              </svg>
            </div>
          </motion.div>
        </div>
        <h3 className="font-semibold truncate">{artist.name}</h3>
        <p className="text-xs text-weather-cloud/80">
          {artist.followers ? `${(artist.followers / 1e6).toFixed(1)}M followers` : "Artist"}
        </p>
      </motion.div>
    </Link>
  );
}
