import Link from "next/link";

export default function HomePage() {
  return (
    <div className="min-h-screen bg-[var(--bg-main)]">
      <div className="mx-auto max-w-6xl px-6 py-16">
        <header className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-semibold text-slate-900">
              Invoice SaaS
            </h1>
            <p className="text-sm text-slate-500">
              Professional invoicing for modern businesses
            </p>
          </div>

          <div className="flex gap-3">
            <Link
              href="/login"
              className="rounded-xl border border-slate-200 bg-[var(--bg-main)] px-4 py-2 text-sm font-medium text-slate-800"
            >
              Login
            </Link>
            <Link
              href="/register"
              className="rounded-xl bg-slate-900 px-4 py-2 text-sm font-medium text-white"
            >
              Get Started
            </Link>
          </div>
        </header>

        <section className="grid gap-10 py-20 lg:grid-cols-2 lg:items-center">
          <div>
            <p className="inline-flex rounded-full bg-slate-100 px-3 py-1 text-xs font-medium text-slate-700">
              Invoices • Payments • Receipts • Subscriptions
            </p>

            <h2 className="mt-6 text-5xl font-semibold tracking-tight text-slate-900">
              Run your invoicing business from one clean dashboard.
            </h2>

            <p className="mt-6 max-w-xl text-lg text-slate-600">
              Create quotes, send invoices, track payments, generate receipts,
              manage subscriptions, and share public invoice links with clients.
            </p>

            <div className="mt-8 flex flex-wrap gap-3">
              <Link
                href="/register"
                className="rounded-2xl bg-slate-900 px-5 py-3 text-sm font-medium text-white"
              >
                Create Workspace
              </Link>
              <Link
                href="/login"
                className="rounded-2xl border border-slate-200 bg-[var(--bg-main)] px-5 py-3 text-sm font-medium text-slate-800"
              >
                Sign In
              </Link>
            </div>
          </div>

          <div className="grid gap-4">
            <div className="rounded-3xl bg-[var(--bg-main)] p-6 shadow-sm">
              <p className="text-sm text-slate-500">Total Invoiced</p>
              <h3 className="mt-2 text-3xl font-semibold text-slate-900">
                ZMW 120,000
              </h3>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div className="rounded-3xl bg-[var(--bg-main)] p-6 shadow-sm">
                <p className="text-sm text-slate-500">Payments</p>
                <h3 className="mt-2 text-2xl font-semibold text-slate-900">
                  Approved
                </h3>
              </div>

              <div className="rounded-3xl bg-[var(--bg-main)] p-6 shadow-sm">
                <p className="text-sm text-slate-500">Receipts</p>
                <h3 className="mt-2 text-2xl font-semibold text-slate-900">
                  Auto Generated
                </h3>
              </div>
            </div>

            <div className="rounded-3xl bg-[var(--bg-main)] p-6 shadow-sm">
              <p className="text-sm text-slate-500">Client Experience</p>
              <h3 className="mt-2 text-2xl font-semibold text-slate-900">
                Public invoice links + payment proof flow
              </h3>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}
