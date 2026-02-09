"use client";

import { useState, useEffect, Suspense } from "react";
import { motion } from "framer-motion";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { login } from "@/lib/api";
import { useAuth } from "@/contexts/AuthContext";

function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { login: authLogin } = useAuth();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  const [nameFromSignup, setNameFromSignup] = useState<string | null>(null);
  useEffect(() => {
    const fromUrl = searchParams.get("name");
    const fromStorage = typeof window !== "undefined" ? localStorage.getItem("skyvibe-signup-name") : null;
    setNameFromSignup(fromUrl || fromStorage || null);
  }, [searchParams]);

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError("");
    if (!email.trim() || !password) {
      setError("Please enter email and password.");
      return;
    }
    setIsLoading(true);
    try {
      const res = await login(email.trim(), password);
      if (res.success) {
        authLogin(res.user?.email ?? email.trim(), res.token ?? "", nameFromSignup?.trim() || undefined);
        if (typeof window !== "undefined") {
          try {
            localStorage.removeItem("skyvibe-signup-name");
          } catch {
            /* ignore */
          }
        }
        router.push("/");
      } else {
        setError(res.message || "Login failed.");
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Login failed. Please try again.");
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
        <h1 className="text-3xl font-bold mb-2 text-center">Log in</h1>
        <p className="text-weather-cloud/90 text-center mb-8">Welcome back to SkyVibe Beats</p>

        {error && (
          <div className="mb-4 px-4 py-2 rounded-lg bg-red-500/10 border border-red-500/30 text-red-300 text-sm">
            {error}
          </div>
        )}

        <form className="space-y-6" onSubmit={handleSubmit}>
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
              placeholder="••••••••"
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
            {isLoading ? "Logging in..." : "Log in"}
          </motion.button>
        </form>

        <p className="text-center text-weather-cloud/90 mt-6">
          Don&apos;t have an account?{" "}
          <Link href="/auth/signup" className="text-weather-sunny hover:underline">
            Sign up
          </Link>
        </p>
      </motion.div>
    </div>
  );
}

export default function LoginPage() {
  return (
    <Suspense fallback={
      <div className="min-h-[80vh] flex items-center justify-center">
        <div className="w-10 h-10 border-2 border-weather-sunny/30 border-t-weather-sunny rounded-full animate-spin" />
      </div>
    }>
      <LoginForm />
    </Suspense>
  );
}
