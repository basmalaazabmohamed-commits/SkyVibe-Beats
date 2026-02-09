"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { signUp } from "@/lib/api";

export default function SignUpPage() {
  const router = useRouter();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError("");
    if (!email.trim() || !password) {
      setError("Please enter email and password.");
      return;
    }
    if (password.length < 6) {
      setError("Password must be at least 6 characters.");
      return;
    }
    setIsLoading(true);
    try {
      const res = await signUp(email.trim(), password, name.trim() || undefined);
      if (res.success) {
        if (name.trim() && typeof window !== "undefined") {
          try {
            localStorage.setItem("skyvibe-signup-name", name.trim());
          } catch {
            /* ignore */
          }
        }
        router.push("/auth/login");
      } else {
        setError(res.message || "Sign up failed.");
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Sign up failed. Please try again.");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-[80vh] flex items-center justify-center px-6">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="w-full max-w-md glass rounded-3xl p-8 border border-sky-day/20"
      >
        <h1 className="text-3xl font-bold mb-2 text-center">Sign up</h1>
        <p className="text-weather-cloud/90 text-center mb-8">Create your SkyVibe Beats account</p>

        {error && (
          <div className="mb-4 px-4 py-2 rounded-lg bg-red-500/10 border border-red-500/30 text-red-300 text-sm">
            {error}
          </div>
        )}

        <form className="space-y-6" onSubmit={handleSubmit}>
          <div>
            <label className="block text-sm font-medium text-weather-cloud/90 mb-2">Name</label>
            <motion.input
              whileFocus={{ scale: 1.01 }}
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Your name"
              className="w-full px-4 py-3 rounded-xl glass border border-sky-day/20 focus:border-weather-sunny focus:outline-none transition-colors"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-weather-cloud/90 mb-2">Email</label>
            <motion.input
              whileFocus={{ scale: 1.01 }}
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="your@email.com"
              className="w-full px-4 py-3 rounded-xl glass border border-sky-day/20 focus:border-weather-sunny focus:outline-none transition-colors"
              required
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-weather-cloud/90 mb-2">Password</label>
            <motion.input
              whileFocus={{ scale: 1.01 }}
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="•••••••• (min 6 characters)"
              className="w-full px-4 py-3 rounded-xl glass border border-sky-day/20 focus:border-weather-sunny focus:outline-none transition-colors"
              required
            />
          </div>
          <motion.button
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            type="submit"
            disabled={isLoading}
            className="w-full py-3 bg-weather-sunny text-sky-midnight font-semibold rounded-xl disabled:opacity-60 disabled:cursor-not-allowed shadow-glow-sun"
          >
            {isLoading ? "Creating account..." : "Sign up"}
          </motion.button>
        </form>

        <p className="text-center text-weather-cloud/90 mt-6">
          Already have an account?{" "}
          <Link href="/auth/login" className="text-weather-sunny hover:underline">
            Log in
          </Link>
        </p>
      </motion.div>
    </div>
  );
}
