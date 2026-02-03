import Image from "next/image";
import Link from "next/link";

export default function LoginPage() {
  return (
    <main className="min-h-screen w-full bg-gradient-to-br from-[#f7f0df] via-[#f3f3f3] to-[#cfeeea] px-4 py-10 font-sans">
      <div className="mx-auto max-w-5xl">
        {/* Outer glass container */}
        <div className="relative overflow-hidden rounded-3xl border border-white/40 bg-white/25 shadow-2xl backdrop-blur-xl">
          {/* Soft glow blobs */}
          <div className="pointer-events-none absolute -left-24 -top-24 h-72 w-72 rounded-full bg-white/30 blur-3xl" />
          <div className="pointer-events-none absolute -right-24 -bottom-24 h-72 w-72 rounded-full bg-white/20 blur-3xl" />

          <div className="grid grid-cols-1 lg:grid-cols-2 ">
            {/* Left: form */}
            <div className="relative z-10 p-8 sm:p-12 rounded-2xl border border-white/40 bg-white/25 p-4 text-sm text-zinc-900 shadow-xl backdrop-blur-x">
              <h1 className="text-3xl font-semibold tracking-tight text-zinc-900">
                Welcome back
              </h1>
              <p className="mt-2 text-sm text-zinc-600">
                Log in to continue.
              </p>

              {/* Google button */}
              <button
                type="button"
                className="mt-8 flex w-full items-center justify-center gap-3 rounded-xl border border-white/50 bg-white/50 px-4 py-3 text-sm font-medium text-zinc-900 shadow-sm backdrop-blur hover:bg-white/60"
              >
                <span className="inline-flex h-5 w-5 items-center justify-center">
                  {/* simple Google-ish icon */}
                  <svg viewBox="0 0 48 48" className="h-5 w-5">
                    <path
                      fill="#FFC107"
                      d="M43.611 20.083H42V20H24v8h11.303C33.614 32.659 29.19 36 24 36c-6.627 0-12-5.373-12-12s5.373-12 12-12c3.059 0 5.842 1.154 7.961 3.039l5.657-5.657C34.046 6.053 29.268 4 24 4 12.954 4 4 12.954 4 24s8.954 20 20 20 20-8.954 20-20c0-1.341-.138-2.651-.389-3.917z"
                    />
                    <path
                      fill="#FF3D00"
                      d="M6.306 14.691l6.571 4.819C14.637 16.108 19.01 12 24 12c3.059 0 5.842 1.154 7.961 3.039l5.657-5.657C34.046 6.053 29.268 4 24 4 16.318 4 9.656 8.328 6.306 14.691z"
                    />
                    <path
                      fill="#4CAF50"
                      d="M24 44c5.101 0 9.777-1.957 13.313-5.135l-6.146-5.201C29.19 36 26.702 37 24 37c-5.169 0-9.584-3.321-11.285-7.946l-6.52 5.02C9.508 39.556 16.227 44 24 44z"
                    />
                    <path
                      fill="#1976D2"
                      d="M43.611 20.083H42V20H24v8h11.303a11.98 11.98 0 0 1-4.136 5.664l.003-.002 6.146 5.201C36.9 39.2 44 34 44 24c0-1.341-.138-2.651-.389-3.917z"
                    />
                  </svg>
                </span>
                Continue with Google
              </button>

              <div className="my-8 flex items-center gap-3">
                <div className="h-px flex-1 bg-white/50" />
                <span className="text-xs text-zinc-600">or</span>
                <div className="h-px flex-1 bg-white/50" />
              </div>

              <form className="space-y-4">
                <div>
                  <label className="text-sm font-medium text-zinc-800">
                    Email
                  </label>
                  <input
                    type="email"
                    placeholder="name@email.com"
                    className="mt-2 w-full rounded-xl border border-white/50 bg-white/35 px-4 py-3 text-sm text-zinc-900 placeholder:text-zinc-500 shadow-sm backdrop-blur outline-none focus:border-white/70 focus:bg-white/45"
                  />
                </div>

                <div>
                  <label className="text-sm font-medium text-zinc-800">
                    Password
                  </label>
                  <input
                    type="password"
                    placeholder="••••••••"
                    className="mt-2 w-full rounded-xl border border-white/50 bg-white/35 px-4 py-3 text-sm text-zinc-900 placeholder:text-zinc-500 shadow-sm backdrop-blur outline-none focus:border-white/70 focus:bg-white/45"
                  />
                </div>

                <button
                  type="submit"
                  className="mt-2 w-full rounded-xl bg-zinc-900 px-4 py-3 text-sm font-semibold text-white shadow-lg hover:bg-zinc-800"
                >
                  Log in
                </button>
              </form>

              <p className="mt-6 text-center text-sm text-zinc-700">
                Don’t have an account?{" "}
                <Link href="/signup" className="font-semibold text-zinc-900 hover:underline">
                  Sign up
                </Link>
              </p>
            </div>

            {/* Right: image panel */}
            <div className="relative hidden lg:block">
              <div className="absolute inset-0 bg-gradient-to-tr from-black/20 via-transparent to-white/10" />
              <Image
                src="/images/mountain1.jpg"
                alt="Auth hero"
                fill
                className="object-cover"
                priority
              />

              {/* Floating prompt card
              <div className="absolute bottom-8 left-8 right-8 rounded-2xl border border-white/40 bg-white/25 p-4 text-sm text-zinc-900 shadow-xl backdrop-blur-xl">
                <p className="leading-relaxed">
                  Modern minimalist portrait featuring premium wireless headphones
                  and sleek sunglasses against a gradient teal background.
                </p>

                <div className="mt-3 flex items-center gap-2">
                  <span className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-white/40 bg-white/30">
                    +
                  </span>
                  <span className="rounded-full border border-white/40 bg-white/30 px-3 py-1 text-xs">
                    Inspiration
                  </span>
                  <span className="rounded-full border border-white/40 bg-white/30 px-3 py-1 text-xs">
                    UI.dev 1.0
                  </span>
                  <span className="ml-auto inline-flex h-8 w-8 items-center justify-center rounded-full border border-white/40 bg-white/30">
                    ↑
                  </span>
                </div>
              </div> */}
            </div>
          </div>

          {/* Mobile image (optional) */}
          <div className="relative block h-56 lg:hidden">
            <Image
              src="/auth-hero.jpg"
              alt="Auth hero"
              fill
              className="object-cover"
              priority
            />
            <div className="absolute inset-0 bg-gradient-to-tr from-black/25 via-transparent to-white/10" />
          </div>
        </div>
      </div>
    </main>
  );
}
