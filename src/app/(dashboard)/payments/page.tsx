"use client";

import { useEffect, useMemo, useState } from "react";
import {
  CreditCard,
  CheckCircle2,
  XCircle,
  Search,
  Clock3,
  FileBadge2,
} from "lucide-react";
import { api } from "@/lib/api";
import { ui } from "@/lib/ui";
import PageHeader from "@/components/ui/page-header";
import StatCard from "@/components/ui/stat-card";
import { ErrorAlert, SuccessAlert } from "@/components/ui/alert";
import StatusBadge from "@/components/ui/status-badge";
import { appToast } from "@/lib/toast";

type PaymentAttempt = {
  id: string;
  status: string;
  channel: string;
  amount: number;
  payerName?: string | null;
  payerPhone?: string | null;
  reference?: string | null;
  notes?: string | null;
  proofUrl?: string | null;
  createdAt: string;
  invoice: {
    id: string;
    number: string;
    publicId?: string | null;
    total: number;
    amountPaid: number;
    currencyCode: string;
  };
  client: {
    id: string;
    name: string;
    email?: string | null;
    phone?: string | null;
  };
};

type PaymentStats = {
  totals: {
    pending: number;
    submitted: number;
    approved: number;
    rejected: number;
    amountPending: number;
    amountApproved: number;
    amountRejected: number;
  };
  byChannel: Array<{
    channel: string;
    count: number;
    amount: number;
  }>;
  thisMonth: {
    attempts: number;
    approvedAmount: number;
  };
};

function formatMoney(amount: number, currency = "ZMW") {
  return new Intl.NumberFormat("en", {
    style: "currency",
    currency,
    minimumFractionDigits: 2,
  }).format((amount ?? 0) / 100);
}

