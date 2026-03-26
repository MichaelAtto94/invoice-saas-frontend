"use client";

import { useEffect, useMemo, useState } from "react";
import { ScrollText, Plus, Search, RefreshCcw, FileText } from "lucide-react";
import { api } from "@/lib/api";
import { ui } from "@/lib/ui";
import PageHeader from "@/components/ui/page-header";
import StatCard from "@/components/ui/stat-card";
import { ErrorAlert, SuccessAlert } from "@/components/ui/alert";
import StatusBadge from "@/components/ui/status-badge";
import { appToast } from "@/lib/toast";

type Client = {
  id: string;
  name: string;
};

type Quote = {
  id: string;
  number: string;
  status: string;
  issueDate: string;
  dueDate?: string | null;
  total: number;
  createdAt: string;
  client: {
    id: string;
    name: string;
  };
};

function formatMoney(amount: number, currency = "ZMW") {
  return new Intl.NumberFormat("en", {
    style: "currency",
    currency,
    minimumFractionDigits: 2,
  }).format((amount ?? 0) / 100);
}

export default function QuotesPage() {
  const [clients, setClients] = useState<Client[]>([]);
  const [quotes, setQuotes] = useState<Quote[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [convertingId, setConvertingId] = useState<string | null>(null);
  const [query, setQuery] = useState("");
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const [form, setForm] = useState({
    clientId: "",
    notes: "",
    itemName: "",
    quantity: "1",
    unitPrice: "0",
    dueDate: "",
  });

  const loadData = async () => {
    try {
      setLoading(true);
      setError("");

      const [clientsRes, quotesRes] = await Promise.all([
        api.get("/clients"),
        api.get("/quotes"),
      ]);

      setClients(clientsRes.data);
      setQuotes(quotesRes.data);

      if (!form.clientId && clientsRes.data.length > 0) {
        setForm((prev) => ({ ...prev, clientId: clientsRes.data[0].id }));
      }
    } catch (err: any) {
      appToast.error(err?.response?.data?.message || "Failed to load quotes");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const filteredQuotes = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return quotes;

    return quotes.filter((quote) =>
      [quote.number, quote.status, quote.client?.name]
        .filter(Boolean)
        .some((value) => String(value).toLowerCase().includes(q)),
    );
  }, [quotes, query]);

  const createQuote = async (e: React.FormEvent) => {
    e.preventDefault();

    try {
      setSaving(true);
      setError("");
      setSuccess("");

      const quantity = Number(form.quantity || 1);
      const unitPrice = Number(form.unitPrice || 0);

      await api.post("/quotes", {
        clientId: form.clientId,
        dueDate: form.dueDate || null,
        notes: form.notes || null,
        lines: [
          {
            name: form.itemName || "Service",
            quantity,
            unitPrice,
            lineTotal: quantity * unitPrice,
          },
        ],
      });

      appToast.success("Quote created successfully.");
      setForm((prev) => ({
        ...prev,
        notes: "",
        itemName: "",
        quantity: "1",
        unitPrice: "0",
        dueDate: "",
      }));

      await loadData();
    } catch (err: any) {
      appToast.error(err?.response?.data?.message || "Failed to create quote");
    } finally {
      setSaving(false);
    }
  };

  const convertQuote = async (id: string) => {
    try {
      setConvertingId(id);
      setError("");
      setSuccess("");

      await api.post(`/quotes/${id}/convert`, {});
      appToast.success("Quote converted to invoice successfully.");
      await loadData();
    } catch (err: any) {
      appToast.error(err?.response?.data?.message || "Failed to convert quote");
    } finally {
      setConvertingId(null);
    }
  };

  return (
    <div className={ui.pageWrap}>
      <PageHeader
        eyebrow="Quote Management"
        title="Create polished quotes and turn them into invoices."
        description="Build estimates quickly, keep your sales pipeline organized, and convert approved quotes into invoices."
      />

      {error ? <ErrorAlert>{error}</ErrorAlert> : null}
      {success ? <SuccessAlert>{success}</SuccessAlert> : null}

      <div className="grid gap-6 xl:grid-cols-[400px,1fr]">
        <div className={ui.card}>
          <div className="flex items-center gap-3">
            <div className="rounded-2xl bg-slate-100 p-3 dark:bg-slate-800">
              <Plus className="h-5 w-5 text-slate-700 dark:text-white" />
            </div>
            <div>
              <h2 className={ui.sectionTitle}>Create Quote</h2>
              <p className={ui.sectionText}>
                Prepare a clean estimate for your client.
              </p>
            </div>
          </div>

          <form onSubmit={createQuote} className="mt-6 space-y-4">
            <div>
              <label className={ui.label}>Client</label>
              <select
                className={ui.select}
                value={form.clientId}
                onChange={(e) =>
                  setForm((prev) => ({ ...prev, clientId: e.target.value }))
                }
              >
                <option value="">Select client</option>
                {clients.map((client) => (
                  <option key={client.id} value={client.id}>
                    {client.name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className={ui.label}>Item / Service Name</label>
              <input
                className={ui.input}
                placeholder="Website Design"
                value={form.itemName}
                onChange={(e) =>
                  setForm((prev) => ({ ...prev, itemName: e.target.value }))
                }
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className={ui.label}>Quantity</label>
                <input
                  className={ui.input}
                  type="number"
                  value={form.quantity}
                  onChange={(e) =>
                    setForm((prev) => ({ ...prev, quantity: e.target.value }))
                  }
                />
              </div>

              <div>
                <label className={ui.label}>Unit Price</label>
                <input
                  className={ui.input}
                  type="number"
                  value={form.unitPrice}
                  onChange={(e) =>
                    setForm((prev) => ({ ...prev, unitPrice: e.target.value }))
                  }
                />
              </div>
            </div>

            <div>
              <label className={ui.label}>Due Date</label>
              <input
                className={ui.input}
                type="date"
                value={form.dueDate}
                onChange={(e) =>
                  setForm((prev) => ({ ...prev, dueDate: e.target.value }))
                }
              />
            </div>

            <div>
              <label className={ui.label}>Notes</label>
              <textarea
                className={ui.textarea}
                placeholder="Add notes for the client..."
                value={form.notes}
                onChange={(e) =>
                  setForm((prev) => ({ ...prev, notes: e.target.value }))
                }
              />
            </div>

            <button
              type="submit"
              disabled={saving}
              className={`${ui.primaryButton} w-full`}
            >
              {saving ? "Creating..." : "Create Quote"}
            </button>
          </form>
        </div>

        <div className="space-y-6">
          <div className="grid gap-4 md:grid-cols-3">
            <StatCard
              title="Total Quotes"
              value={quotes.length}
              icon={<ScrollText className="h-5 w-5" />}
            />
            <StatCard
              title="Sent"
              value={quotes.filter((q) => q.status === "SENT").length}
              icon={<FileText className="h-5 w-5" />}
            />
            <StatCard
              title="Drafts"
              value={quotes.filter((q) => q.status === "DRAFT").length}
              icon={<RefreshCcw className="h-5 w-5" />}
            />
          </div>

          <div className={ui.card}>
            <div className="mb-5 flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
              <div>
                <h2 className={ui.sectionTitle}>Quote Directory</h2>
                <p className={ui.sectionText}>
                  Review status and convert when ready.
                </p>
              </div>

              <div className={`${ui.searchWrap} md:w-80`}>
                <Search className="h-4 w-4 text-[var(--text-muted)]" />
                <input
                  className={ui.searchInput}
                  placeholder="Search quotes..."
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
            ) : filteredQuotes.length === 0 ? (
              <p className={ui.muted}>No quotes found.</p>
            ) : (
              <div className="space-y-4">
                {filteredQuotes.map((quote) => (
                  <div
                    key={quote.id}
                    className="rounded-3xl border border-[var(--border-color)] bg-[var(--bg-card)] p-5 shadow-sm"
                  >
                    <div className="flex flex-col gap-4 xl:flex-row xl:items-center xl:justify-between">
                      <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-3">
                          <h3 className="text-lg font-semibold text-[var(--text-main)]">
                            {quote.number}
                          </h3>
                          <StatusBadge value={quote.status} />
                        </div>

                        <div className="mt-3 grid gap-2 text-sm text-[var(--text-muted)] sm:grid-cols-2">
                          <p>
                            <span className="font-medium text-[var(--text-main)]">
                              Client:
                            </span>{" "}
                            {quote.client?.name || "—"}
                          </p>
                          <p>
                            <span className="font-medium text-[var(--text-main)]">
                              Due:
                            </span>{" "}
                            {quote.dueDate
                              ? new Date(quote.dueDate).toLocaleDateString()
                              : "—"}
                          </p>
                          <p>
                            <span className="font-medium text-[var(--text-main)]">
                              Total:
                            </span>{" "}
                            {formatMoney(quote.total)}
                          </p>
                          <p>
                            <span className="font-medium text-[var(--text-main)]">
                              Created:
                            </span>{" "}
                            {new Date(quote.createdAt).toLocaleDateString()}
                          </p>
                        </div>
                      </div>

                      <button
                        onClick={() => convertQuote(quote.id)}
                        disabled={convertingId === quote.id}
                        className={ui.primaryButton}
                      >
                        <RefreshCcw className="h-4 w-4" />
                        {convertingId === quote.id
                          ? "Converting..."
                          : "Convert"}
                      </button>
                    </div>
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
