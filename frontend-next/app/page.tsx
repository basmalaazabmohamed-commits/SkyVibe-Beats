"use client";

import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import Link from "next/link";
import MusicCard from "../components/MusicCard";
import ArtistCard from "../components/ArtistCard";
import { usePlayer } from "../components/PlayerProvider";
import { useAuth } from "@/contexts/AuthContext";
import { MOCK_ARTISTS, MOCK_SONGS } from "../lib/mock-data";
import { getTrending, getPlaylists } from "../lib/api";
import type { Song } from "../lib/mock-data";
import type { PlaylistItem } from "../lib/api";

const FLOW_STEPS = [
  {
    step: 1,
    title: "Choose your vibe",
    desc: "Select weather, time of day, and mood.",
    icon: "☀️",
    gradient: "from-weather-sunny/30 to-amber-500/20",
  },
  {
    step: 2,
    title: "Get matched",
    desc: "We recommend songs that fit your environment.",
    icon: "🎵",
    gradient: "from-sky-day/30 to-weather-rain/20",
  },
  {
    step: 3,
    title: "Listen or explore",
    desc: "Play 30‑sec previews or open in Spotify.",
    icon: "🎧",
    gradient: "from-weather-night/30 to-indigo-600/20",
  },
];

const FEATURE_CARDS = [
  {
    title: "Weather & Mood",
    desc: "Select location, weather, time, and mood to get personalized music.",
    href: "/weather-mood",
    cta: "Get Recommendations",
    gradient: "from-weather-sunny/40 via-amber-500/20 to-sky-day/30",
    icon: "🌤️",
  },
  {
    title: "Search Music",
    desc: "Find tracks, artists, and albums with Spotify.",
    href: "/search",
    cta: "Search",
    gradient: "from-weather-rain/30 via-sky-500/20 to-weather-cloud/20",
    icon: "🔍",
  },
  {
    title: "SkyVibe",
    desc: "Chat with AI for smart, context-aware music suggestions.",
    href: "/chat",
    cta: "Chat with SkyVibe",
    gradient: "from-weather-night/40 via-indigo-600/30 to-sky-midnight/50",
    icon: "✨",
  },
];

function getDisplayName(email: string, name?: string): string {
  return name?.trim() || email.split("@")[0] || "User";
}

