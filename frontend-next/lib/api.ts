/**
 * API client for Music + Weather + AI backend.
 * Uses NEXT_PUBLIC_API_URL (default: http://localhost:8000)
 */

import type { Song } from "./mock-data";
import { sortSongsWithPreviewsFirst } from "./mock-data";

const getApiUrl = () =>
  (typeof process !== "undefined" && process.env?.NEXT_PUBLIC_API_URL) || "";

export interface BackendSong {
  Track: string;
  Artist: string;
  genre?: string;
  Energy?: number;
  Valence?: number;
}

function mapBackendSong(s: BackendSong, index: number): Song {
  return {
    id: `api-${index}-${s.Track}-${s.Artist}`.replace(/\s/g, "-"),
    title: s.Track,
    artist: s.Artist,
    album: s.Track,
    duration: "0:00",
    genre: s.genre,
  };
}

export async function getTrending(limit = 12, enrichSpotify = true, weatherType?: string): Promise<Song[]> {
  try {
    const params = new URLSearchParams();
    params.set("limit", String(limit));
    if (enrichSpotify) params.set("enrich", "1");
    if (weatherType) params.set("weather_type", weatherType);
    const url = `${getApiUrl()}/recommend/trending?${params}`;
    const res = await fetch(url);
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const data = await res.json();
    const songs = (data.songs || []) as BackendSong[];
    const mapped = songs.map((s, i) => ({
      ...mapBackendSong(s, i),
      previewUrl: (s as { preview_url?: string }).preview_url,
      imageUrl: (s as { image_url?: string }).image_url,
    }));
    return sortSongsWithPreviewsFirst(mapped);
  } catch (err) {
    console.warn("API getTrending failed:", err);
    throw err;
  }
}

export interface RecommendParams {
  location: string;
  weather_type?: string;
  mood?: string;
  time_of_day?: string;
  activity?: string;
  temperature?: number;
  humidity?: number;
  limit?: number;
}

export interface RecommendResponse {
  recommended_songs: (BackendSong & { preview_url?: string; image_url?: string })[];
  location?: string;
  weather_genre?: string;
  explanation?: string;
  error?: string;
}

export interface PlaylistItem {
  id: string;
  name: string;
  description: string;
  image_url?: string;
  tracks: { Track: string; Artist: string; preview_url?: string; image_url?: string }[];
}

export async function getPlaylists(): Promise<PlaylistItem[]> {
  try {
    const res = await fetch(`${getApiUrl()}/recommend/playlists?enrich=1`);
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const data = await res.json();
    return (data.playlists || []) as PlaylistItem[];
  } catch (err) {
    console.warn("API getPlaylists failed:", err);
    return [];
  }
}

export async function getRecommendations(params: RecommendParams): Promise<RecommendResponse> {
  try {
    const body = {
      location: params.location || "inland",
      weather_type: params.weather_type || null,
      mood: params.mood || null,
      time_of_day: params.time_of_day || null,
      activity: params.activity || null,
      temperature: params.temperature ?? null,
      humidity: params.humidity ?? null,
      limit: params.limit ?? 10,
      enrich_spotify: true,
    };
    const res = await fetch(`${getApiUrl()}/recommend`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const data = await res.json();
    if (data.error) throw new Error(data.error);
    return data;
  } catch (err) {
    console.warn("API getRecommendations failed:", err);
    throw err;
  }
}

export interface SearchParams {
  q?: string;
  genre?: string;
  mood?: string;
  limit?: number;
}

export async function searchSongs(params: SearchParams): Promise<Song[]> {
  try {
    const sp = new URLSearchParams();
    if (params.q) sp.set("q", params.q);
    if (params.genre) sp.set("genre", params.genre);
    if (params.mood) sp.set("mood", params.mood);
    sp.set("limit", String(params.limit ?? 20));
    sp.set("enrich", "1");
    const res = await fetch(`${getApiUrl()}/recommend/search?${sp}`);
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const data = await res.json();
    const songs = (data.songs || []) as (BackendSong & { preview_url?: string; image_url?: string })[];
    const mapped = songs.map((s, i) => ({
      ...mapBackendSong(s, i),
      previewUrl: s.preview_url,
      imageUrl: s.image_url,
    }));
    return sortSongsWithPreviewsFirst(mapped);
  } catch (err) {
    console.warn("API searchSongs failed:", err);
    throw err;
  }
}

export interface ChatParams {
  message: string;
  mood?: string;
  location?: string;
  weather_type?: string;
  time_of_day?: string;
  conversation_history?: { role: string; text: string }[];
}

export async function chat(params: ChatParams): Promise<string> {
  try {
    const res = await fetch(`${getApiUrl()}/chat`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        message: params.message,
        mood: params.mood || null,
        location: params.location || null,
        weather_type: params.weather_type || null,
        time_of_day: params.time_of_day || null,
        conversation_history: params.conversation_history || null,
      }),
    });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const data = await res.json();
    return data.response || "No response.";
  } catch (err) {
    console.warn("API chat failed:", err);
    throw err;
  }
}

