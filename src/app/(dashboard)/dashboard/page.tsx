"use client";

import { useEffect, useState } from "react";
import {
  BarChart3,
  Receipt,
  Wallet,
  AlertTriangle,
  Building2,
} from "lucide-react";
import { api } from "@/lib/api";
import { ui } from "@/lib/ui";
import PageHeader from "@/components/ui/page-header";
import StatCard from "@/components/ui/stat-card";
import { ErrorAlert } from "@/components/ui/alert";
import { appToast } from "@/lib/toast";

type DashboardData = {
  tenant?: {
    name?: string;
    currencyCode?: string;
  };
  totals?: {
    totalInvoicedFormatted?: string;
    totalReceiptedFormatted?: string;
    outstandingFormatted?: string;
    invoicesCount?: number;
    receiptsCount?: number;
  };
  overdue?: {
    count?: number;
    totalFormatted?: string;
  };
  tax?: {
    collectedAllTimeFormatted?: string;
    collectedThisMonthFormatted?: string;
    last6Months?: { month: string; amountFormatted: string }[];
  };
};

export default function DashboardPage() {
  const [data, setData] = useState<DashboardData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const load = async () => {
    try {
      setLoading(true);
      setError("");
      const res = await api.get("/dashboard/stats");
      setData(res.data);
    } catch (err: any) {
      appToast.error(err?.response?.data?.message || "Failed to load dashboard");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  return (
    <div className={ui.pageWrap}>
      <PageHeader
        eyebrow="Dashboard"
        title="Your invoicing overview"
        description="Track revenue, receipts, overdue balances, and tax performance from one clean workspace."
      />

      {error ? <ErrorAlert>{error}</ErrorAlert> : null}

      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        <StatCard
          title="Total Invoiced"
          value={loading ? "..." : data?.totals?.totalInvoicedFormatted || "—"}
          icon={<BarChart3 className="h-5 w-5" />}
        />
        <StatCard
          title="Total Receipted"
          value={loading ? "..." : data?.totals?.totalReceiptedFormatted || "—"}
          icon={<Receipt className="h-5 w-5" />}
        />
        <StatCard
          title="Outstanding"
          value={loading ? "..." : data?.totals?.outstandingFormatted || "—"}
          icon={<Wallet className="h-5 w-5" />}
        />
        <StatCard
          title="Overdue"
          value={loading ? "..." : String(data?.overdue?.count ?? 0)}
          icon={<AlertTriangle className="h-5 w-5" />}
        />
      </div>

      <div className="grid gap-6 xl:grid-cols-[1.2fr,0.8fr]">
        <div className={ui.card}>
          <h2 className={ui.sectionTitle}>Business Snapshot</h2>
          <p className={ui.sectionText}>
            High-level invoice, receipt, and outstanding balance summary.
          </p>

          <div className="mt-6 grid gap-4 md:grid-cols-2">
            <div className={ui.cardSoft}>
              <p className={ui.statLabel}>Workspace</p>
              <p className="mt-2 text-xl font-semibold text-[var(--text-main)]">
                {data?.tenant?.name || "—"}
              </p>
              <p className="mt-1 text-sm text-[var(--text-muted)]">
                Currency: {data?.tenant?.currencyCode || "—"}
              </p>
            </div>

            <div className={ui.cardSoft}>
              <p className={ui.statLabel}>Invoice Count</p>
              <p className="mt-2 text-xl font-semibold text-[var(--text-main)]">
                {data?.totals?.invoicesCount ?? 0}
              </p>
              <p className="mt-1 text-sm text-[var(--text-muted)]">
                Receipts: {data?.totals?.receiptsCount ?? 0}
              </p>
            </div>

            <div className={ui.cardSoft}>
              <p className={ui.statLabel}>Overdue Amount</p>
              <p className="mt-2 text-xl font-semibold text-[var(--text-main)]">
                {data?.overdue?.totalFormatted || "—"}
              </p>
            </div>

            <div className={ui.cardSoft}>
              <p className={ui.statLabel}>Tax This Month</p>
              <p className="mt-2 text-xl font-semibold text-[var(--text-main)]">
                {data?.tax?.collectedThisMonthFormatted || "—"}
              </p>
            </div>
          </div>
        </div>

        <div className={ui.card}>
          <div className="flex items-center gap-3">
            <div className="rounded-2xl bg-slate-100 p-3 dark:bg-slate-800">
              <Building2 className="h-5 w-5 text-slate-700 dark:text-white" />
            </div>
            <div>
              <h2 className={ui.sectionTitle}>Tax Trend</h2>
              <p className={ui.sectionText}>Last recorded monthly totals.</p>
            </div>
          </div>

          <div className="mt-5 space-y-3">
            {loading ? (
              [...Array(6)].map((_, i) => (
                <div
                  key={i}
                  className="h-14 animate-pulse rounded-2xl bg-slate-100 dark:bg-slate-900"
                />
              ))
            ) : data?.tax?.last6Months?.length ? (
              data.tax.last6Months.map((m) => (
                <div
                  key={m.month}
                  className="flex items-center justify-between rounded-2xl border border-[var(--border-color)] bg-slate-50 px-4 py-3 dark:bg-slate-900"
                >
                  <span className="text-sm font-medium text-[var(--text-main)]">
                    {m.month}
                  </span>
                  <span className="text-sm text-[var(--text-muted)]">
                    {m.amountFormatted}
                  </span>
                </div>
              ))
            ) : (
              <p className={ui.muted}>No tax data yet.</p>
            )}
          </div>

          <div className="mt-5 rounded-2xl border border-[var(--border-color)] bg-slate-50 p-4 dark:bg-slate-900">
            <p className="text-sm text-[var(--text-muted)]">
              Collected all time
            </p>
            <p className="mt-2 text-xl font-semibold text-[var(--text-main)]">
              {data?.tax?.collectedAllTimeFormatted || "—"}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
