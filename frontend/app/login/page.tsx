"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { createClient } from "@/lib/supabase/client";

import { API_URL } from "@/lib/api-url";

export default function LoginPage() {
  const [showPassword, setShowPassword] = useState(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [resetSent, setResetSent] = useState(false);
  const router = useRouter();
  const searchParams = useSearchParams();
  const redirect = searchParams.get("redirect");

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setLoading(true);

    try {
      const supabase = createClient();
      const { error: authError } = await supabase.auth.signInWithPassword({
        email,
        password,
      });

      if (authError) {
        setError(authError.message);
        setLoading(false);
        return;
      }

      // Check if user is admin to determine redirect target
      try {
        const { data: { session } } = await supabase.auth.getSession();
        if (session?.access_token) {
          const res = await fetch(`${API_URL}/v1/auth/me`, {
            headers: { Authorization: `Bearer ${session.access_token}` },
          });
          if (res.ok) {
            const data = await res.json();
            if (data.is_relynt_admin) {
              router.push(redirect || "/admin");
              return;
            }
          }
        }
      } catch {
        // Non-critical: fall through to default redirect
      }

      router.push(redirect || "/app");
    } catch {
      setError("An unexpected error occurred. Please try again.");
      setLoading(false);
    }
  }

  async function handleForgotPassword() {
    if (!email) {
      setError("Please enter your email first.");
      return;
    }
    setError(null);
    const supabase = createClient();
    const { error: resetError } = await supabase.auth.resetPasswordForEmail(email, {
      redirectTo: `${window.location.origin}/login`,
    });
    if (resetError) {
      setError(resetError.message);
    } else {
      setResetSent(true);
    }
  }

  return (
    <main className="min-h-screen w-full bg-neutral-950 px-4 py-10 font-sans relative">
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_80%_50%_at_50%_-20%,var(--color-neutral-800),transparent)]" aria-hidden />
      <div className="mx-auto max-w-5xl relative z-10">
        <div className="relative overflow-hidden rounded-3xl border border-white/[0.06] bg-white/[0.03] shadow-2xl shadow-black/20 backdrop-blur-sm">
          <div className="pointer-events-none absolute right-[-10%] top-[10%] h-[50%] w-[40%] rounded-full bg-orange-400/[0.04] blur-[100px]" />

          <div className="grid grid-cols-1 lg:grid-cols-2">
            <div className="relative z-10 p-8 sm:p-12 text-sm">
              <h1 className="text-3xl font-semibold tracking-tight text-white">
                Welcome back
              </h1>
              <p className="mt-2 text-sm text-neutral-400">
                Log in to continue.
              </p>

              {error && (
                <div className="mt-4 rounded-lg border border-red-500/30 bg-red-500/10 px-4 py-3 text-sm text-red-300">
                  {error}
                </div>
              )}

              {resetSent && (
                <div className="mt-4 rounded-lg border border-orange-500/30 bg-orange-500/10 px-4 py-3 text-sm text-orange-300">
                  Password reset email sent. Check your inbox.
                </div>
              )}

              <button
                type="button"
                disabled
                className="mt-8 flex w-full items-center justify-center gap-3 rounded-xl border border-white/[0.1] bg-white/[0.06] px-4 py-3 text-sm font-medium text-neutral-500 shadow-sm backdrop-blur cursor-not-allowed opacity-50"
              >
                <span className="inline-flex h-5 w-5 items-center justify-center">
                  <svg viewBox="0 0 48 48" className="h-5 w-5">
                    <path fill="#FFC107" d="M43.611 20.083H42V20H24v8h11.303C33.614 32.659 29.19 36 24 36c-6.627 0-12-5.373-12-12s5.373-12 12-12c3.059 0 5.842 1.154 7.961 3.039l5.657-5.657C34.046 6.053 29.268 4 24 4 12.954 4 4 12.954 4 24s8.954 20 20 20 20-8.954 20-20c0-1.341-.138-2.651-.389-3.917z" />
                    <path fill="#FF3D00" d="M6.306 14.691l6.571 4.819C14.637 16.108 19.01 12 24 12c3.059 0 5.842 1.154 7.961 3.039l5.657-5.657C34.046 6.053 29.268 4 24 4 16.318 4 9.656 8.328 6.306 14.691z" />
                    <path fill="#4CAF50" d="M24 44c5.101 0 9.777-1.957 13.313-5.135l-6.146-5.201C29.19 36 26.702 37 24 37c-5.169 0-9.584-3.321-11.285-7.946l-6.52 5.02C9.508 39.556 16.227 44 24 44z" />
                    <path fill="#1976D2" d="M43.611 20.083H42V20H24v8h11.303a11.98 11.98 0 0 1-4.136 5.664l.003-.002 6.146 5.201C36.9 39.2 44 34 44 24c0-1.341-.138-2.651-.389-3.917z" />
                  </svg>
                </span>
                Continue with Google (coming soon)
              </button>

              <div className="my-8 flex items-center gap-3">
                <div className="h-px flex-1 bg-white/[0.08]" />
                <span className="text-xs text-neutral-500">or</span>
                <div className="h-px flex-1 bg-white/[0.08]" />
              </div>

              <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                  <label className="text-sm font-medium text-neutral-400">
                    Email
                  </label>
                  <input
                    type="email"
                    placeholder="name@email.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    required
                    className="mt-2 w-full rounded-xl border border-white/[0.12] bg-white/[0.06] px-4 py-3 text-sm text-white placeholder:text-neutral-500 outline-none focus:border-white/[0.2] focus:ring-2 focus:ring-orange-500/40 focus:ring-offset-2 focus:ring-offset-neutral-950"
                  />
                </div>

                <div>
                  <label className="text-sm font-medium text-neutral-400">
                    Password
                  </label>
                  <div className="relative mt-2">
                    <input
                      type={showPassword ? "text" : "password"}
                      placeholder="••••••••"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      required
                      className="w-full rounded-xl border border-white/[0.12] bg-white/[0.06] px-4 py-3 pr-10 text-sm text-white placeholder:text-neutral-500 outline-none focus:border-white/[0.2] focus:ring-2 focus:ring-orange-500/40 focus:ring-offset-2 focus:ring-offset-neutral-950"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-neutral-500 hover:text-white focus:outline-none focus-visible:ring-2 focus-visible:ring-orange-500/40 focus-visible:ring-offset-2 focus-visible:ring-offset-neutral-950 rounded"
                      aria-label={showPassword ? "Hide password" : "Show password"}
                    >
                      {showPassword ? (
                        <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="h-5 w-5">
                          <path strokeLinecap="round" strokeLinejoin="round" d="M3.98 8.223A10.477 10.477 0 001.934 12C3.226 16.338 7.244 19.5 12 19.5c.993 0 1.953-.138 2.863-.395M6.228 6.228A10.45 10.45 0 0112 4.5c4.756 0 8.773 3.162 10.065 7.498a10.523 10.523 0 01-4.293 5.774M6.228 6.228L3 3m3.228 3.228L3 3m3.228 3.228l3.65 3.65m7.894 7.894L21 21m-3.228-3.228l-3.65-3.65m0 0a3 3 0 11-4.243-4.243m4.242 4.242L9.88 9.88" />
                        </svg>
                      ) : (
                        <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="h-5 w-5">
                          <path strokeLinecap="round" strokeLinejoin="round" d="M2.036 12.322a1.012 1.012 0 010-.639C3.423 7.51 7.36 4.5 12 4.5c4.638 0 8.573 3.007 9.963 7.178.07.207.07.431 0 .639C20.577 16.49 16.64 19.5 12 19.5c-4.638 0-8.573-3.007-9.963-7.178z" />
                          <path strokeLinecap="round" strokeLinejoin="round" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                        </svg>
                      )}
                    </button>
                  </div>
                  <button
                    type="button"
                    onClick={handleForgotPassword}
                    className="text-neutral-500 hover:text-white text-xs font-normal underline mt-1.5 inline-block transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-orange-500/40 focus-visible:ring-offset-2 focus-visible:ring-offset-neutral-950 rounded"
                  >
                    Forgot password?
                  </button>
                </div>

                <button
                  type="submit"
                  disabled={loading}
                  className="mt-2 w-full rounded-full bg-white px-4 py-3 text-sm font-medium text-neutral-950 hover:bg-neutral-200 disabled:opacity-50 disabled:cursor-not-allowed focus:outline-none focus-visible:ring-2 focus-visible:ring-white/50 focus-visible:ring-offset-2 focus-visible:ring-offset-neutral-950 transition-colors"
                >
                  {loading ? "Signing in..." : "Log in"}
                </button>
              </form>

              <p className="mt-6 text-center text-sm text-neutral-400">
                Don&apos;t have an account?{" "}
                <Link href="/signup" className="font-medium text-white hover:text-orange-400 transition-colors">
                  Sign up
                </Link>
              </p>
            </div>

            <div className="relative hidden lg:block">
              <div className="absolute inset-0 bg-neutral-950/60" />
              <Image
                src="/images/mountain1.jpg"
                alt="Auth hero"
                fill
                className="object-cover"
                priority
              />
            </div>
          </div>

          <div className="relative block h-56 lg:hidden">
            <Image
              src="/images/mountain1.jpg"
              alt="Auth hero"
              fill
              className="object-cover"
              priority
            />
            <div className="absolute inset-0 bg-neutral-950/50" />
          </div>
        </div>
      </div>

      <footer className="relative z-10 flex flex-col items-center justify-center mt-10 gap-2">
        <Image
          src="/images/logo-full-white.svg"
          alt="Relynt Logo"
          width={120}
          height={40}
          className="opacity-80"
        />
        <p className="text-xs text-neutral-500">
          &copy; {new Date().getFullYear()} Relynt. All rights reserved.
        </p>
      </footer>
    </main>
  );
}
