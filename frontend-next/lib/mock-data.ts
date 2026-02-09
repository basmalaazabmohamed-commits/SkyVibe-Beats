/** Put songs with 30-sec preview first (Spotify free API only provides previews for some tracks). */
export function sortSongsWithPreviewsFirst<T extends { previewUrl?: string | null }>(songs: T[]): T[] {
  return [...songs].sort((a, b) => (b.previewUrl ? 1 : 0) - (a.previewUrl ? 1 : 0));
}

export interface Song {
  id: string;
  title: string;
  artist: string;
  album: string;
  duration: string;
  previewUrl?: string;
  imageUrl?: string;
  genre?: string;
}

export interface Artist {
  id: string;
  name: string;
  imageUrl?: string;
  followers?: number;
}

export interface Playlist {
  id: string;
  name: string;
  description: string;
  imageUrl?: string;
  tracks: Song[];
}

export const MOCK_SONGS: Song[] = [
  { id: "1", title: "Blinding Lights", artist: "The Weeknd", album: "After Hours", duration: "3:20", genre: "Pop" },
  { id: "2", title: "Shape of You", artist: "Ed Sheeran", album: "Divide", duration: "3:53", genre: "Pop" },
  { id: "3", title: "Levitating", artist: "Dua Lipa", album: "Future Nostalgia", duration: "3:23", genre: "Pop" },
  { id: "4", title: "Rain On Me", artist: "Lady Gaga", album: "Chromatica", duration: "3:02", genre: "Pop" },
  { id: "5", title: "Midnight City", artist: "M83", album: "Hurry Up", duration: "4:03", genre: "Indie" },
  { id: "6", title: "Lofi Rain", artist: "Chillhop", album: "Lo-fi Beats", duration: "2:45", genre: "Lo-fi" },
  { id: "7", title: "Fly Me To The Moon", artist: "Frank Sinatra", album: "Classics", duration: "2:27", genre: "Jazz" },
  { id: "8", title: "Sunset Boulevard", artist: "Kygo", album: "Golden Hour", duration: "3:41", genre: "Chill" },
];

export const MOCK_ARTISTS: Artist[] = [
  { id: "a1", name: "The Weeknd", followers: 85000000 },
  { id: "a2", name: "Dua Lipa", followers: 52000000 },
  { id: "a3", name: "Ed Sheeran", followers: 98000000 },
  { id: "a4", name: "M83", followers: 3200000 },
  { id: "a5", name: "Kygo", followers: 18000000 },
];

export const MOCK_PLAYLISTS: Playlist[] = [
  { id: "p1", name: "Sunny Vibes", description: "Perfect for bright days", tracks: MOCK_SONGS.slice(0, 4) },
  { id: "p2", name: "Rainy Lo-fi", description: "Chill beats for rainy days", tracks: MOCK_SONGS.slice(4, 7) },
  { id: "p3", name: "Night Drive", description: "Late night energy", tracks: MOCK_SONGS.slice(0, 3) },
];

export const MOCK_AI_RESPONSES = [
  "Nice! Happy vibes coming up 🎉 Upbeat pop tracks—check Search for more picks!",
  "Chill mode activated 🧘 Lo-fi and soft acoustic. Head to Search to explore.",
  "Night vibes 🌙 Low-energy indie and jazz. Weather & Mood → Night has curated playlists.",
  "Energy boost incoming 🏃 High-tempo pop and EDM. Search 'workout' for more!",
  "Rainy day vibes 🌧️ Lo-fi and ambient. Weather & Mood → Rainy for the perfect soundtrack.",
  "Sunny vibes ☀️ Tropical house and upbeat pop. Search has plenty of options!",
];
