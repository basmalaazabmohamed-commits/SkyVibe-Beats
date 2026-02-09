import type { Metadata } from "next";
import "./globals.css";
import Navbar from "@/components/Navbar";
import PlayerProvider from "@/components/PlayerProvider";
import SkyBackground from "@/components/SkyBackground";
import { AuthProvider } from "@/contexts/AuthContext";

export const metadata: Metadata = {
  title: "SkyVibe Beats",
  description: "Discover music using weather, mood, AI & Spotify integration. Personalized recommendations, playlists, and more.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className="dark">
      <body className="bg-sky-midnight text-white min-h-screen relative">
        <SkyBackground />
        <AuthProvider>
          <PlayerProvider>
            <Navbar />
            <main className="relative z-10 pt-20 pb-24">{children}</main>
          </PlayerProvider>
        </AuthProvider>
      </body>
    </html>
  );
}
