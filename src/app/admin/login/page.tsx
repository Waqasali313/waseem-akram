"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import { useAdmin } from "@/components/Providers";

export default function AdminLoginPage() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const {
    authMode,
    isAuthenticated,
    loading,
    login,
    loginWithEmail,
    hasCustomPasscode,
  } = useAdmin();
  const router = useRouter();

  useEffect(() => {
    if (!loading && isAuthenticated) {
      router.push("/admin");
    }
  }, [loading, isAuthenticated, router]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");

    if (authMode === "supabase") {
      setSubmitting(true);
      try {
        const res = await loginWithEmail(email, password);
        if (res.ok) {
          router.push("/admin");
        } else {
          setError(res.error || "Unable to sign in.");
        }
      } finally {
        setSubmitting(false);
      }
      return;
    }

    if (login(password)) {
      router.push("/admin");
    } else {
      setError("Invalid passcode.");
    }
  };

  return (
    <div className="min-h-screen bg-background flex items-center justify-center px-4 relative overflow-hidden">
      <div className="absolute top-1/4 start-1/4 w-[350px] h-[350px] rounded-full bg-primary/10 blur-[100px] animate-pulse" />
      <div className="absolute bottom-1/4 end-1/4 w-[300px] h-[300px] rounded-full bg-secondary/10 blur-[100px] animate-pulse" />

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="glass-card p-8 rounded-2xl max-w-md w-full border border-outline-variant/30 relative z-10 shadow-2xl"
      >
        <div className="text-center mb-8">
          <span className="material-symbols-outlined text-5xl text-primary mb-3 inline-block">
            admin_panel_settings
          </span>
          <h1 className="font-[var(--font-display)] text-2xl font-bold text-on-surface">
            Admin Control Panel
          </h1>
          <p className="text-on-surface-variant text-sm mt-1">
            Manage CV, materials, research projects &amp; LMS courses
          </p>
        </div>

        {authMode === "supabase" ? (
          <div className="mb-5 p-3 rounded-lg bg-primary/10 border border-primary/25 text-[11px] text-on-surface-variant leading-relaxed flex items-start gap-2">
            <span className="material-symbols-outlined text-primary text-base shrink-0 mt-0.5">
              verified_user
            </span>
            <div>
              <strong className="text-primary block mb-0.5">
                Secured by Supabase Auth
              </strong>
              Sign in with your authorized admin email and password. Edits sync live to
              Supabase Postgres &amp; Storage for all visitors.
            </div>
          </div>
        ) : (
          <div className="mb-5 p-3 rounded-lg bg-secondary/10 border border-secondary/25 text-[11px] text-on-surface-variant leading-relaxed">
            <strong className="text-secondary block mb-0.5">
              Local Preview Lock (Static Mode)
            </strong>
            {hasCustomPasscode
              ? "Enter the local passcode you configured in Backup & Security."
              : "Supabase environment variables are not configured. This preview uses a browser-local passcode (default: admin123)."}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          {authMode === "supabase" && (
            <div>
              <label className="block text-xs font-semibold text-on-surface-variant uppercase tracking-wider mb-2">
                Admin Email
              </label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@university.edu"
                autoComplete="email"
                className="w-full px-4 py-3 bg-surface-highest/50 border border-outline-variant/30 rounded-lg text-on-surface placeholder:text-outline focus:outline-none focus:border-primary transition-colors text-sm"
                required
              />
            </div>
          )}

          <div>
            <label className="block text-xs font-semibold text-on-surface-variant uppercase tracking-wider mb-2">
              {authMode === "supabase" ? "Password" : "Admin Password"}
            </label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Enter password"
              autoComplete="current-password"
              className="w-full px-4 py-3 bg-surface-highest/50 border border-outline-variant/30 rounded-lg text-on-surface placeholder:text-outline focus:outline-none focus:border-primary transition-colors text-sm"
              required
            />
          </div>

          {error && (
            <div className="p-3 bg-red-500/10 border border-red-500/30 text-red-400 text-xs rounded-lg leading-relaxed">
              {error}
            </div>
          )}

          <button
            type="submit"
            disabled={submitting || loading}
            className="w-full py-3.5 bg-primary text-on-primary font-bold rounded-lg hover:bg-primary-container disabled:opacity-60 transition-all shadow-lg text-sm"
          >
            {submitting ? "Signing in..." : "Access Control Panel"}
          </button>
        </form>

        <div className="mt-6 text-center">
          <Link
            href="/"
            className="text-xs text-on-surface-variant hover:text-primary transition-colors inline-flex items-center gap-1.5"
          >
            <span className="material-symbols-outlined text-sm">arrow_back</span>
            Return to Portfolio Landing Page
          </Link>
        </div>
      </motion.div>
    </div>
  );
}
