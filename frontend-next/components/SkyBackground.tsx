"use client";

import { IconCloud, IconStar, IconMoon } from "./WeatherIcons";

export default function SkyBackground() {
  return (
    <div className="fixed inset-0 pointer-events-none overflow-hidden z-0" aria-hidden>
      {/* Gradient sky base */}
      <div className="absolute inset-0 bg-gradient-to-b from-sky-midnight via-sky-night to-sky-midnight" />
      {/* Soft blue glow (day/sky hint) */}
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[120%] h-[60%] bg-[radial-gradient(ellipse_80%_80%_at_50%_0%,rgba(14,165,233,0.12),transparent)]" />
      {/* Floating clouds */}
      <div className="absolute top-[15%] left-[10%] w-24 h-12 text-weather-cloud/20 animate-float">
        <IconCloud />
      </div>
      <div className="absolute top-[25%] right-[15%] w-20 h-10 text-weather-cloud/15 animate-float" style={{ animationDelay: "2s" }}>
        <IconCloud />
      </div>
      <div className="absolute bottom-[30%] left-[20%] w-16 h-8 text-weather-cloud/10 animate-float" style={{ animationDelay: "4s" }}>
        <IconCloud />
      </div>
      {/* Stars (night) */}
      <div className="absolute top-[10%] right-[20%] w-3 h-3 text-amber-200/40 animate-twinkle">
        <IconStar />
      </div>
      <div className="absolute top-[20%] left-[25%] w-2 h-2 text-amber-100/30 animate-twinkle" style={{ animationDelay: "0.5s" }}>
        <IconStar />
      </div>
      <div className="absolute top-[15%] right-[40%] w-2 h-2 text-white/25 animate-twinkle" style={{ animationDelay: "1s" }}>
        <IconStar />
      </div>
      <div className="absolute bottom-[40%] left-[15%] w-2 h-2 text-amber-100/20 animate-twinkle" style={{ animationDelay: "1.5s" }}>
        <IconStar />
      </div>
      <div className="absolute bottom-[25%] right-[25%] w-3 h-3 text-white/30 animate-twinkle" style={{ animationDelay: "0.3s" }}>
        <IconStar />
      </div>
      {/* Subtle moon */}
      <div className="absolute top-[8%] right-[8%] w-12 h-12 text-weather-night/30">
        <IconMoon />
      </div>
    </div>
  );
}
