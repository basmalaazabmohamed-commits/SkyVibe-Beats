import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        spotify: "#1DB954",
        "spotify-dark": "#169c46",
        sky: {
          dawn: "#fef3c7",
          day: "#0ea5e9",
          dusk: "#fb923c",
          night: "#1e293b",
          midnight: "#0f172a",
        },
        weather: {
          sunny: "#f59e0b",
          rain: "#38bdf8",
          cloud: "#cbd5e1",
          night: "#818cf8",
          storm: "#64748b",
        },
        ai: "#a78bfa",
      },
      backgroundImage: {
        "gradient-sky": "linear-gradient(180deg, #0f172a 0%, #1e293b 30%, #334155 60%, #1e293b 100%)",
        "gradient-sunny": "linear-gradient(135deg, #fef3c7 0%, #f59e0b 50%, #fbbf24 100%)",
        "gradient-rain": "linear-gradient(135deg, #0c4a6e 0%, #0284c7 40%, #38bdf8 100%)",
        "gradient-night": "linear-gradient(135deg, #0f172a 0%, #312e81 50%, #1e1b4b 100%)",
        "gradient-cloudy": "linear-gradient(135deg, #475569 0%, #94a3b8 50%, #cbd5e1 100%)",
        "gradient-ai": "linear-gradient(135deg, #4c1d95 0%, #a78bfa 50%, #c4b5fd 100%)",
      },
      boxShadow: {
        glow: "0 0 20px rgba(29, 185, 84, 0.3)",
        "glow-sun": "0 0 40px rgba(251, 191, 36, 0.3)",
        "glow-moon": "0 0 30px rgba(129, 140, 248, 0.4)",
        "glow-ai": "0 0 20px rgba(167, 139, 250, 0.3)",
        glass: "0 8px 32px 0 rgba(15, 23, 42, 0.5)",
      },
      backdropBlur: {
        xs: "2px",
      },
      animation: {
        "rain": "rain 0.5s linear infinite",
        "float": "float 6s ease-in-out infinite",
        "twinkle": "twinkle 2s ease-in-out infinite",
        "pulse-slow": "pulse 4s cubic-bezier(0.4, 0, 0.6, 1) infinite",
      },
      keyframes: {
        rain: {
          "0%": { transform: "translateY(-100%)" },
          "100%": { transform: "translateY(100vh)" },
        },
        float: {
          "0%, 100%": { transform: "translateY(0)" },
          "50%": { transform: "translateY(-10px)" },
        },
        twinkle: {
          "0%, 100%": { opacity: "1" },
          "50%": { opacity: "0.4" },
        },
      },
    },
  },
  plugins: [],
};

export default config;
