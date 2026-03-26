"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  LogIn,
  Mail,
  Lock,
  Globe,
  ShieldCheck,
  Sparkles,
  CheckCircle2,
} from "lucide-react";
import { api } from "@/lib/api";
import { useAuthStore } from "@/store/auth-store";
import { appToast } from "@/lib/toast";

type Particle = {
  id: number;
  size: number;
  left: string;
  top: string;
  duration: number;
  delay: number;
};

export default function LoginPage() {
  const router = useRouter();
  const { setAuth } = useAuthStore();

  const [form, setForm] = useState({
    tenantSlug: "",
    email: "",
    password: "",
    rememberMe: true,
  });

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const particles = useMemo<Particle[]>(
    () =>
      Array.from({ length: 18 }).map((_, i) => ({
        id: i,
        size: 6 + ((i * 7) % 18),
        left: `${(i * 11) % 100}%`,
        top: `${(i * 17) % 100}%`,
        duration: 12 + (i % 7),
        delay: (i % 5) * 0.8,
      })),
    [],
  );

  useEffect(() => {
    const rememberedSlug =
      localStorage.getItem("remembered_tenant_slug") || "";
    const rememberedEmail = localStorage.getItem("remembered_email") || "";

    if (rememberedSlug || rememberedEmail) {
      setForm((prev) => ({
        ...prev,
        tenantSlug: rememberedSlug,
        email: rememberedEmail,
        rememberMe: true,
      }));
    }
  }, []);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();

    try {
      setLoading(true);
      setError("");

      const res = await api.post("/auth/login", {
        tenantSlug: form.tenantSlug,
        email: form.email,
        password: form.password,
      });

      const data = res.data;

      if (form.rememberMe) {
        localStorage.setItem("remembered_tenant_slug", form.tenantSlug);
        localStorage.setItem("remembered_email", form.email);
      } else {
        localStorage.removeItem("remembered_tenant_slug");
        localStorage.removeItem("remembered_email");
      }

      setAuth({
        accessToken: data.tokens?.accessToken,
        refreshToken: data.tokens?.refreshToken ?? null,
        user: data.user,
        tenant: data.tenant,
      });

      router.push("/dashboard");
    } catch (err: any) {
      appToast.error(err?.response?.data?.message || "Failed to sign in");
    } finally {
      setLoading(false);
    }
  };
  

  return (
    <div className="relative min-h-screen overflow-hidden bg-slate-950">
      <AnimatedBackground />
      <ParticleLayer particles={particles} />

      <div className="relative z-10 mx-auto grid min-h-screen max-w-7xl items-center gap-10 px-4 py-10 sm:px-6 lg:grid-cols-2 lg:px-8">
        <div className="hidden lg:block">
          <div className="max-w-xl">
            <div className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/10 px-4 py-2 text-xs font-semibold tracking-wide text-white/90 backdrop-blur">
              <Sparkles className="h-3.5 w-3.5" />
              PREMIUM BILLING WORKSPACE
            </div>

            <div className="mt-8">
              <div className="inline-flex h-14 w-14 items-center justify-center rounded-3xl bg-white/10 shadow-2xl ring-1 ring-white/15 backdrop-blur">
                <ShieldCheck className="h-7 w-7 text-white" />
              </div>

              <h1 className="mt-6 text-5xl font-semibold tracking-tight text-white">
                Professional invoicing.
                <br />
                Confident business operations.
              </h1>

              <p className="mt-5 max-w-xl text-base leading-7 text-white/70">
                Sign in to your workspace and manage invoices, quotes, receipts,
                payments, subscriptions, and clients from one polished platform.
              </p>
            </div>

            <div className="mt-10 grid gap-4 sm:grid-cols-2">
              <FeatureCard
                title="Professional documents"
                text="Create invoices, quotes, and receipts with a clean business look."
              />
              <FeatureCard
                title="Smart payment flow"
                text="Track approvals, proof submissions, and receipting clearly."
              />
              <FeatureCard
                title="Team-ready workspace"
                text="Manage users, permissions, and business settings with confidence."
              />
              <FeatureCard
                title="Modern interface"
                text="Enjoy a premium UI with dark mode, clean cards, and clear actions."
              />
            </div>
          </div>
        </div>

        <div className="w-full">
          <div className="mx-auto w-full max-w-md rounded-[28px] border border-white/15 bg-white/10 p-8 shadow-2xl backdrop-blur-2xl sm:p-10">
            <div className="mb-8">
              <div className="inline-flex h-14 w-14 items-center justify-center rounded-3xl bg-white/10 ring-1 ring-white/15">
                <LogIn className="h-6 w-6 text-white" />
              </div>

              <h2 className="mt-5 text-3xl font-semibold tracking-tight text-white">
                Welcome back
              </h2>
              <p className="mt-2 text-sm text-white/65">
                Sign in to continue to your business workspace.
              </p>
            </div>

            {error ? (
              <div className="mb-5 rounded-2xl border border-red-400/30 bg-red-500/15 px-4 py-4 text-sm font-medium text-red-100 backdrop-blur">
                {error}
              </div>
            ) : null}

            <form onSubmit={submit} className="space-y-4">
              <Field
                label="Company Slug"
                icon={<Globe className="h-4 w-4" />}
                placeholder="cloudmotion"
                value={form.tenantSlug}
                onChange={(value) =>
                  setForm((prev) => ({ ...prev, tenantSlug: value }))
                }
              />

              <Field
                label="Email"
                icon={<Mail className="h-4 w-4" />}
                placeholder="you@example.com"
                type="email"
                value={form.email}
                onChange={(value) =>
                  setForm((prev) => ({ ...prev, email: value }))
                }
              />

              <Field
                label="Password"
                icon={<Lock className="h-4 w-4" />}
                placeholder="Enter your password"
                type="password"
                value={form.password}
                onChange={(value) =>
                  setForm((prev) => ({ ...prev, password: value }))
                }
              />

              <div className="flex items-center justify-between gap-4 pt-1">
                <label className="inline-flex cursor-pointer items-center gap-3 text-sm text-white/75">
                  <input
                    type="checkbox"
                    checked={form.rememberMe}
                    onChange={(e) =>
                      setForm((prev) => ({
                        ...prev,
                        rememberMe: e.target.checked,
                      }))
                    }
                    className="h-4 w-4 rounded border-white/30 bg-white/10 text-white accent-white"
                  />
                  Remember me
                </label>

                <Link
                  href="/forgot-password"
                  className="text-sm font-medium text-white/85 underline-offset-4 hover:text-white hover:underline"
                >
                  Forgot password?
                </Link>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="inline-flex h-12 w-full items-center justify-center gap-2 rounded-2xl bg-white px-4 text-sm font-semibold text-slate-950 shadow-lg transition hover:scale-[1.01] hover:bg-slate-100 disabled:cursor-not-allowed disabled:opacity-60"
              >
                <LogIn className="h-4 w-4" />
                {loading ? "Signing in..." : "Sign In"}
              </button>
            </form>

            <div className="mt-6 rounded-2xl border border-white/10 bg-black/10 px-4 py-4 text-sm text-white/70">
              <div className="flex items-start gap-3">
                <CheckCircle2 className="mt-0.5 h-4 w-4 text-emerald-300" />
                <p>
                  Secure login with workspace-level access, protected routes,
                  and a professional billing environment.
                </p>
              </div>
            </div>

            <p className="mt-6 text-center text-sm text-white/70">
              Don&apos;t have an account?{" "}
              <Link
                href="/register"
                className="font-semibold text-white underline-offset-4 hover:underline"
              >
                Create one
              </Link>
            </p>
          </div>
        </div>
      </div>

      <style jsx>{`
        @keyframes floatUp {
          0% {
            transform: translateY(0px) translateX(0px);
            opacity: 0.15;
          }
          50% {
            opacity: 0.35;
          }
          100% {
            transform: translateY(-24px) translateX(8px);
            opacity: 0.08;
          }
        }

        @keyframes gradientShift {
          0% {
            transform: scale(1) translate(0px, 0px);
          }
          50% {
            transform: scale(1.08) translate(10px, -10px);
          }
          100% {
            transform: scale(1) translate(0px, 0px);
          }
        }
      `}</style>
    </div>
  );

  
}

