"use client";

import { createContext, useContext, useState, useCallback, ReactNode } from "react";
import { Song } from "../lib/mock-data";
import { enrichTrackWithSpotify, searchSpotifyTracks } from "../lib/api";
import MiniPlayer from "./MiniPlayer";

interface PlayerContextType {
  currentSong: Song | null;
  isPlaying: boolean;
  playSong: (song: Song) => void;
  togglePlayPause: () => void;
  closePlayer: () => void;
}

const PlayerContext = createContext<PlayerContextType | null>(null);

export function usePlayer() {
  const ctx = useContext(PlayerContext);
  if (!ctx) throw new Error("usePlayer must be used within PlayerProvider");
  return ctx;
}

export default function PlayerProvider({ children }: { children?: ReactNode }) {
  const [currentSong, setCurrentSong] = useState<Song | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [isFetchingPreview, setIsFetchingPreview] = useState(false);

  const playSong = useCallback((song: Song) => {
    if (song.previewUrl) {
      setCurrentSong(song);
      setIsPlaying(true);
      setIsFetchingPreview(false);
      return;
    }
    setCurrentSong({ ...song });
    setIsPlaying(false);
    setIsFetchingPreview(true);
    const done = (enriched: Song | null) => {
      setIsFetchingPreview(false);
      if (enriched) {
        setCurrentSong(enriched);
        setIsPlaying(true);
      }
    };
    enrichTrackWithSpotify(song.title, song.artist)
      .then((track) => {
        if (track?.preview_url) {
          done({
            ...song,
            title: (track as { name?: string }).name ?? song.title,
            artist: (track as { artist?: string }).artist ?? song.artist,
            previewUrl: track.preview_url,
            imageUrl: track.image_url ?? song.imageUrl,
          });
        } else {
          return searchSpotifyTracks(`${song.title} ${song.artist}`, 20);
        }
      })
      .then((tracks) => {
        if (Array.isArray(tracks)) {
          const withPreview = tracks.find((t) => t.previewUrl);
          done(withPreview ?? null);
        }
      })
      .catch(() => {
        searchSpotifyTracks(`${song.title} ${song.artist}`, 20)
          .then((tracks) => {
            const withPreview = tracks.find((t) => t.previewUrl);
            if (withPreview) {
              done(withPreview);
              return null;
            }
            return searchSpotifyTracks(song.artist, 20);
          })
          .then((tracks) => {
            if (tracks && Array.isArray(tracks)) {
              done(tracks.find((t) => t.previewUrl) ?? null);
            }
          })
          .catch(() => done(null));
      });
  }, []);

  const togglePlayPause = useCallback(() => {
    setIsPlaying((p) => !p);
  }, []);

  const closePlayer = useCallback(() => {
    setCurrentSong(null);
    setIsPlaying(false);
  }, []);

  return (
    <PlayerContext.Provider value={{ currentSong, isPlaying, playSong, togglePlayPause, closePlayer }}>
      {children}
      <MiniPlayer
        currentSong={currentSong}
        isPlaying={isPlaying}
        isFetchingPreview={isFetchingPreview}
        onPlayPause={togglePlayPause}
        onClose={() => {
          closePlayer();
          setIsFetchingPreview(false);
        }}
      />
    </PlayerContext.Provider>
  );
}
