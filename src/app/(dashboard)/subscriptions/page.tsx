"use client";

import { useEffect, useState } from "react";
import { WalletCards, Zap, ShieldCheck, TrendingUp } from "lucide-react";
import { api } from "@/lib/api";
import { ui } from "@/lib/ui";
import PageHeader from "@/components/ui/page-header";
import StatCard from "@/components/ui/stat-card";
import { ErrorAlert, SuccessAlert, WarningAlert } from "@/components/ui/alert";
import { appToast } from "@/lib/toast";

type SubscriptionInfo = {
  planCode: string;
  subscriptionStatus: string;
  limits: {
    invoicesPerMonth: number;
    quotesPerMonth: number;
    users: number;
    clients: number;
  };
  usage: {
    invoicesThisMonth: number;
    quotesThisMonth: number;
    users: number;
    clients: number;
  };
  remaining: {
    invoices: number;
    quotes: number;
    users: number;
    clients: number;
  };
  warnings?: Array<{
    code: string;
    message: string;
  }>;
  pendingUpgradeRequest?: {
    id: string;
    requestedPlanCode: string;
    status: string;
  } | null;
};

type UpgradeRequest = {
  id: string;
  currentPlanCode: string;
  requestedPlanCode: string;
  status: string;
  notes?: string | null;
  requestedAt: string;
  paymentStatus?: string;
  paymentMethod?: string | null;
};