export default function HomePage() {
  const { playSong } = usePlayer();
  const { user } = useAuth();
  const displayName = user ? getDisplayName(user.email, user.name) : null;
  const [trendingSongs, setTrendingSongs] = useState<Song[]>(MOCK_SONGS.slice(0, 6));
  const [playlists, setPlaylists] = useState<PlaylistItem[]>([]);

  useEffect(() => {
    getTrending(6, true, "Sunny")
      .then(setTrendingSongs)
      .catch(() => {});
  }, []);

  useEffect(() => {
    getPlaylists()
      .then(setPlaylists)
      .catch(() => {});
  }, []);

  const defaultPlaylists: PlaylistItem[] = [
    { id: "sunny", name: "Sunny Vibes", description: "Perfect for bright days", image_url: undefined, tracks: [] },
    { id: "rainy", name: "Rainy Lo-fi", description: "Chill beats for rainy days", image_url: undefined, tracks: [] },
    { id: "night", name: "Night Drive", description: "Late night energy", image_url: undefined, tracks: [] },
  ];
  const displayPlaylists = playlists.length > 0 ? playlists : defaultPlaylists;

  return (
    <div className="max-w-7xl mx-auto px-6">
      {/* Hero */}
      <section className="rounded-3xl p-10 md:p-16 mb-14 bg-gradient-to-br from-sky-day/25 via-weather-sunny/15 to-weather-night/20 border border-sky-day/20 relative overflow-hidden">
        <div className="absolute inset-0 opacity-20" aria-hidden>
          <div className="absolute top-10 left-10 text-6xl">☀️</div>
          <div className="absolute top-20 right-20 text-5xl">☁️</div>
          <div className="absolute bottom-16 left-1/4 text-4xl">🌙</div>
          <div className="absolute bottom-10 right-1/3 text-5xl">🌧️</div>
        </div>
        <motion.div initial={false} animate={{ opacity: 1, y: 0 }} className="relative text-center">
          {displayName && (
            <p className="text-weather-sunny/90 text-sm font-medium mb-2">
              Welcome back, {displayName} ✨
            </p>
          )}
          <h1 className="text-4xl md:text-6xl font-bold mb-4 bg-gradient-to-r from-weather-sunny via-sky-day to-weather-night bg-clip-text text-transparent">
            SkyVibe Beats
          </h1>
          <p className="text-weather-cloud/90 text-lg mb-10 max-w-2xl mx-auto">
            Discover music that matches your weather, mood, and vibe. Powered by AI and Spotify.
          </p>

          {/* How it works */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-12 text-left">
            {FLOW_STEPS.map((item) => (
              <motion.div
                key={item.step}
                initial={false}
                className={`rounded-2xl p-6 bg-gradient-to-br ${item.gradient} border border-sky-day/20`}
              >
                <span className="text-3xl mb-3 block">{item.icon}</span>
                <span className="text-sm font-medium text-weather-cloud/80">Step {item.step}</span>
                <h3 className="text-lg font-semibold mb-2">{item.title}</h3>
                <p className="text-sm text-weather-cloud/90">{item.desc}</p>
              </motion.div>
            ))}
          </div>

          {/* Target */}
          <div className="rounded-2xl p-6 mb-12 glass border border-sky-day/20 max-w-2xl mx-auto">
            <h2 className="text-xl font-bold mb-2 text-weather-sunny">Our goal</h2>
            <p className="text-weather-cloud/90">
              We match music to your real-life context—sunny mornings, rainy afternoons, or late-night vibes—so you
              always have the right soundtrack.
            </p>
          </div>

          {/* Feature CTAs */}
          <div className="flex gap-4 justify-center flex-wrap">
            {FEATURE_CARDS.map((card) => (
              <Link key={card.href} href={card.href}>
                <motion.button
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  className={`px-6 py-3 rounded-full font-semibold bg-gradient-to-r ${card.gradient} border border-sky-day/30 shadow-lg transition-shadow hover:shadow-xl`}
                >
                  {card.cta}
                </motion.button>
              </Link>
            ))}
          </div>
        </motion.div>
      </section>

      {/* Feature cards with weather theme */}
      <section className="mb-14">
        <h2 className="text-2xl font-bold mb-6 text-weather-sunny">Try the features</h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {FEATURE_CARDS.map((card) => (
            <Link key={card.href} href={card.href}>
              <motion.div
                whileHover={{ y: -4 }}
                className={`rounded-2xl p-6 bg-gradient-to-br ${card.gradient} border border-sky-day/20 hover:border-weather-sunny/30 transition-colors cursor-pointer h-full`}
              >
                <span className="text-4xl mb-3 block">{card.icon}</span>
                <h3 className="font-semibold text-lg mb-2">{card.title}</h3>
                <p className="text-sm text-weather-cloud/90 mb-4">{card.desc}</p>
                <span className="text-weather-sunny font-medium text-sm">→ {card.cta}</span>
              </motion.div>
            </Link>
          ))}
        </div>
      </section>

      {/* Featured Songs */}
      {trendingSongs.length > 0 && (
        <section className="mb-12">
          <h2 className="text-2xl font-bold mb-6 text-sky-day">Featured Songs</h2>
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-4">
            {trendingSongs.map((song, i) => (
              <MusicCard key={song.id} song={song} index={i} onPlay={playSong} />
            ))}
          </div>
        </section>
      )}

      {/* Popular Artists */}
      <section className="mb-12">
        <h2 className="text-2xl font-bold mb-6 text-weather-night">Popular Artists</h2>
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-4">
          {MOCK_ARTISTS.map((artist, i) => (
            <ArtistCard key={artist.id} artist={artist} index={i} />
          ))}
        </div>
      </section>

      {/* Popular Playlists */}
      <section className="mb-12">
        <h2 className="text-2xl font-bold mb-6 text-weather-rain">Popular Playlists</h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {displayPlaylists.map((playlist) => (
            <Link key={playlist.id} href={`/weather-mood?weather=${playlist.id}`}>
              <motion.div
                whileHover={{ y: -2 }}
                className="glass rounded-2xl p-6 cursor-pointer border border-sky-day/10 hover:border-weather-sunny/20 transition-colors"
              >
                <div className="aspect-square rounded-xl overflow-hidden bg-gradient-to-br from-sky-day/30 to-weather-rain/30 mb-4 flex items-center justify-center">
                  {playlist.image_url ? (
                    <img src={playlist.image_url} alt={playlist.name} className="w-full h-full object-cover" />
                  ) : (
                    <span className="text-6xl opacity-50">♪</span>
                  )}
                </div>
                <h3 className="font-semibold text-lg">{playlist.name}</h3>
                <p className="text-sm text-weather-cloud/80">{playlist.description}</p>
                {playlist.tracks && playlist.tracks.length > 0 && (
                  <p className="text-xs text-weather-cloud/60 mt-1">{playlist.tracks.length} tracks</p>
                )}
              </motion.div>
            </Link>
          ))}
        </div>
      </section>
    </div>
  );
}