export interface LoginResponse {
  success: boolean;
  token?: string;
  user?: { email: string };
  message?: string;
}

export interface SignUpResponse {
  success: boolean;
  message?: string;
}

function parseError(data: unknown): string {
  if (typeof data === "string") return data;
  if (data && typeof data === "object") {
    const d = data as { detail?: string | { msg?: string }[] };
    if (Array.isArray(d.detail) && d.detail[0]?.msg) return d.detail[0].msg;
    if (typeof d.detail === "string") return d.detail;
  }
  return "Request failed";
}

export async function login(email: string, password: string): Promise<LoginResponse> {
  const res = await fetch(`${getApiUrl()}/auth/login`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email, password }),
  });
  const data = await res.json();
  if (!res.ok) throw new Error(parseError(data));
  return data;
}

export async function signUp(email: string, password: string, name?: string): Promise<SignUpResponse> {
  const res = await fetch(`${getApiUrl()}/auth/signup`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email, password, name: name || null }),
  });
  const data = await res.json();
  if (!res.ok) throw new Error(parseError(data));
  return data;
}

export async function healthCheck(): Promise<boolean> {
  try {
    const res = await fetch(`${getApiUrl()}/health`);
    return res.ok;
  } catch {
    return false;
  }
}

export interface SpotifyArtist {
  id: string;
  name: string;
  image_url?: string;
  followers?: number;
}

export async function getArtistInfo(artistName: string): Promise<SpotifyArtist | null> {
  try {
    const res = await fetch(
      `${getApiUrl()}/spotify/artist?q=${encodeURIComponent(artistName)}`
    );
    if (!res.ok) return null;
    const data = await res.json();
    return data.artist ?? null;
  } catch {
    return null;
  }
}

export interface SpotifyTrack {
  id: string;
  name: string;
  artist: string;
  album: string;
  preview_url?: string;
  image_url?: string;
  duration_ms?: number;
}

export async function enrichTrackWithSpotify(title: string, artist: string): Promise<{ preview_url?: string; image_url?: string } | null> {
  try {
    const res = await fetch(
      `${getApiUrl()}/spotify/enrich?title=${encodeURIComponent(title)}&artist=${encodeURIComponent(artist)}`
    );
    if (!res.ok) return null;
    const data = await res.json();
    return data.track ?? null;
  } catch {
    return null;
  }
}

export async function searchSpotifyTracks(query: string, limit = 24): Promise<Song[]> {
  try {
    const res = await fetch(
      `${getApiUrl()}/spotify/search?q=${encodeURIComponent(query)}&limit=${limit}`
    );
    if (!res.ok) throw new Error("Failed to fetch");
    const data = await res.json();
    const tracks = (data.tracks || []) as SpotifyTrack[];
    const mapped = tracks.map((t, i) => ({
      id: `spotify-${i}-${t.id}`,
      title: t.name,
      artist: t.artist,
      album: t.album,
      duration: t.duration_ms ? `${Math.floor(t.duration_ms / 60000)}:${String(Math.floor((t.duration_ms % 60000) / 1000)).padStart(2, "0")}` : "0:00",
      previewUrl: t.preview_url,
      imageUrl: t.image_url,
    }));
    return sortSongsWithPreviewsFirst(mapped);
  } catch (err) {
    console.warn("searchSpotifyTracks failed:", err);
    throw err;
  }
}

export async function getArtistTracks(artistName: string, limit = 20): Promise<Song[]> {
  try {
    const res = await fetch(
      `${getApiUrl()}/spotify/artist/${encodeURIComponent(artistName)}/tracks?limit=${limit}`
    );
    if (!res.ok) throw new Error("Failed to fetch");
    const data = await res.json();
    const tracks = (data.tracks || []) as SpotifyTrack[];
    const mapped = tracks.map((t, i) => ({
      id: `artist-${i}-${t.id}`,
      title: t.name,
      artist: t.artist,
      album: t.album,
      duration: t.duration_ms ? `${Math.floor(t.duration_ms / 60000)}:${String(Math.floor((t.duration_ms % 60000) / 1000)).padStart(2, "0")}` : "0:00",
      previewUrl: t.preview_url,
      imageUrl: t.image_url,
    }));
    return sortSongsWithPreviewsFirst(mapped);
  } catch (err) {
    console.warn("getArtistTracks failed:", err);
    throw err;
  }
}
