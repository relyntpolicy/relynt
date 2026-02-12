"use client";

import Image from "next/image";
import Link from "next/link";
import { Suspense, useState, useEffect } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { createClient } from "@/lib/supabase/client";

import { API_URL } from "@/lib/api-url";

function AdminSignupForm() {
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const router = useRouter();
  const searchParams = useSearchParams();

  useEffect(() => {
    const emailParam = searchParams.get("email");
    if (emailParam) setEmail(decodeURIComponent(emailParam));
  }, [searchParams]);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);

    if (password !== confirmPassword) {
      setError("Passwords do not match.");
      return;
    }

    if (password.length < 8) {
      setError("Password must be at least 8 characters.");
      return;
    }

    setLoading(true);

    try {
      const res = await fetch(`${API_URL}/v1/auth/admin-signup`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });

      const data = await res.json();

      if (!res.ok) {
        const message =
          data.error?.message || data.error || "Admin signup failed. Your email may not be whitelisted.";
        setError(message);
        setLoading(false);
        return;
      }

      const supabase = createClient();
      const { error: loginError } = await supabase.auth.signInWithPassword({
        email,
        password,
      });

      if (loginError) {
        router.push("/login?message=Account created. Please log in.");
        return;
      }

      // Full-page redirect so the new session cookie is sent and middleware sees you as admin
      window.location.href = "/admin";
    } catch {
      setError("An unexpected error occurred. Please try again.");
      setLoading(false);
    }
  }

  return (
    <main className="min-h-screen w-full bg-neutral-950 px-4 py-10 font-sans relative">
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_80%_50%_at_50%_-20%,var(--color-neutral-800),transparent)]" aria-hidden />
      <div className="mx-auto max-w-md relative z-10">
        <div className="relative overflow-hidden rounded-3xl border border-white/[0.06] bg-white/[0.03] shadow-2xl shadow-black/20 backdrop-blur-sm p-8 sm:p-10">
          <div className="pointer-events-none absolute right-[-10%] top-[10%] h-[50%] w-[40%] rounded-full bg-orange-400/[0.04] blur-[100px]" />

          <div className="relative z-10">
            <div className="flex items-center gap-3 mb-4">
              <span className="h-px w-8 bg-orange-400/60" aria-hidden />
              <span className="text-[11px] font-semibold uppercase tracking-[0.15em] text-neutral-500">
                Admin signup
              </span>
            </div>
            <h1 className="text-2xl font-semibold tracking-tight text-white">
              Create admin account
            </h1>
            <p className="mt-2 text-sm text-neutral-400">
              For Relynt team members. Use the email you were invited with.
            </p>

            {error && (
              <div className="mt-4 rounded-lg border border-red-500/30 bg-red-500/10 px-4 py-3 text-sm text-red-300">
                {error}
              </div>
            )}

            <form onSubmit={handleSubmit} className="mt-6 space-y-4">
              <div>
                <label className="text-sm font-medium text-neutral-400">
                  Email
                </label>
                <input
                  type="email"
                  placeholder="you@company.com"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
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
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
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
              </div>

              <div>
                <label className="text-sm font-medium text-neutral-400">
                  Confirm password
                </label>
                <div className="relative mt-2">
                  <input
                    type={showConfirmPassword ? "text" : "password"}
                    placeholder="••••••••"
                    required
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    className="w-full rounded-xl border border-white/[0.12] bg-white/[0.06] px-4 py-3 pr-10 text-sm text-white placeholder:text-neutral-500 outline-none focus:border-white/[0.2] focus:ring-2 focus:ring-orange-500/40 focus:ring-offset-2 focus:ring-offset-neutral-950"
                  />
                  <button
                    type="button"
                    onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-neutral-500 hover:text-white focus:outline-none focus-visible:ring-2 focus-visible:ring-orange-500/40 focus-visible:ring-offset-2 focus-visible:ring-offset-neutral-950 rounded"
                    aria-label={showConfirmPassword ? "Hide password" : "Show password"}
                  >
                    {showConfirmPassword ? (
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
              </div>

              <button
                type="submit"
                disabled={loading}
                className="mt-2 w-full rounded-full bg-white px-4 py-3 text-sm font-medium text-neutral-950 hover:bg-neutral-200 disabled:opacity-50 disabled:cursor-not-allowed focus:outline-none focus-visible:ring-2 focus-visible:ring-white/50 focus-visible:ring-offset-2 focus-visible:ring-offset-neutral-950 transition-colors"
              >
                {loading ? "Creating account..." : "Create admin account"}
              </button>
            </form>

            <p className="mt-6 text-center text-sm text-neutral-400">
              Already have an account?{" "}
              <Link href="/login" className="font-medium text-white hover:text-orange-400 transition-colors">
                Log in
              </Link>
            </p>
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

function AdminSignupFallback() {
  return (
    <main className="min-h-screen w-full bg-neutral-950 px-4 py-10 font-sans relative">
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_80%_50%_at_50%_-20%,var(--color-neutral-800),transparent)]" aria-hidden />
      <div className="mx-auto max-w-md relative z-10">
        <div className="relative overflow-hidden rounded-3xl border border-white/[0.06] bg-white/[0.03] shadow-2xl shadow-black/20 backdrop-blur-sm p-8 sm:p-10">
          <div className="relative z-10 flex flex-col items-center justify-center py-12 text-neutral-500 text-sm">
            Loading…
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

export default function AdminSignupPage() {
  return (
    <Suspense fallback={<AdminSignupFallback />}>
      <AdminSignupForm />
    </Suspense>
  );
}
