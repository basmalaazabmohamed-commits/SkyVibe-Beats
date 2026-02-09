"use client";

import { useState, useCallback, Suspense } from "react";
import { useSearchParams } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import MusicCard from "@/components/MusicCard";
import ArtistCard from "@/components/ArtistCard";
import { usePlayer } from "@/components/PlayerProvider";
import { MOCK_SONGS, MOCK_ARTISTS, sortSongsWithPreviewsFirst } from "@/lib/mock-data";
import { getRecommendations } from "@/lib/api";
import type { Song } from "@/lib/mock-data";

const WEATHER_OPTIONS = [
  { value: "sunny", label: "☀️ Sunny", gradient: "from-weather-sunny/30 via-amber-400/20 to-yellow-300/10" },
  { value: "rain", label: "🌧️ Rainy", gradient: "from-weather-rain/30 via-sky-500/20 to-slate-600/20" },
  { value: "cloudy", label: "☁️ Cloudy", gradient: "from-weather-cloud/20 via-slate-500/20 to-slate-400/15" },
  { value: "night", label: "🌙 Night", gradient: "from-weather-night/40 via-indigo-900/30 to-sky-midnight/50" },
];

const TIME_OPTIONS = [
  { value: "morning", label: "Morning" },
  { value: "afternoon", label: "Afternoon" },
  { value: "evening", label: "Evening" },
  { value: "night", label: "Night" },
];

const MOOD_OPTIONS = [
  { value: "energetic", label: "Energetic" },
  { value: "relaxed", label: "Relaxed" },
  { value: "focused", label: "Focused" },
  { value: "chill", label: "Chill" },
  { value: "happy", label: "Happy" },
  { value: "melancholic", label: "Melancholic" },
];

const WEATHER_TO_BACKEND: Record<string, string> = {
  sunny: "Sunny",
  rain: "Rainy",
  cloudy: "Cloudy",
  night: "Cloudy",
};

