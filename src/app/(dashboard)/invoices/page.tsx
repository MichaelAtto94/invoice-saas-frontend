"use client";

import { useEffect, useMemo, useState } from "react";
import {
  Plus,
  FileText,
  Send,
  Search,
  ExternalLink,
  Download,
} from "lucide-react";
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

type Invoice = {
  id: string;
  number: string;
  publicId?: string | null;
  status: string;
  issueDate: string;
  dueDate?: string | null;
  subtotal: number;
  taxTotal: number;
  total: number;
  amountPaid: number;
  currencyCode: string;
  client: {
    id: string;
    name: string;
    email?: string | null;
  };
  lines: Array<{
    id: string;
    name: string;
    quantity: number;
    unitPrice: number;
    lineTotal: number;
  }>;
};

function formatMoney(amount: number, currency = "ZMW") {
  return new Intl.NumberFormat("en", {
    style: "currency",
    currency,
    minimumFractionDigits: 2,
  }).format((amount ?? 0) / 100);
}

export default function InvoicesPage() {
  const [clients, setClients] = useState<Client[]>([]);
  const [invoices, setInvoices] = useState<Invoice[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [sendingId, setSendingId] = useState<string | null>(null);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [query, setQuery] = useState("");

  const [form, setForm] = useState({
    clientId: "",
    notes: "",
    itemName: "",
    quantity: "1",
    unitPrice: "0",
    taxTotal: "0",
    dueDate: "",
  });

  const loadData = async () => {
    try {
      setLoading(true);
      setError("");

      const [clientsRes, invoicesRes] = await Promise.all([
        api.get("/clients"),
        api.get("/invoices"),
      ]);

      setClients(clientsRes.data);
      setInvoices(invoicesRes.data);

      if (!form.clientId && clientsRes.data.length > 0) {
        setForm((prev) => ({ ...prev, clientId: clientsRes.data[0].id }));
      }
    } catch (err: any) {
      appToast.error(err?.response?.data?.message || "Failed to load invoices");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const filteredInvoices = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return invoices;

    return invoices.filter((invoice) =>
      [invoice.number, invoice.status, invoice.client?.name]
        .filter(Boolean)
        .some((value) => String(value).toLowerCase().includes(q)),
    );
  }, [invoices, query]);

  const createInvoice = async (e: React.FormEvent) => {
    e.preventDefault();

    try {
      setSaving(true);
      setError("");
      setSuccess("");

      const quantity = Number(form.quantity || 1);
      const unitPrice = Number(form.unitPrice || 0);
      const subtotal = quantity * unitPrice;
      const taxTotal = Number(form.taxTotal || 0);
      const total = subtotal + taxTotal;

      await api.post("/invoices", {
        clientId: form.clientId,
        dueDate: form.dueDate || null,
        notes: form.notes || null,
        subtotal,
        taxTotal,
        total,
        lines: [
          {
            name: form.itemName || "Service",
            quantity,
            unitPrice,
            lineTotal: subtotal,
          },
        ],
      });

      appToast.success("Invoice created successfully.");
      setForm((prev) => ({
        ...prev,
        notes: "",
        itemName: "",
        quantity: "1",
        unitPrice: "0",
        taxTotal: "0",
        dueDate: "",
      }));

      await loadData();
    } catch (err: any) {
      appToast.error(err?.response?.data?.message || "Failed to create invoice");
    } finally {
      setSaving(false);
    }
  };

  const sendInvoice = async (id: string) => {
    try {
      setSendingId(id);
      setError("");
      setSuccess("");

      await api.patch(`/invoices/${id}/send`, {});
      appToast.success("Invoice sent successfully.");
      await loadData();
    } catch (err: any) {
      appToast.error(err?.response?.data?.message || "Failed to send invoice");
    } finally {
      setSendingId(null);
    }
  };

  const openPdf = async (id: string) => {
    try {
      const res = await api.get(`/invoices/${id}/pdf`, {
        responseType: "blob",
      });

      const url = URL.createObjectURL(
        new Blob([res.data], { type: "application/pdf" }),
      );
      window.open(url, "_blank");
    } catch {
      appToast.error("Failed to open invoice PDF");
    }
  };

  const openPublicInvoice = (publicId?: string | null) => {
    if (!publicId) return;
    const frontendUrl =
      process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3001";
    window.open(`${frontendUrl}/invoice/${publicId}`, "_blank");
  };

  return (
    <div className={ui.pageWrap}>
      <PageHeader
        eyebrow="Invoice Management"
        title="Create, send, and track invoices beautifully."
        description="Manage invoice issuance, payment collection, PDF generation, and public shareable invoice links."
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
              <h2 className={ui.sectionTitle}>Create Invoice</h2>
              <p className={ui.sectionText}>
                Generate a professional invoice fast.
              </p>
            </div>
          </div>

          <form onSubmit={createInvoice} className="mt-6 space-y-4">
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
                <label className={ui.label}>Tax Total</label>
                <input
                  className={ui.input}
                  type="number"
                  value={form.taxTotal}
                  onChange={(e) =>
                    setForm((prev) => ({ ...prev, taxTotal: e.target.value }))
                  }
                />
              </div>
            </div>

            <div>
              <label className={ui.label}>Unit Price</label>
              <input
                className={ui.input}
                placeholder="Amount in cents"
                type="number"
                value={form.unitPrice}
                onChange={(e) =>
                  setForm((prev) => ({ ...prev, unitPrice: e.target.value }))
                }
              />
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
              {saving ? "Creating..." : "Create Invoice"}
            </button>
          </form>
        </div>

        <div className="space-y-6">
          <div className="grid gap-4 md:grid-cols-3">
            <StatCard
              title="Total Invoices"
              value={invoices.length}
              icon={<FileText className="h-5 w-5" />}
            />
            <StatCard
              title="Sent"
              value={invoices.filter((i) => i.status === "SENT").length}
              icon={<Send className="h-5 w-5" />}
            />
            <StatCard
              title="Paid"
              value={invoices.filter((i) => i.status === "PAID").length}
              icon={<Download className="h-5 w-5" />}
            />
          </div>

          <div className={ui.card}>
            <div className="mb-5 flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
              <div>
                <h2 className={ui.sectionTitle}>Invoice Directory</h2>
                <p className={ui.sectionText}>
                  Review invoice status and actions.
                </p>
              </div>

              <div className={`${ui.searchWrap} md:w-80`}>
                <Search className="h-4 w-4 text-[var(--text-muted)]" />
                <input
                  className={ui.searchInput}
                  placeholder="Search invoices..."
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
            ) : filteredInvoices.length === 0 ? (
              <p className={ui.muted}>No invoices found.</p>
            ) : (
              <div className="space-y-4">
                {filteredInvoices.map((invoice) => (
                  <div
                    key={invoice.id}
                    className="rounded-3xl border border-[var(--border-color)] bg-[var(--bg-card)] p-5 shadow-sm"
                  >
                    <div className="flex flex-col gap-4 xl:flex-row xl:items-center xl:justify-between">
                      <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-3">
                          <h3 className="text-lg font-semibold text-[var(--text-main)]">
                            {invoice.number}
                          </h3>
                          <StatusBadge value={invoice.status} />
                        </div>

                        <div className="mt-3 grid gap-2 text-sm text-[var(--text-muted)] sm:grid-cols-2">
                          <p>
                            <span className="font-medium text-[var(--text-main)]">
                              Client:
                            </span>{" "}
                            {invoice.client?.name || "—"}
                          </p>
                          <p>
                            <span className="font-medium text-[var(--text-main)]">
                              Due:
                            </span>{" "}
                            {invoice.dueDate
                              ? new Date(invoice.dueDate).toLocaleDateString()
                              : "—"}
                          </p>
                          <p>
                            <span className="font-medium text-[var(--text-main)]">
                              Total:
                            </span>{" "}
                            {formatMoney(invoice.total, invoice.currencyCode)}
                          </p>
                          <p>
                            <span className="font-medium text-[var(--text-main)]">
                              Paid:
                            </span>{" "}
                            {formatMoney(
                              invoice.amountPaid,
                              invoice.currencyCode,
                            )}
                          </p>
                        </div>
                      </div>

                      <div className="relative z-10 flex flex-wrap gap-2">
                        <button
                          type="button"
                          onClick={() => openPdf(invoice.id)}
                          className={ui.secondaryButton}
                        >
                          <Download className="h-4 w-4" />
                          PDF
                        </button>

                        <button
                          type="button"
                          onClick={() => sendInvoice(invoice.id)}
                          disabled={sendingId === invoice.id}
                          className={ui.primaryButton}
                        >
                          <Send className="h-4 w-4" />
                          {sendingId === invoice.id
                            ? "Sending..."
                            : "Send Invoice"}
                        </button>

                        {invoice.publicId ? (
                          <button
                            type="button"
                            onClick={() => openPublicInvoice(invoice.publicId)}
                            className="inline-flex h-11 items-center justify-center gap-2 rounded-2xl border border-blue-200 bg-blue-50 px-4 text-sm font-semibold text-blue-800 shadow-sm transition hover:bg-blue-100 dark:border-blue-900 dark:bg-blue-950/30 dark:text-blue-300 dark:hover:bg-blue-950/50"
                          >
                            <ExternalLink className="h-4 w-4" />
                            View Public
                          </button>
                        ) : null}
                      </div>
                    </div>

                    {invoice.lines?.length ? (
                      <div className="mt-5 border-t border-[var(--border-color)] pt-4">
                        <div className="flex items-center gap-2 text-sm font-medium text-[var(--text-main)]">
                          <FileText className="h-4 w-4 text-[var(--text-muted)]" />
                          Line Items
                        </div>
                        <div className="mt-3 grid gap-2">
                          {invoice.lines.map((line) => (
                            <div
                              key={line.id}
                              className="flex items-center justify-between rounded-2xl border border-[var(--border-color)] bg-slate-50 px-4 py-3 text-sm dark:bg-slate-900"
                            >
                              <div>
                                <p className="font-medium text-[var(--text-main)]">
                                  {line.name}
                                </p>
                                <p className="text-[var(--text-muted)]">
                                  Qty: {line.quantity}
                                </p>
                              </div>
                              <p className="font-medium text-[var(--text-main)]">
                                {formatMoney(
                                  line.lineTotal,
                                  invoice.currencyCode,
                                )}
                              </p>
                            </div>
                          ))}
                        </div>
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
