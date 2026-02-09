"use client";

import { motion } from "framer-motion";
import Link from "next/link";
import { usePathname } from "next/navigation";
import Logo from "./Logo";
import { useAuth } from "@/contexts/AuthContext";

const navLinks = [
  { href: "/", label: "Home" },
  { href: "/search", label: "Search" },
  { href: "/weather-mood", label: "Weather & Mood" },
  { href: "/chat", label: "SkyVibe" },
];

function getDisplayName(email: string, name?: string): string {
  return name?.trim() || email.split("@")[0] || "User";
}

export default function Navbar() {
  const pathname = usePathname();
  const { user, logout } = useAuth();
  const displayName = user ? getDisplayName(user.email, user.name) : null;

  return (
    <motion.header
      initial={false}
      animate={{ y: 0, opacity: 1 }}
      className="fixed top-0 left-0 right-0 z-50 glass border-b border-sky-day/10"
    >
      <nav className="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between">
        <Logo />
        <div className="flex items-center gap-8">
          {navLinks.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className={`text-sm font-medium transition-colors ${
                pathname === link.href ? "text-weather-sunny" : "text-weather-cloud/80 hover:text-sky-day"
              }`}
            >
              {link.label}
            </Link>
          ))}
          <div className="flex items-center gap-3">
            {user ? (
              <>
                <span className="text-sm text-weather-cloud/90 px-3 py-1.5 rounded-lg bg-sky-day/10 border border-sky-day/20">
                  {displayName}
                </span>
                <motion.button
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  onClick={logout}
                  className="px-4 py-2 text-sm font-medium text-weather-cloud/90 hover:text-white hover:bg-sky-day/10 rounded-lg transition-colors"
                >
                  Log out
                </motion.button>
              </>
            ) : (
              <>
                <Link href="/auth/login" className="px-4 py-2 text-sm font-medium text-weather-cloud/90 hover:text-white transition-colors">
                  Log in
                </Link>
                <Link href="/auth/signup" className="px-4 py-2 text-sm font-medium bg-weather-sunny text-sky-midnight rounded-full hover:bg-weather-sunny/90 transition-colors">
                  Sign up
                </Link>
              </>
            )}
          </div>
        </div>
      </nav>
    </motion.header>
  );
}
