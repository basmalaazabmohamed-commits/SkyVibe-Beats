"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import MusicCard from "@/components/MusicCard";
import ArtistCard from "@/components/ArtistCard";
import { usePlayer } from "@/components/PlayerProvider";
import { MOCK_SONGS, MOCK_ARTISTS } from "@/lib/mock-data";
import { searchSongs, searchSpotifyTracks } from "@/lib/api";
import type { Song } from "@/lib/mock-data";

type Tab = "all" | "songs" | "artists";

export default function SearchPage() {
  const { playSong } = usePlayer();
  const [query, setQuery] = useState("");
  const [activeTab, setActiveTab] = useState<Tab>("all");
  const [isLoading, setIsLoading] = useState(false);
  const [hasSearched, setHasSearched] = useState(false);
  const [apiUnavailable, setApiUnavailable] = useState(false);
  const [filteredSongs, setFilteredSongs] = useState<Song[]>([]);
  const [filteredArtists, setFilteredArtists] = useState<{ id: string; name: string }[]>([]);

  const handleSearch = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!query.trim()) return;
    setIsLoading(true);
    setHasSearched(false);
    setApiUnavailable(false);
    const q = query.trim();
    try {
      let songs = await searchSongs({ q, limit: 24 });
      if (songs.length === 0) {
        try {
          songs = await searchSpotifyTracks(q, 24);
        } catch {
          /* keep empty */
        }
      }
      setFilteredSongs(songs);
      const artists = Array.from(
        new Map(songs.map((s) => [s.artist, { id: s.artist, name: s.artist }])).values()
      );
      setFilteredArtists(artists);
      setHasSearched(true);
    } catch {
      setApiUnavailable(true);
      try {
        const spotifySongs = await searchSpotifyTracks(q, 24);
        setFilteredSongs(spotifySongs);
        const artists = Array.from(
          new Map(spotifySongs.map((s) => [s.artist, { id: s.artist, name: s.artist }])).values()
        );
        setFilteredArtists(artists);
      } catch {
        setFilteredSongs(
          MOCK_SONGS.filter(
            (s) =>
              s.title.toLowerCase().includes(q.toLowerCase()) ||
              s.artist.toLowerCase().includes(q.toLowerCase()) ||
              s.album.toLowerCase().includes(q.toLowerCase())
          )
        );
        setFilteredArtists(
          MOCK_ARTISTS.filter((a) => a.name.toLowerCase().includes(q.toLowerCase()))
        );
      }
      setHasSearched(true);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="max-w-6xl mx-auto px-6">
      <motion.div
        initial={false}
        animate={{ opacity: 1, y: 0 }}
        className="mb-10"
      >
        <h1 className="text-3xl md:text-4xl font-bold mb-2 text-weather-sunny">Search</h1>
        <p className="text-weather-cloud/90 mb-6">Find tracks, artists, and albums.</p>

        <form onSubmit={handleSearch} className="relative max-w-xl">
          <motion.input
            whileFocus={{ scale: 1.01 }}
            type="text"
            value={query}
            onChange={(e: React.ChangeEvent<HTMLInputElement>) => setQuery(e.target.value)}
            placeholder="What do you want to listen to?"
            className="w-full px-6 py-4 rounded-2xl glass border border-sky-day/20 focus:border-weather-sunny focus:outline-none text-lg transition-colors"
          />
          <button
            type="submit"
            disabled={isLoading}
            className="absolute right-2 top-1/2 -translate-y-1/2 px-5 py-2 bg-weather-sunny text-sky-midnight font-semibold rounded-xl disabled:opacity-60 shadow-glow-sun transition-opacity hover:opacity-90 active:opacity-80"
          >
            {isLoading ? (
              <span className="inline-block w-5 h-5 border-2 border-black/30 border-t-black rounded-full animate-spin" />
            ) : (
              "Search"
            )}
          </button>
        </form>

        {apiUnavailable && (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            className="mt-4 px-4 py-3 rounded-xl bg-amber-500/20 border border-amber-500/30 text-amber-200 text-sm"
          >
            Backend unavailable. Showing placeholder results.
          </motion.div>
        )}
      </motion.div>

      {hasSearched && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="flex gap-2 mb-8"
        >
          {(["all", "songs", "artists"] as Tab[]).map((tab) => (
            <motion.button
              key={tab}
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.98 }}
              onClick={() => setActiveTab(tab)}
              className={`px-4 py-2 rounded-full text-sm font-medium capitalize transition-colors ${
                activeTab === tab
                  ? "bg-weather-sunny text-sky-midnight"
                  : "bg-white/10 text-weather-cloud/80 hover:text-white"
              }`}
            >
              {tab}
            </motion.button>
          ))}
        </motion.div>
      )}

      <AnimatePresence mode="wait">
        {isLoading ? (
          <motion.div
            key="loading"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="flex flex-col items-center justify-center py-20 gap-4"
          >
            <div className="w-12 h-12 border-4 border-weather-sunny/30 border-t-weather-sunny rounded-full animate-spin" />
            <p className="text-weather-cloud/80">Searching...</p>
          </motion.div>
        ) : hasSearched ? (
          <motion.div
            key="results"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="space-y-10"
          >
            {(activeTab === "all" || activeTab === "songs") && (
              <section>
                <h2 className="text-xl font-bold mb-4 text-weather-sunny">Songs</h2>
                {filteredSongs.length > 0 ? (
                  <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-4">
                    {filteredSongs.map((song, i) => (
                      <MusicCard key={song.id} song={song} index={i} onPlay={playSong} />
                    ))}
                  </div>
                ) : (
                  <p className="text-gray-500 py-8">No songs found.</p>
                )}
              </section>
            )}

            {(activeTab === "all" || activeTab === "artists") && (
              <section>
                <h2 className="text-xl font-bold mb-4 text-sky-day">Artists</h2>
                {filteredArtists.length > 0 ? (
                  <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
                    {filteredArtists.map((artist, i) => (
                      <ArtistCard
                        key={artist.id}
                        artist={{ id: artist.id, name: artist.name }}
                        index={i}
                      />
                    ))}
                  </div>
                ) : (
                  <p className="text-weather-cloud/70 py-8">No artists found.</p>
                )}
              </section>
            )}
          </motion.div>
        ) : (
          <motion.div
            key="empty"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="text-center py-20"
          >
            <div className="w-20 h-20 rounded-2xl glass flex items-center justify-center mx-auto mb-4">
              <svg className="w-10 h-10 text-weather-cloud/70" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
              </svg>
            </div>
            <p className="text-weather-cloud/70">Search for songs, artists, or albums to get started.</p>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