function WeatherMoodContent() {
  const searchParams = useSearchParams();
  const { playSong } = usePlayer();
  const qWeather = searchParams.get("weather") || "sunny";
  const [location, setLocation] = useState("");
  const [weather, setWeather] = useState(qWeather === "rainy" || qWeather === "rain" ? "rain" : ["sunny", "night", "cloudy"].includes(qWeather) ? qWeather : "sunny");
  const [timeOfDay, setTimeOfDay] = useState("afternoon");
  const [mood, setMood] = useState("");
  const [hasSearched, setHasSearched] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [recommendedSongs, setRecommendedSongs] = useState<Song[]>([]);
  const [apiError, setApiError] = useState<string | null>(null);

  const activeGradient = WEATHER_OPTIONS.find((w) => w.value === weather)?.gradient ?? WEATHER_OPTIONS[0].gradient;

  const loadRecommendations = useCallback(async () => {
    setIsLoading(true);
    setApiError(null);

    // Try API first; fall back to mock data (like previous version)
    const useMockData = () => {
      const filtered = MOCK_SONGS.filter((song) => {
        if (weather === "rain" && (song.genre === "Lo-fi" || song.title.includes("Rain"))) return true;
        if (weather === "sunny" && (song.genre === "Pop" || song.genre === "Chill")) return true;
        if (weather === "night" && (song.genre === "Indie" || song.genre === "Jazz")) return true;
        return true;
      }).slice(0, 8);
      setRecommendedSongs(filtered);
      setHasSearched(true);
    };

    try {
      const res = await getRecommendations({
        location: location.trim() || "inland",
        weather_type: WEATHER_TO_BACKEND[weather] || "Sunny",
        time_of_day: timeOfDay,
        mood: mood || undefined,
        limit: 12,
      });
      const songs = (res.recommended_songs || []).map((s, i) => ({
        id: `rec-${i}-${s.Track}-${s.Artist}`.replace(/\s/g, "-"),
        title: s.Track,
        artist: s.Artist,
        album: s.Track,
        duration: "0:00",
        genre: s.genre,
        previewUrl: (s as { preview_url?: string }).preview_url,
        imageUrl: (s as { image_url?: string }).image_url,
      }));
      setRecommendedSongs(sortSongsWithPreviewsFirst(songs));
      setHasSearched(true);
    } catch {
      setApiError("Could not reach the recommendation service. Showing sample results.");
      useMockData();
    } finally {
      setIsLoading(false);
    }
  }, [location, weather, timeOfDay, mood]);


  const artistsFromSongs = Array.from(
    new Map(recommendedSongs.map((s) => [s.artist, { id: s.artist, name: s.artist }])).values()
  );

  return (
    <div className="max-w-6xl mx-auto px-6">
      <motion.div
        initial={false}
        animate={{ opacity: 1, y: 0 }}
        className={`rounded-3xl p-8 md:p-12 mb-12 bg-gradient-to-br ${activeGradient} border border-sky-day/20 transition-all duration-500`}
      >
        <h1 className="text-3xl md:text-4xl font-bold mb-2">Weather & Mood</h1>
        <p className="text-weather-cloud/90 mb-8">Get personalized music based on your environment and feelings.</p>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
          <div>
            <label className="block text-sm font-medium text-weather-cloud/90 mb-2">Location</label>
            <motion.input
              whileFocus={{ scale: 1.01 }}
              type="text"
              value={location}
              onChange={(e: React.ChangeEvent<HTMLInputElement>) => setLocation(e.target.value)}
              placeholder="e.g. New York, Tokyo"
              className="w-full px-4 py-3 rounded-xl glass border border-sky-day/20 focus:border-weather-sunny focus:outline-none transition-colors"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-weather-cloud/90 mb-2">Weather</label>
            <div className="flex flex-wrap gap-2">
              {WEATHER_OPTIONS.map((opt) => (
                <motion.button
                  key={opt.value}
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.98 }}
                  onClick={() => setWeather(opt.value)}
                  className={`px-4 py-2 rounded-full text-sm font-medium transition-colors ${
                    weather === opt.value
                      ? "bg-weather-sunny text-sky-midnight"
                      : "bg-white/10 text-weather-cloud/90 hover:bg-white/20"
                  }`}
                >
                  {opt.label}
                </motion.button>
              ))}
            </div>
          </div>
          <div>
            <label className="block text-sm font-medium text-weather-cloud/90 mb-2">Time of Day</label>
            <div className="flex flex-wrap gap-2">
              {TIME_OPTIONS.map((opt) => (
                <motion.button
                  key={opt.value}
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.98 }}
                  onClick={() => setTimeOfDay(opt.value)}
                  className={`px-4 py-2 rounded-full text-sm font-medium transition-colors ${
                    timeOfDay === opt.value
                      ? "bg-weather-night text-white"
                      : "bg-white/10 text-weather-cloud/90 hover:bg-white/20"
                  }`}
                >
                  {opt.label}
                </motion.button>
              ))}
            </div>
          </div>
          <div>
            <label className="block text-sm font-medium text-weather-cloud/90 mb-2">Mood (optional)</label>
            <div className="flex flex-wrap gap-2">
              {MOOD_OPTIONS.map((opt) => (
                <motion.button
                  key={opt.value}
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.98 }}
                  onClick={() => setMood(mood === opt.value ? "" : opt.value)}
                  className={`px-4 py-2 rounded-full text-sm font-medium transition-colors ${
                    mood === opt.value
                      ? "bg-weather-sunny text-sky-midnight"
                      : "bg-white/10 text-weather-cloud/90 hover:bg-white/20"
                  }`}
                >
                  {opt.label}
                </motion.button>
              ))}
            </div>
          </div>
        </div>

        <motion.button
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
          onClick={loadRecommendations}
          disabled={isLoading}
          className="px-8 py-4 bg-weather-sunny text-sky-midnight font-semibold rounded-full disabled:opacity-70 shadow-glow-sun"
        >
          {isLoading ? (
            <span className="flex items-center gap-2">
              <span className="w-4 h-4 border-2 border-black/30 border-t-black rounded-full animate-spin" />
              Getting recommendations...
            </span>
          ) : (
            "Get Recommendations"
          )}
        </motion.button>
      </motion.div>

      {apiError && (
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-6 px-4 py-3 rounded-xl bg-amber-500/20 border border-amber-500/30 text-amber-200 text-sm"
        >
          {apiError}
        </motion.div>
      )}

      <AnimatePresence>
        {hasSearched && (
          <motion.section
            initial={false}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="space-y-10"
          >
            <div>
              <h2 className="text-2xl font-bold mb-6 text-weather-sunny">Recommended for you</h2>
              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
                {recommendedSongs.map((song, i) => (
                  <MusicCard key={song.id} song={song} index={i} onPlay={playSong} />
                ))}
              </div>
            </div>

            {artistsFromSongs.length > 0 && (
            <div>
              <h2 className="text-2xl font-bold mb-6 text-sky-day">Artists you might like</h2>
              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-4">
                {artistsFromSongs.map((artist, i) => (
                  <ArtistCard
                    key={artist.id}
                    artist={{ id: artist.id, name: artist.name }}
                    index={i}
                  />
                ))}
              </div>
            </div>
            )}
          </motion.section>
        )}
      </AnimatePresence>

      {!hasSearched && !isLoading && recommendedSongs.length === 0 && (
        <motion.p
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="text-center text-weather-cloud/70 py-12"
        >
          Select your preferences and click &quot;Get Recommendations&quot; to discover music.
        </motion.p>
      )}
    </div>
  );
}

export default function WeatherMoodPage() {
  return (
    <Suspense fallback={
      <div className="max-w-6xl mx-auto px-6 py-20 flex justify-center">
        <div className="w-12 h-12 border-4 border-weather-sunny/30 border-t-weather-sunny rounded-full animate-spin" />
      </div>
    }>
      <WeatherMoodContent />
    </Suspense>
  );
}