function Field({
  label,
  icon,
  placeholder,
  value,
  onChange,
  type = "text",
}: {
  label: string;
  icon: React.ReactNode;
  placeholder: string;
  value: string;
  onChange: (value: string) => void;
  type?: string;
}) {
  return (
    <div>
      <label className="mb-2 block text-sm font-medium text-white">
        {label}
      </label>
      <div className="relative">
        <div className="pointer-events-none absolute left-4 top-4 text-white/55">
          {icon}
        </div>
        <input
          required
          type={type}
          placeholder={placeholder}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          className="h-12 w-full rounded-2xl border border-white/15 bg-white/10 pl-11 pr-4 text-sm text-white outline-none placeholder:text-white/45 transition focus:border-white/30 focus:bg-white/15 focus:ring-4 focus:ring-white/10"
        />
      </div>
    </div>
  );
}

function FeatureCard({ title, text }: { title: string; text: string }) {
  return (
    <div className="rounded-3xl border border-white/10 bg-white/8 p-5 shadow-xl backdrop-blur">
      <h3 className="text-base font-semibold text-white">{title}</h3>
      <p className="mt-2 text-sm leading-6 text-white/65">{text}</p>
    </div>
  );
}

function AnimatedBackground() {
  return (
    <div className="absolute inset-0 overflow-hidden">
      <div
        className="absolute -left-24 top-[-120px] h-[420px] w-[420px] rounded-full bg-cyan-500/25 blur-3xl"
        style={{ animation: "gradientShift 14s ease-in-out infinite" }}
      />
      <div
        className="absolute right-[-80px] top-[10%] h-[360px] w-[360px] rounded-full bg-blue-600/20 blur-3xl"
        style={{ animation: "gradientShift 18s ease-in-out infinite" }}
      />
      <div
        className="absolute bottom-[-120px] left-[20%] h-[380px] w-[380px] rounded-full bg-violet-500/20 blur-3xl"
        style={{ animation: "gradientShift 16s ease-in-out infinite" }}
      />
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_top,rgba(255,255,255,0.08),transparent_40%)]" />
      <div className="absolute inset-0 bg-[linear-gradient(135deg,#020617_0%,#0f172a_35%,#111827_65%,#020617_100%)] opacity-95" />
    </div>
  );
}

function ParticleLayer({ particles }: { particles: Particle[] }) {
  return (
    <div className="pointer-events-none absolute inset-0">
      {particles.map((p) => (
        <span
          key={p.id}
          className="absolute rounded-full bg-white/20 blur-[1px]"
          style={{
            width: `${p.size}px`,
            height: `${p.size}px`,
            left: p.left,
            top: p.top,
            animation: `floatUp ${p.duration}s ease-in-out ${p.delay}s infinite alternate`,
          }}
        />
      ))}
    </div>
  );
}
