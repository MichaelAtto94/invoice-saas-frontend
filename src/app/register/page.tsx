"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  UserPlus,
  Mail,
  Lock,
  Globe,
  ShieldCheck,
  Sparkles,
  CheckCircle2,
  Building2,
  User,
} from "lucide-react";
import { api } from "@/lib/api";

type RegisterForm = {
  companyName: string;
  companySlug: string;
  ownerFullName: string;
  ownerEmail: string;
  ownerPassword: string;
};

type Particle = {
  id: number;
  size: number;
  left: string;
  top: string;
  duration: number;
  delay: number;
};

export default function RegisterPage() {
  const router = useRouter();

  const [form, setForm] = useState<RegisterForm>({
    companyName: "",
    companySlug: "",
    ownerFullName: "",
    ownerEmail: "",
    ownerPassword: "",
  });

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const particles: Particle[] = Array.from({ length: 18 }).map((_, i) => ({
    id: i,
    size: 6 + ((i * 7) % 18),
    left: `${(i * 11) % 100}%`,
    top: `${(i * 17) % 100}%`,
    duration: 12 + (i % 7),
    delay: (i % 5) * 0.8,
  }));

  const updateCompanyName = (value: string) => {
    const generatedSlug = value
      .toLowerCase()
      .trim()
      .replace(/[^a-z0-9\s-]/g, "")
      .replace(/\s+/g, "-")
      .replace(/-+/g, "-");

    setForm((prev) => ({
      ...prev,
      companyName: value,
      companySlug: prev.companySlug || generatedSlug,
    }));
  };

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();

    try {
      setLoading(true);
      setError("");
      setSuccess("");

      await api.post("/auth/register", form);

      setSuccess("Workspace created successfully. Redirecting to login...");
      setTimeout(() => {
        router.push("/login");
      }, 1200);
    } catch (err: any) {
      setError(err?.response?.data?.message || "Failed to create account");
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
              MODERN BUSINESS ONBOARDING
            </div>

            <div className="mt-8">
              <div className="inline-flex h-14 w-14 items-center justify-center rounded-3xl bg-white/10 shadow-2xl ring-1 ring-white/15 backdrop-blur">
                <ShieldCheck className="h-7 w-7 text-white" />
              </div>

              <h1 className="mt-6 text-5xl font-semibold tracking-tight text-white">
                Launch your
                <br />
                invoicing workspace in style.
              </h1>

              <p className="mt-5 max-w-xl text-base leading-7 text-white/70">
                Create your company workspace, configure your owner account, and
                start billing clients from a polished and professional platform.
              </p>
            </div>

            <div className="mt-10 grid gap-4 sm:grid-cols-2">
              <FeatureCard
                title="Fast setup"
                text="Get your company workspace ready in just a few minutes."
              />
              <FeatureCard
                title="Premium documents"
                text="Deliver invoices, quotes, and receipts with confidence."
              />
              <FeatureCard
                title="Organized operations"
                text="Track clients, payments, subscriptions, and users clearly."
              />
              <FeatureCard
                title="Built to scale"
                text="Grow your business with a cleaner workflow and stronger control."
              />
            </div>
          </div>
        </div>

        <div className="w-full">
          <div className="mx-auto w-full max-w-lg rounded-[28px] border border-white/15 bg-white/10 p-8 shadow-2xl backdrop-blur-2xl sm:p-10">
            <div className="mb-8">
              <div className="inline-flex h-14 w-14 items-center justify-center rounded-3xl bg-white/10 ring-1 ring-white/15">
                <UserPlus className="h-6 w-6 text-white" />
              </div>

              <h2 className="mt-5 text-3xl font-semibold tracking-tight text-white">
                Create your workspace
              </h2>
              <p className="mt-2 text-sm text-white/65">
                Set up your company and owner account to get started.
              </p>
            </div>

            {error ? (
              <div className="mb-5 rounded-2xl border border-red-400/30 bg-red-500/15 px-4 py-4 text-sm font-medium text-red-100 backdrop-blur">
                {error}
              </div>
            ) : null}

            {success ? (
              <div className="mb-5 rounded-2xl border border-emerald-400/30 bg-emerald-500/15 px-4 py-4 text-sm font-semibold text-emerald-100 backdrop-blur">
                {success}
              </div>
            ) : null}

            <form onSubmit={submit} className="space-y-4">
              <Field
                label="Company Name"
                icon={<Building2 className="h-4 w-4" />}
                placeholder="Cloud Motion Ltd"
                value={form.companyName}
                onChange={updateCompanyName}
              />

              <Field
                label="Company Slug"
                icon={<Globe className="h-4 w-4" />}
                placeholder="cloudmotion"
                value={form.companySlug}
                onChange={(value) =>
                  setForm((prev) => ({
                    ...prev,
                    companySlug: value.toLowerCase(),
                  }))
                }
              />

              <Field
                label="Owner Full Name"
                icon={<User className="h-4 w-4" />}
                placeholder="John Doe"
                value={form.ownerFullName}
                onChange={(value) =>
                  setForm((prev) => ({ ...prev, ownerFullName: value }))
                }
              />

              <Field
                label="Owner Email"
                icon={<Mail className="h-4 w-4" />}
                placeholder="owner@example.com"
                type="email"
                value={form.ownerEmail}
                onChange={(value) =>
                  setForm((prev) => ({ ...prev, ownerEmail: value }))
                }
              />

              <Field
                label="Owner Password"
                icon={<Lock className="h-4 w-4" />}
                placeholder="Create a strong password"
                type="password"
                value={form.ownerPassword}
                onChange={(value) =>
                  setForm((prev) => ({ ...prev, ownerPassword: value }))
                }
              />

              <button
                type="submit"
                disabled={loading}
                className="inline-flex h-12 w-full items-center justify-center gap-2 rounded-2xl bg-white px-4 text-sm font-semibold text-slate-950 shadow-lg transition hover:scale-[1.01] hover:bg-slate-100 disabled:cursor-not-allowed disabled:opacity-60"
              >
                <UserPlus className="h-4 w-4" />
                {loading ? "Creating workspace..." : "Create Workspace"}
              </button>
            </form>

            <div className="mt-6 rounded-2xl border border-white/10 bg-black/10 px-4 py-4 text-sm text-white/70">
              <div className="flex items-start gap-3">
                <CheckCircle2 className="mt-0.5 h-4 w-4 text-emerald-300" />
                <p>
                  Your owner account will be created with access to clients,
                  invoices, payments, settings, and subscriptions.
                </p>
              </div>
            </div>

            <p className="mt-6 text-center text-sm text-white/70">
              Already have an account?{" "}
              <Link
                href="/login"
                className="font-semibold text-white underline-offset-4 hover:underline"
              >
                Sign in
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
