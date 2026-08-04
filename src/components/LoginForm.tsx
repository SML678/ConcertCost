"use client";

import { FormEvent, useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { ThemeSelector } from "@/components/ThemeSelector";

export function LoginForm() {
  const [mode, setMode] = useState<"login" | "signup">("login");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    setError(null);
    setMessage(null);
    setLoading(true);

    const supabase = createClient();

    try {
      if (mode === "signup") {
        const { data, error: signUpError } = await supabase.auth.signUp({
          email,
          password,
        });
        if (signUpError) throw signUpError;

        if (data.session) {
          setMessage("Account created! Taking you to your dashboard…");
          window.location.href = "/dashboard";
        } else {
          setMessage(
            "Account created! Check your email for a confirmation link, then come back and log in."
          );
        }
      } else {
        const { error: signInError } = await supabase.auth.signInWithPassword({
          email,
          password,
        });
        if (signInError) throw signInError;
        window.location.href = "/dashboard";
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="relative min-h-screen overflow-hidden">
      <div className="pointer-events-none absolute inset-0 bg-gradient-to-br from-primary/30 via-base-200 to-secondary/20" />
      <div className="pointer-events-none absolute -left-24 top-10 h-72 w-72 rounded-full bg-primary/25 blur-3xl" />
      <div className="pointer-events-none absolute -right-16 bottom-0 h-80 w-80 rounded-full bg-secondary/30 blur-3xl" />

      <div className="relative mx-auto flex min-h-screen max-w-lg flex-col justify-center px-4 py-10">
        <div className="mb-4 self-end">
          <ThemeSelector />
        </div>

        <div className="card border border-base-300/60 bg-base-100/95 shadow-2xl backdrop-blur">
          <div className="card-body gap-5">
            <div className="space-y-2 text-center">
              <p className="text-sm font-semibold uppercase tracking-[0.2em] text-primary">
                Concert Cost Tracker
              </p>
              <h1 className="text-3xl font-bold leading-tight sm:text-4xl">
                Know what a show really costs
              </h1>
              <p className="text-base-content/70">
                Log tickets, travel, food, and merch — then see fun per dollar.
              </p>
            </div>

            <div className="join w-full">
              <button
                type="button"
                className={`btn join-item flex-1 ${mode === "login" ? "btn-primary" : "btn-ghost"}`}
                onClick={() => {
                  setMode("login");
                  setError(null);
                  setMessage(null);
                }}
              >
                Log in
              </button>
              <button
                type="button"
                className={`btn join-item flex-1 ${mode === "signup" ? "btn-primary" : "btn-ghost"}`}
                onClick={() => {
                  setMode("signup");
                  setError(null);
                  setMessage(null);
                }}
              >
                Sign up
              </button>
            </div>

            <form onSubmit={onSubmit} className="space-y-4">
              <div className="grid grid-cols-[6.5rem_1fr] items-center gap-3">
                <label htmlFor="email" className="text-sm font-medium">
                  Email
                </label>
                <input
                  id="email"
                  type="email"
                  required
                  autoComplete="email"
                  className="input input-bordered w-full"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@school.edu"
                />
              </div>
              <div className="grid grid-cols-[6.5rem_1fr] items-center gap-3">
                <label htmlFor="password" className="text-sm font-medium">
                  Password
                </label>
                <input
                  id="password"
                  type="password"
                  required
                  minLength={6}
                  autoComplete={
                    mode === "signup" ? "new-password" : "current-password"
                  }
                  className="input input-bordered w-full"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="At least 6 characters"
                />
              </div>

              {error && (
                <div className="alert alert-error text-sm">
                  <span>{error}</span>
                </div>
              )}
              {message && (
                <div className="alert alert-success text-sm">
                  <span>{message}</span>
                </div>
              )}

              <button
                type="submit"
                className="btn btn-primary w-full"
                disabled={loading}
              >
                {loading
                  ? "Working…"
                  : mode === "login"
                    ? "Log in"
                    : "Create account"}
              </button>
            </form>

            <p className="text-center text-xs text-base-content/60">
              Your concerts stay private to your account.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
