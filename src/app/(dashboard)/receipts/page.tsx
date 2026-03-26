"use client";

import { useEffect, useMemo, useState } from "react";
import { Receipt, Download, Search, Wallet } from "lucide-react";
import { api } from "@/lib/api";
import { ui } from "@/lib/ui";
import PageHeader from "@/components/ui/page-header";
import StatCard from "@/components/ui/stat-card";
import { ErrorAlert, SuccessAlert } from "@/components/ui/alert";
import { appToast } from "@/lib/toast";

type ReceiptItem = {
  id: string;
  number: string;
  amount: number;
  method?: string | null;
  reference?: string | null;
  notes?: string | null;
  createdAt: string;
  invoice: {
    id: string;
    number: string;
  };
};

function formatMoney(amount: number, currency = "ZMW") {
  return new Intl.NumberFormat("en", {
    style: "currency",
    currency,
    minimumFractionDigits: 2,
  }).format((amount ?? 0) / 100);
}

export default function ReceiptsPage() {
  const [receipts, setReceipts] = useState<ReceiptItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [query, setQuery] = useState("");
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const loadReceipts = async () => {
    try {
      setLoading(true);
      setError("");
      const res = await api.get("/receipts");
      setReceipts(res.data);
    } catch (err: any) {
      appToast.error(err?.response?.data?.message || "Failed to load receipts");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadReceipts();
  }, []);

  const filteredReceipts = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return receipts;

    return receipts.filter((receipt) =>
      [
        receipt.number,
        receipt.invoice?.number,
        receipt.reference,
        receipt.method,
      ]
        .filter(Boolean)
        .some((value) => String(value).toLowerCase().includes(q)),
    );
  }, [receipts, query]);

  const totalAmount = receipts.reduce(
    (sum, item) => sum + (item.amount ?? 0),
    0,
  );

  const openPdf = async (id: string) => {
    try {
      const res = await api.get(`/receipts/${id}/pdf`, {
        responseType: "blob",
      });

      const url = URL.createObjectURL(
        new Blob([res.data], { type: "application/pdf" }),
      );
      window.open(url, "_blank");
    } catch {
      appToast.error("Failed to open receipt PDF");
    }
  };

  return (
    <div className={ui.pageWrap}>
      <PageHeader
        eyebrow="Receipt Archive"
        title="Keep payment records clean and accessible."
        description="Review all generated receipts, verify payment references, and open PDF copies whenever needed."
      />

      {error ? <ErrorAlert>{error}</ErrorAlert> : null}
      {success ? <SuccessAlert>{success}</SuccessAlert> : null}

      <div className="grid gap-4 md:grid-cols-3">
        <StatCard
          title="Total Receipts"
          value={receipts.length}
          icon={<Receipt className="h-5 w-5" />}
        />
        <StatCard
          title="Collected Value"
          value={formatMoney(totalAmount)}
          icon={<Wallet className="h-5 w-5" />}
        />
        <StatCard
          title="Methods Used"
          value={new Set(receipts.map((r) => r.method).filter(Boolean)).size}
          icon={<Download className="h-5 w-5" />}
        />
      </div>

      <div className={ui.card}>
        <div className="mb-5 flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
          <div>
            <h2 className={ui.sectionTitle}>Receipt Directory</h2>
            <p className={ui.sectionText}>
              Browse and download official receipt documents.
            </p>
          </div>

          <div className={`${ui.searchWrap} md:w-80`}>
            <Search className="h-4 w-4 text-[var(--text-muted)]" />
            <input
              className={ui.searchInput}
              placeholder="Search receipts..."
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
                className="h-28 animate-pulse rounded-3xl bg-slate-100 dark:bg-slate-900"
              />
            ))}
          </div>
        ) : filteredReceipts.length === 0 ? (
          <p className={ui.muted}>No receipts found.</p>
        ) : (
          <div className="space-y-4">
            {filteredReceipts.map((receipt) => (
              <div
                key={receipt.id}
                className="rounded-3xl border border-[var(--border-color)] bg-[var(--bg-card)] p-5 shadow-sm"
              >
                <div className="flex flex-col gap-4 xl:flex-row xl:items-center xl:justify-between">
                  <div className="min-w-0">
                    <div className="flex items-center gap-3">
                      <div className="rounded-2xl bg-slate-100 p-3 dark:bg-slate-800">
                        <Receipt className="h-4 w-4 text-slate-700 dark:text-white" />
                      </div>
                      <div>
                        <h3 className="text-lg font-semibold text-[var(--text-main)]">
                          {receipt.number}
                        </h3>
                        <p className="text-sm text-[var(--text-muted)]">
                          Invoice {receipt.invoice?.number || "—"}
                        </p>
                      </div>
                    </div>

                    <div className="mt-4 grid gap-3 text-sm text-[var(--text-muted)] sm:grid-cols-2">
                      <p>
                        <span className="font-medium text-[var(--text-main)]">
                          Amount:
                        </span>{" "}
                        {formatMoney(receipt.amount)}
                      </p>
                      <p>
                        <span className="font-medium text-[var(--text-main)]">
                          Method:
                        </span>{" "}
                        {receipt.method || "—"}
                      </p>
                      <p>
                        <span className="font-medium text-[var(--text-main)]">
                          Reference:
                        </span>{" "}
                        {receipt.reference || "—"}
                      </p>
                      <p>
                        <span className="font-medium text-[var(--text-main)]">
                          Date:
                        </span>{" "}
                        {new Date(receipt.createdAt).toLocaleString()}
                      </p>
                    </div>

                    {receipt.notes ? (
                      <div className="mt-4 rounded-2xl border border-[var(--border-color)] bg-slate-50 p-4 text-sm text-[var(--text-muted)] dark:bg-slate-900">
                        {receipt.notes}
                      </div>
                    ) : null}
                  </div>

                  <div className="flex flex-wrap gap-3">
                    <div className="inline-flex items-center gap-2 rounded-2xl border border-[var(--border-color)] bg-slate-50 px-4 py-3 text-sm font-medium text-[var(--text-main)] dark:bg-slate-900">
                      <Wallet className="h-4 w-4" />
                      {formatMoney(receipt.amount)}
                    </div>

                    <button
                      onClick={() => openPdf(receipt.id)}
                      className={ui.primaryButton}
                    >
                      <Download className="h-4 w-4" />
                      Open PDF
                    </button>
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
