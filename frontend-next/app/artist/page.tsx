"use client";

import { useState, useEffect, Suspense } from "react";
import { useSearchParams } from "next/navigation";
import Link from "next/link";
import { motion } from "framer-motion";
import MusicCard from "@/components/MusicCard";
import { usePlayer } from "@/components/PlayerProvider";
import { getArtistInfo, getArtistTracks } from "@/lib/api";
import type { Song } from "@/lib/mock-data";
import type { Artist } from "@/lib/mock-data";

function ArtistContent() {
  const searchParams = useSearchParams();
  const artistName = searchParams.get("name") || "";
  const { playSong } = usePlayer();
  const [artist, setArtist] = useState<Artist | null>(null);
  const [songs, setSongs] = useState<Song[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!artistName) {
      setLoading(false);
      setError("No artist specified");
      return;
    }
    setLoading(true);
    setError(null);
    Promise.all([
      getArtistInfo(artistName),
      getArtistTracks(artistName, 24),
    ])
      .then(([artistInfo, tracks]) => {
        setArtist(
          artistInfo
            ? { id: artistInfo.id, name: artistInfo.name, imageUrl: artistInfo.image_url, followers: artistInfo.followers }
            : { id: artistName, name: artistName }
        );
        setSongs(tracks);
      })
      .catch(() => setError("Could not load artist. Add Spotify API keys in backend/app/.env for full integration."))
      .finally(() => setLoading(false));
  }, [artistName]);

  if (!artistName) {
    return (
      <div className="max-w-6xl mx-auto px-6 py-12">
        <Link href="/" className="inline-flex items-center gap-2 text-weather-cloud/80 hover:text-weather-sunny mb-6 transition-colors">
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
          </svg>
          Back
        </Link>
        <p className="text-weather-cloud/70 py-12">Select an artist to view their songs.</p>
      </div>
    );
  }

  if (loading) {
    return (
      <div className="max-w-6xl mx-auto px-6 py-12">
        <div className="flex flex-col items-center justify-center py-20 gap-4">
          <div className="w-12 h-12 border-4 border-weather-sunny/30 border-t-weather-sunny rounded-full animate-spin" />
          <p className="text-weather-cloud/80">Loading {artistName}...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto px-6">
      <Link href="/" className="inline-flex items-center gap-2 text-weather-cloud/80 hover:text-weather-sunny mb-6 transition-colors">
        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
        </svg>
        Back
      </Link>

      <motion.div
        initial={false}
        animate={{ opacity: 1 }}
        className="flex flex-col md:flex-row gap-8 items-start mb-12"
      >
        <div className="w-48 h-48 rounded-2xl overflow-hidden flex-shrink-0 bg-gradient-to-br from-sky-day/30 to-weather-night/30 border border-sky-day/20 flex items-center justify-center">
          {artist?.imageUrl ? (
            <img src={artist.imageUrl} alt={artist.name} className="w-full h-full object-cover" />
          ) : (
            <span className="text-8xl opacity-50">♪</span>
          )}
        </div>
        <div>
          <h1 className="text-4xl font-bold mb-2">{artist?.name || artistName}</h1>
          <p className="text-weather-cloud/80">
            {artist?.followers ? `${(artist.followers / 1e6).toFixed(1)}M followers on Spotify` : "Artist"}
          </p>
        </div>
      </motion.div>

      {error && (
        <div className="mb-6 px-4 py-3 rounded-xl bg-amber-500/20 border border-amber-500/30 text-amber-200 text-sm">
          {error}
        </div>
      )}

      <section>
        <h2 className="text-2xl font-bold mb-6 text-weather-sunny">Top Tracks</h2>
        {songs.length > 0 ? (
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-4">
            {songs.map((song, i) => (
              <MusicCard key={song.id} song={song} index={i} onPlay={playSong} />
            ))}
          </div>
        ) : (
          <p className="text-gray-500 py-8">
            No tracks found. Add SPOTIFY_CLIENT_ID and SPOTIFY_CLIENT_SECRET to backend/app/.env for Spotify integration.
          </p>
        )}
      </section>
    </div>
  );
}

export default function ArtistPage() {
  return (
    <Suspense fallback={
      <div className="max-w-6xl mx-auto px-6 py-12">
        <div className="w-12 h-12 border-4 border-weather-sunny/30 border-t-weather-sunny rounded-full animate-spin mx-auto" />
      </div>
    }>
      <ArtistContent />
    </Suspense>
  );
}