export default function PaymentsPage() {
  const [payments, setPayments] = useState<PaymentAttempt[]>([]);
  const [stats, setStats] = useState<PaymentStats | null>(null);
  const [loading, setLoading] = useState(true);
  const [processingId, setProcessingId] = useState<string | null>(null);
  const [reviewNotes, setReviewNotes] = useState<Record<string, string>>({});
  const [query, setQuery] = useState("");
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const loadData = async () => {
    try {
      setLoading(true);
      setError("");

      const [paymentsRes, statsRes] = await Promise.all([
        api.get("/payments/pending"),
        api.get("/payments/stats"),
      ]);

      setPayments(paymentsRes.data);
      setStats(statsRes.data);
    } catch (err: any) {
      appToast.error(err?.response?.data?.message || "Failed to load payments");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const approvePayment = async (id: string) => {
    try {
      setProcessingId(id);
      setError("");
      setSuccess("");

      await api.post(`/payments/${id}/approve`, {
        notes: reviewNotes[id] || "",
      });

      appToast.success("Payment approved successfully.");
      await loadData();
    } catch (err: any) {
      appToast.error(err?.response?.data?.message || "Failed to approve payment");
    } finally {
      setProcessingId(null);
    }
  };

  const rejectPayment = async (id: string) => {
    try {
      setProcessingId(id);
      setError("");
      setSuccess("");

      await api.post(`/payments/${id}/reject`, {
        notes: reviewNotes[id] || "",
      });

      appToast.success("Payment rejected successfully.");
      await loadData();
    } catch (err: any) {
      appToast.error(err?.response?.data?.message || "Failed to reject payment");
    } finally {
      setProcessingId(null);
    }
  };

  const filteredPayments = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return payments;

    return payments.filter((payment) =>
      [
        payment.invoice.number,
        payment.client.name,
        payment.reference,
        payment.channel,
        payment.status,
        payment.payerName,
      ]
        .filter(Boolean)
        .some((value) => String(value).toLowerCase().includes(q)),
    );
  }, [payments, query]);

  return (
    <div className={ui.pageWrap}>
      <PageHeader
        eyebrow="Payment Review"
        title="Review payment submissions with confidence."
        description="Track submitted proofs, approve genuine payments, reject incorrect ones, and keep receipts flowing."
      />

      {error ? <ErrorAlert>{error}</ErrorAlert> : null}
      {success ? <SuccessAlert>{success}</SuccessAlert> : null}

      {stats ? (
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
          <StatCard
            title="Pending"
            value={stats.totals.pending}
            icon={<Clock3 className="h-5 w-5" />}
          />
          <StatCard
            title="Submitted"
            value={stats.totals.submitted}
            icon={<FileBadge2 className="h-5 w-5" />}
          />
          <StatCard
            title="Approved Amount"
            value={formatMoney(stats.totals.amountApproved)}
            icon={<CheckCircle2 className="h-5 w-5" />}
          />
          <StatCard
            title="This Month"
            value={stats.thisMonth.attempts}
            icon={<CreditCard className="h-5 w-5" />}
          />
        </div>
      ) : null}

      <div className={ui.card}>
        <div className="mb-5 flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
          <div>
            <h2 className={ui.sectionTitle}>Payment Queue</h2>
            <p className={ui.sectionText}>
              Review submitted payment attempts and take action.
            </p>
          </div>

          <div className={`${ui.searchWrap} md:w-80`}>
            <Search className="h-4 w-4 text-[var(--text-muted)]" />
            <input
              className={ui.searchInput}
              placeholder="Search payments..."
              value={query}
              onChange={(e) => setQuery(e.target.value)}
            />
          </div>
        </div>

        {loading ? (
          <div className="grid gap-4">
            {[...Array(4)].map((_, i) => (
              <div
                key={i}
                className="h-56 animate-pulse rounded-3xl bg-slate-100 dark:bg-slate-900"
              />
            ))}
          </div>
        ) : filteredPayments.length === 0 ? (
          <p className={ui.muted}>No payments waiting for review.</p>
        ) : (
          <div className="space-y-4">
            {filteredPayments.map((payment) => (
              <div
                key={payment.id}
                className="rounded-3xl border border-[var(--border-color)] bg-[var(--bg-card)] p-5 shadow-sm"
              >
                <div className="flex flex-col gap-5 xl:flex-row xl:items-start xl:justify-between">
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-3">
                      <h3 className="text-lg font-semibold text-[var(--text-main)]">
                        {payment.invoice.number}
                      </h3>
                      <StatusBadge value={payment.status} />
                    </div>

                    <div className="mt-4 grid gap-3 text-sm text-[var(--text-muted)] sm:grid-cols-2">
                      <p>
                        <span className="font-medium text-[var(--text-main)]">
                          Client:
                        </span>{" "}
                        {payment.client.name}
                      </p>
                      <p>
                        <span className="font-medium text-[var(--text-main)]">
                          Amount:
                        </span>{" "}
                        {formatMoney(
                          payment.amount,
                          payment.invoice.currencyCode,
                        )}
                      </p>
                      <p>
                        <span className="font-medium text-[var(--text-main)]">
                          Channel:
                        </span>{" "}
                        {payment.channel}
                      </p>
                      <p>
                        <span className="font-medium text-[var(--text-main)]">
                          Reference:
                        </span>{" "}
                        {payment.reference || "—"}
                      </p>
                      <p>
                        <span className="font-medium text-[var(--text-main)]">
                          Payer:
                        </span>{" "}
                        {payment.payerName || "—"}
                      </p>
                      <p>
                        <span className="font-medium text-[var(--text-main)]">
                          Phone:
                        </span>{" "}
                        {payment.payerPhone || "—"}
                      </p>
                    </div>

                    <div className="mt-4 flex flex-wrap gap-3 text-xs text-[var(--text-muted)]">
                      <div className="inline-flex items-center gap-2 rounded-full border border-[var(--border-color)] bg-slate-50 px-3 py-1.5 dark:bg-slate-900">
                        <Clock3 className="h-3.5 w-3.5" />
                        {new Date(payment.createdAt).toLocaleString()}
                      </div>

                      {payment.proofUrl ? (
                        <a
                          href={payment.proofUrl}
                          target="_blank"
                          className="inline-flex items-center gap-2 rounded-full border border-blue-200 bg-blue-50 px-3 py-1.5 text-blue-700 dark:border-blue-900 dark:bg-blue-950/30 dark:text-blue-300"
                        >
                          <FileBadge2 className="h-3.5 w-3.5" />
                          Open proof
                        </a>
                      ) : null}
                    </div>
                  </div>

                  <div className="w-full xl:w-[360px]">
                    <div className={ui.cardSoft}>
                      <label className={ui.label}>Review Notes</label>
                      <textarea
                        className={ui.textarea}
                        placeholder="Add notes for this decision..."
                        value={reviewNotes[payment.id] || ""}
                        onChange={(e) =>
                          setReviewNotes((prev) => ({
                            ...prev,
                            [payment.id]: e.target.value,
                          }))
                        }
                      />

                      <div className="mt-4 grid grid-cols-2 gap-3">
                        <button
                          onClick={() => approvePayment(payment.id)}
                          disabled={processingId === payment.id}
                          className="inline-flex h-12 items-center justify-center gap-2 rounded-2xl bg-emerald-600 text-sm font-medium text-white transition hover:bg-emerald-700 disabled:opacity-60"
                        >
                          <CheckCircle2 className="h-4 w-4" />
                          {processingId === payment.id
                            ? "Processing..."
                            : "Approve"}
                        </button>

                        <button
                          onClick={() => rejectPayment(payment.id)}
                          disabled={processingId === payment.id}
                          className="inline-flex h-12 items-center justify-center gap-2 rounded-2xl bg-red-600 text-sm font-medium text-white transition hover:bg-red-700 disabled:opacity-60"
                        >
                          <XCircle className="h-4 w-4" />
                          {processingId === payment.id
                            ? "Processing..."
                            : "Reject"}
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