export default function SubscriptionsPage() {
  const [subscription, setSubscription] = useState<SubscriptionInfo | null>(
    null,
  );
  const [requests, setRequests] = useState<UpgradeRequest[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [submittingPayment, setSubmittingPayment] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const [upgradeForm, setUpgradeForm] = useState({
    requestedPlanCode: "BASIC",
    notes: "",
  });

  const [paymentForm, setPaymentForm] = useState({
    paymentMethod: "MOBILE_MONEY",
    paymentReference: "",
    paymentProofUrl: "",
    paymentNotes: "",
  });

  const loadData = async () => {
    try {
      setLoading(true);
      setError("");

      const [subRes, reqRes] = await Promise.all([
        api.get("/subscriptions/me"),
        api.get("/subscriptions/upgrade-requests"),
      ]);

      setSubscription(subRes.data);
      setRequests(reqRes.data);
    } catch (err: any) {
      appToast.error(err?.response?.data?.message || "Failed to load subscription");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const requestUpgrade = async (e: React.FormEvent) => {
    e.preventDefault();

    try {
      setSaving(true);
      setError("");
      setSuccess("");

      await api.post("/subscriptions/upgrade-request", upgradeForm);

      appToast.success("Upgrade request submitted successfully.");
      setUpgradeForm({
        requestedPlanCode: "BASIC",
        notes: "",
      });

      await loadData();
    } catch (err: any) {
      appToast.error(err?.response?.data?.message || "Failed to request upgrade");
    } finally {
      setSaving(false);
    }
  };

  const submitPayment = async (e: React.FormEvent) => {
    e.preventDefault();

    try {
      setSubmittingPayment(true);
      setError("");
      setSuccess("");

      const pendingId = subscription?.pendingUpgradeRequest?.id;
      if (!pendingId) {
        appToast.error("No pending upgrade request found");
        return;
      }

      await api.post(
        `/subscriptions/upgrade-requests/${pendingId}/payment`,
        paymentForm,
      );

      appToast.success("Upgrade payment submitted successfully.");
      setPaymentForm({
        paymentMethod: "MOBILE_MONEY",
        paymentReference: "",
        paymentProofUrl: "",
        paymentNotes: "",
      });

      await loadData();
    } catch (err: any) {
      appToast.error(err?.response?.data?.message || "Failed to submit payment");
    } finally {
      setSubmittingPayment(false);
    }
  };

  if (loading) {
    return (
      <div className={ui.pageWrap}>
        <div className="grid gap-4 xl:grid-cols-2">
          {[...Array(2)].map((_, i) => (
            <div
              key={i}
              className="h-96 animate-pulse rounded-3xl bg-slate-100 dark:bg-slate-900"
            />
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className={ui.pageWrap}>
      <PageHeader
        eyebrow="Subscription Center"
        title="Control your plan, usage, and upgrades."
        description="Monitor your current plan, track usage, request upgrades, and submit payment proof from one place."
      />

      {error ? <ErrorAlert>{error}</ErrorAlert> : null}
      {success ? <SuccessAlert>{success}</SuccessAlert> : null}

      {subscription?.warnings?.length ? (
        <div className="grid gap-3">
          {subscription.warnings.map((warning) => (
            <WarningAlert key={warning.code}>{warning.message}</WarningAlert>
          ))}
        </div>
      ) : null}

      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        <StatCard
          title="Current Plan"
          value={subscription?.planCode || "—"}
          icon={<WalletCards className="h-5 w-5" />}
        />
        <StatCard
          title="Invoices Remaining"
          value={String(subscription?.remaining.invoices ?? 0)}
          icon={<TrendingUp className="h-5 w-5" />}
        />
        <StatCard
          title="Quotes Remaining"
          value={String(subscription?.remaining.quotes ?? 0)}
          icon={<Zap className="h-5 w-5" />}
        />
        <StatCard
          title="Status"
          value={subscription?.subscriptionStatus || "—"}
          icon={<ShieldCheck className="h-5 w-5" />}
        />
      </div>

      <div className="grid gap-6 xl:grid-cols-[380px,1fr]">
        <div className="space-y-6">
          <div className={ui.card}>
            <h2 className={ui.sectionTitle}>Request Upgrade</h2>
            <p className={ui.sectionText}>
              Ask for a higher plan as your business grows.
            </p>

            <form onSubmit={requestUpgrade} className="mt-6 space-y-4">
              <div>
                <label className={ui.label}>Requested Plan</label>
                <select
                  className={ui.select}
                  value={upgradeForm.requestedPlanCode}
                  onChange={(e) =>
                    setUpgradeForm((prev) => ({
                      ...prev,
                      requestedPlanCode: e.target.value,
                    }))
                  }
                >
                  <option value="BASIC">BASIC</option>
                  <option value="PRO">PRO</option>
                </select>
              </div>

              <div>
                <label className={ui.label}>Notes</label>
                <textarea
                  className={ui.textarea}
                  placeholder="Tell us why you need the upgrade..."
                  value={upgradeForm.notes}
                  onChange={(e) =>
                    setUpgradeForm((prev) => ({
                      ...prev,
                      notes: e.target.value,
                    }))
                  }
                />
              </div>

              <button
                type="submit"
                disabled={saving}
                className={`${ui.primaryButton} w-full`}
              >
                {saving ? "Submitting..." : "Request Upgrade"}
              </button>
            </form>
          </div>

          {subscription?.pendingUpgradeRequest ? (
            <div className={ui.card}>
              <h2 className={ui.sectionTitle}>Submit Upgrade Payment</h2>
              <p className={ui.sectionText}>
                Send proof for your pending upgrade request.
              </p>

              <form onSubmit={submitPayment} className="mt-6 space-y-4">
                <div>
                  <label className={ui.label}>Payment Method</label>
                  <select
                    className={ui.select}
                    value={paymentForm.paymentMethod}
                    onChange={(e) =>
                      setPaymentForm((prev) => ({
                        ...prev,
                        paymentMethod: e.target.value,
                      }))
                    }
                  >
                    <option value="MOBILE_MONEY">MOBILE_MONEY</option>
                    <option value="BANK_TRANSFER">BANK_TRANSFER</option>
                    <option value="CASH">CASH</option>
                    <option value="OTHER">OTHER</option>
                  </select>
                </div>

                <Field
                  label="Payment Reference"
                  value={paymentForm.paymentReference}
                  onChange={(v) =>
                    setPaymentForm((p) => ({ ...p, paymentReference: v }))
                  }
                />
                <Field
                  label="Proof URL"
                  value={paymentForm.paymentProofUrl}
                  onChange={(v) =>
                    setPaymentForm((p) => ({ ...p, paymentProofUrl: v }))
                  }
                />

                <div>
                  <label className={ui.label}>Payment Notes</label>
                  <textarea
                    className={ui.textarea}
                    value={paymentForm.paymentNotes}
                    onChange={(e) =>
                      setPaymentForm((prev) => ({
                        ...prev,
                        paymentNotes: e.target.value,
                      }))
                    }
                  />
                </div>

                <button
                  type="submit"
                  disabled={submittingPayment}
                  className="h-12 w-full rounded-2xl bg-emerald-600 text-sm font-medium text-white transition hover:bg-emerald-700 disabled:opacity-60"
                >
                  {submittingPayment ? "Submitting..." : "Submit Payment"}
                </button>
              </form>
            </div>
          ) : null}
        </div>

        <div className="space-y-6">
          <div className={ui.card}>
            <h2 className={ui.sectionTitle}>Usage Summary</h2>

            <div className="mt-5 grid gap-4 md:grid-cols-2">
              <UsageCard
                title="Invoices"
                used={subscription?.usage.invoicesThisMonth || 0}
                limit={subscription?.limits.invoicesPerMonth || 0}
                remaining={subscription?.remaining.invoices || 0}
              />
              <UsageCard
                title="Quotes"
                used={subscription?.usage.quotesThisMonth || 0}
                limit={subscription?.limits.quotesPerMonth || 0}
                remaining={subscription?.remaining.quotes || 0}
              />
              <UsageCard
                title="Users"
                used={subscription?.usage.users || 0}
                limit={subscription?.limits.users || 0}
                remaining={subscription?.remaining.users || 0}
              />
              <UsageCard
                title="Clients"
                used={subscription?.usage.clients || 0}
                limit={subscription?.limits.clients || 0}
                remaining={subscription?.remaining.clients || 0}
              />
            </div>
          </div>

          <div className={ui.card}>
            <div className="mb-5">
              <h2 className={ui.sectionTitle}>Upgrade Requests</h2>
              <p className={ui.sectionText}>
                Track submitted upgrade requests and payment status.
              </p>
            </div>

            {requests.length === 0 ? (
              <p className={ui.muted}>No upgrade requests yet.</p>
            ) : (
              <div className="space-y-4">
                {requests.map((request) => (
                  <div
                    key={request.id}
                    className="rounded-3xl border border-[var(--border-color)] p-5"
                  >
                    <div className="flex flex-wrap items-center gap-3">
                      <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-medium text-slate-700 dark:bg-slate-800 dark:text-slate-300">
                        {request.currentPlanCode}
                      </span>
                      <span className="text-[var(--text-muted)]">→</span>
                      <span className="rounded-full bg-emerald-100 px-3 py-1 text-xs font-medium text-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-300">
                        {request.requestedPlanCode}
                      </span>
                    </div>

                    <div className="mt-4 grid gap-2 text-sm text-[var(--text-muted)] sm:grid-cols-2">
                      <p>
                        <span className="font-medium text-[var(--text-main)]">
                          Status:
                        </span>{" "}
                        {request.status}
                      </p>
                      <p>
                        <span className="font-medium text-[var(--text-main)]">
                          Payment:
                        </span>{" "}
                        {request.paymentStatus || "PENDING"}
                      </p>
                      <p>
                        <span className="font-medium text-[var(--text-main)]">
                          Method:
                        </span>{" "}
                        {request.paymentMethod || "—"}
                      </p>
                      <p>
                        <span className="font-medium text-[var(--text-main)]">
                          Requested:
                        </span>{" "}
                        {new Date(request.requestedAt).toLocaleDateString()}
                      </p>
                    </div>

                    {request.notes ? (
                      <div className="mt-4 rounded-2xl border border-[var(--border-color)] bg-slate-50 p-4 text-sm text-[var(--text-muted)] dark:bg-slate-900">
                        {request.notes}
                      </div>
                    ) : null}
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

function UsageCard({
  title,
  used,
  limit,
  remaining,
}: {
  title: string;
  used: number;
  limit: number;
  remaining: number;
}) {
  const pct = limit > 0 ? Math.min(100, Math.round((used / limit) * 100)) : 0;

  return (
    <div className={ui.cardSoft}>
      <p className="text-sm font-medium text-[var(--text-muted)]">{title}</p>
      <h3 className="mt-2 text-2xl font-semibold text-[var(--text-main)]">
        {used} / {limit}
      </h3>
      <div className="mt-4 h-2 w-full overflow-hidden rounded-full bg-slate-200 dark:bg-slate-800">
        <div
          className="h-full rounded-full bg-emerald-500"
          style={{ width: `${pct}%` }}
        />
      </div>
      <p className="mt-3 text-sm text-[var(--text-muted)]">
        Remaining: {remaining}
      </p>
    </div>
  );
}

function Field({
  label,
  value,
  onChange,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
}) {
  return (
    <div>
      <label className={ui.label}>{label}</label>
      <input
        className={ui.input}
        value={value}
        onChange={(e) => onChange(e.target.value)}
      />
    </div>
  );
}
