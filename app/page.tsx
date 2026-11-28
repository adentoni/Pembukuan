"use client";

import { FormEvent, useState } from "react";
import { useRouter } from "next/navigation";
import { DEMO_SESSION_KEY } from "@/lib/demo-session";

type FormErrors = {
  username?: string;
  password?: string;
};

function BrandMark() {
  return (
    <div
      aria-hidden="true"
      className="flex size-11 items-center justify-center rounded-2xl bg-emerald-700 text-white shadow-sm shadow-emerald-900/15"
    >
      <svg viewBox="0 0 24 24" fill="none" className="size-6">
        <path
          d="M5 18V11.5M12 18V6M19 18v-9"
          stroke="currentColor"
          strokeLinecap="round"
          strokeWidth="2.2"
        />
        <path
          d="m4 8 5-3 5 2 6-4"
          stroke="currentColor"
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeWidth="1.8"
        />
      </svg>
    </div>
  );
}

export default function LoginPage() {
  const router = useRouter();
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [rememberMe, setRememberMe] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [errors, setErrors] = useState<FormErrors>({});
  const [authError, setAuthError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const nextErrors: FormErrors = {};
    if (!username.trim()) {
      nextErrors.username = "Username wajib diisi.";
    }
    if (!password) {
      nextErrors.password = "Kata sandi wajib diisi.";
    }

    setErrors(nextErrors);
    setAuthError("");

    if (Object.keys(nextErrors).length > 0) {
      return;
    }

    try {
      setIsSubmitting(true);
      const response = await fetch("/api/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username: username.trim(), password }),
      });
      const result = (await response.json()) as { error?: string };

      if (!response.ok) {
        setAuthError(result.error ?? "Login demo gagal. Coba lagi.");
        return;
      }

      try {
        sessionStorage.setItem(DEMO_SESSION_KEY, "true");
      } catch {
        setAuthError("Sesi demo tidak dapat disimpan di browser.");
        return;
      }

      router.push("/dashboard");
    } catch {
      setAuthError("Tidak dapat menghubungi server. Coba lagi.");
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <main className="login-theme flex min-h-screen items-center justify-center px-4 py-8 sm:px-6 lg:py-12">
      <section
        aria-label="Login PEMBUKUAN"
        className="w-full max-w-[520px] overflow-hidden rounded-[28px] border border-slate-200/80 bg-white shadow-[0_24px_80px_-40px_rgba(15,55,34,0.25)]"
      >
        <div className="flex flex-col px-6 py-8 sm:px-10 sm:py-10 lg:px-14 lg:py-12">
          <div className="flex items-center justify-center gap-3">
            <BrandMark />
            <span className="text-lg font-bold tracking-[0.12em] text-slate-800">
              KP.PATROL
            </span>
          </div>

          <div className="my-auto py-10 md:py-12">
            <div className="mb-8">
              <p className="mb-2 text-sm font-semibold text-emerald-700">
                Selamat datang kembali
              </p>
              <p className="mt-2 text-sm leading-6 text-slate-500">
                Kelola catatan keuangan usaha dengan lebih mudah dan teratur.
              </p>
            </div>

            <form noValidate onSubmit={handleSubmit} className="space-y-5">
              <div>
                <label
                  htmlFor="username"
                  className="mb-2 block text-sm font-medium text-slate-700"
                >
                  Username
                </label>
                <input
                  id="username"
                  name="username"
                  type="text"
                  autoComplete="username"
                  value={username}
                  onChange={(event) => {
                    setUsername(event.target.value);
                    setErrors((current) => ({ ...current, username: undefined }));
                    setAuthError("");
                  }}
                  aria-invalid={Boolean(errors.username)}
                  aria-describedby={errors.username ? "username-error" : undefined}
                  className={`h-12 w-full rounded-xl border bg-white px-4 text-sm text-slate-800 outline-none transition placeholder:text-slate-400 focus:border-emerald-600 focus:ring-4 focus:ring-emerald-600/10 ${errors.username ? "border-red-400" : "border-slate-200"
                    }`}
                  placeholder="Masukkan username"
                />
                {errors.username && (
                  <p id="username-error" role="alert" className="mt-1.5 text-xs text-red-600">
                    {errors.username}
                  </p>
                )}
              </div>

              <div>
                <label
                  htmlFor="password"
                  className="mb-2 block text-sm font-medium text-slate-700"
                >
                  Kata sandi
                </label>
                <div className="relative">
                  <input
                    id="password"
                    name="password"
                    type={showPassword ? "text" : "password"}
                    autoComplete="current-password"
                    placeholder="Masukkan kata sandi"
                    value={password}
                    onChange={(event) => {
                      setPassword(event.target.value);
                      setErrors((current) => ({ ...current, password: undefined }));
                      setAuthError("");
                    }}
                    aria-invalid={Boolean(errors.password)}
                    aria-describedby={errors.password ? "password-error" : undefined}
                    className={`h-12 w-full rounded-xl border bg-white px-4 pr-12 text-sm text-slate-800 outline-none transition placeholder:text-slate-400 focus:border-emerald-600 focus:ring-4 focus:ring-emerald-600/10 ${errors.password ? "border-red-400" : "border-slate-200"
                      }`}
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((visible) => !visible)}
                    aria-label={showPassword ? "Sembunyikan kata sandi" : "Tampilkan kata sandi"}
                    className="absolute inset-y-0 right-0 flex items-center px-4 text-slate-400 transition hover:text-emerald-700 focus-visible:outline-2 focus-visible:outline-offset-[-5px] focus-visible:outline-emerald-700"
                  >
                    {showPassword ? (
                      <svg viewBox="0 0 24 24" fill="none" className="size-5">
                        <path
                          d="M3 3l18 18M10.6 10.6a2 2 0 0 0 2.8 2.8"
                          stroke="currentColor"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth="1.7"
                        />
                        <path
                          d="M9.9 5.2A10.7 10.7 0 0 1 12 5c5.2 0 8.5 4.5 9 7-.2 1.1-.9 2.2-1.8 3.2M6.2 6.3C3.9 7.7 2.4 10 2 12c.5 2.5 3.8 7 10 7 1.2 0 2.3-.2 3.3-.6"
                          stroke="currentColor"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth="1.7"
                        />
                      </svg>
                    ) : (
                      <svg viewBox="0 0 24 24" fill="none" className="size-5">
                        <path
                          d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12Z"
                          stroke="currentColor"
                          strokeLinejoin="round"
                          strokeWidth="1.7"
                        />
                        <circle
                          cx="12"
                          cy="12"
                          r="2.5"
                          stroke="currentColor"
                          strokeWidth="1.7"
                        />
                      </svg>
                    )}
                  </button>
                </div>
                {errors.password && (
                  <p
                    id="password-error"
                    role="alert"
                    className="mt-1.5 text-xs text-red-600"
                  >
                    {errors.password}
                  </p>
                )}
              </div>

              <label className="flex w-fit cursor-pointer items-center gap-2.5 text-sm text-slate-600">
                <input
                  type="checkbox"
                  name="rememberMe"
                  checked={rememberMe}
                  onChange={(event) => setRememberMe(event.target.checked)}
                  className="size-4 cursor-pointer rounded border-slate-300 accent-emerald-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-700"
                />
                Ingat saya
              </label>

              <button
                type="submit"
                disabled={isSubmitting}
                className="flex h-12 w-full items-center justify-center rounded-xl bg-emerald-700 px-4 text-sm font-semibold text-white shadow-sm shadow-emerald-900/15 transition hover:bg-emerald-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-700 active:translate-y-px disabled:cursor-wait disabled:opacity-70"
              >
                {isSubmitting ? "Memeriksa..." : "Login"}
              </button>

              {authError && (
                <p
                  role="alert"
                  className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
                >
                  {authError}
                </p>
              )}

            </form>
          </div>

          <p className="text-xs text-slate-400">
            © 2026 PEMBUKUAN. Catatan keuangan, lebih tertata.
          </p>
        </div>

      </section>
    </main>
  );
}
