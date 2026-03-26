"use client";

import { useEffect, useMemo, useState } from "react";
import { useParams } from "next/navigation";
import axios from "axios";
import {
  CreditCard,
  Receipt,
  User,
  FileText,
  CheckCircle2,
  Upload,
  ShieldCheck,
  CalendarDays,
  Wallet,
  Download,
  Link2,
  Image as ImageIcon,
} from "lucide-react";
import ThemeToggle from "@/components/theme-toggle";
import PublicFooter from "@/components/public-footer";
import { appToast } from "@/lib/toast";

type PublicInvoice = {
  id: string;
  number: string;
  publicId: string;
  status: string;
  issueDate: string;
  dueDate: string | null;
  notes?: string | null;
  total: number;
  amountPaid: number;
  currencyCode: string;
  client?: {
    name?: string | null;
    email?: string | null;
    phone?: string | null;
    address?: string | null;
  };
  lines?: Array<{
    id: string;
    name: string;
    description?: string | null;
    quantity: number;
    lineTotal: number;
  }>;
};

type PaymentAttempt = {
  id: string;
  status: string;
  amount: number;
  channel: string;
  payerName?: string | null;
  payerPhone?: string | null;
  reference?: string | null;
  notes?: string | null;
  proofUrl?: string | null;
  createdAt: string;
};

function formatMoney(amount: number, currency = "ZMW") {
  return new Intl.NumberFormat("en", {
    style: "currency",
    currency,
    minimumFractionDigits: 2,
  }).format((amount ?? 0) / 100);
}

function toMoneyInput(amountInCents: number) {
  return (amountInCents / 100).toFixed(2);
}

function moneyInputToCents(value: string) {
  const normalized = Number(value);
  if (Number.isNaN(normalized)) return 0;
  return Math.round(normalized * 100);
}

function statusTone(status: string) {
  if (["PAID", "APPROVED", "ACTIVE"].includes(status)) {
    return "bg-emerald-500/10 text-emerald-700 dark:text-emerald-300";
  }
  if (["SENT", "SUBMITTED"].includes(status)) {
    return "bg-blue-500/10 text-blue-700 dark:text-blue-300";
  }
  if (["PENDING", "DRAFT", "PARTIALLY_PAID"].includes(status)) {
    return "bg-amber-500/10 text-amber-700 dark:text-amber-300";
  }
  return "bg-slate-500/10 text-slate-700 dark:text-slate-300";
}

function FieldLabel({ children }: { children: React.ReactNode }) {
  return (
    <label className="mb-2 block text-sm font-medium text-[var(--text-main)]">
      {children}
    </label>
  );
}

function Input(props: React.InputHTMLAttributes<HTMLInputElement>) {
  return (
    <input
      {...props}
      className={`h-12 w-full rounded-2xl border border-[var(--border-color)] bg-[var(--bg-card)] px-4 text-sm text-[var(--text-main)] outline-none placeholder:text-[var(--text-muted)] ${props.className || ""}`}
    />
  );
}

function Select(props: React.SelectHTMLAttributes<HTMLSelectElement>) {
  return (
    <select
      {...props}
      className={`h-12 w-full rounded-2xl border border-[var(--border-color)] bg-[var(--bg-card)] px-4 text-sm text-[var(--text-main)] outline-none ${props.className || ""}`}
    />
  );
}

function TextArea(props: React.TextareaHTMLAttributes<HTMLTextAreaElement>) {
  return (
    <textarea
      {...props}
      className={`min-h-[110px] w-full rounded-2xl border border-[var(--border-color)] bg-[var(--bg-card)] px-4 py-3 text-sm text-[var(--text-main)] outline-none placeholder:text-[var(--text-muted)] ${props.className || ""}`}
    />
  );
}

function SectionCard({
  icon,
  title,
  subtitle,
  children,
}: {
  icon: React.ReactNode;
  title: string;
  subtitle?: string;
  children: React.ReactNode;
}) {
  return (
    <div className="rounded-3xl border border-[var(--border-color)] bg-[var(--bg-card)] p-6 shadow-sm">
      <div className="mb-5 flex items-center gap-3">
        <div className="rounded-2xl bg-slate-100 p-3 dark:bg-slate-800">
          {icon}
        </div>
        <div>
          <h2 className="text-lg font-semibold text-[var(--text-main)]">
            {title}
          </h2>
          {subtitle ? (
            <p className="text-sm text-[var(--text-muted)]">{subtitle}</p>
          ) : null}
        </div>
      </div>
      {children}
    </div>
  );
}

export default function PublicInvoicePage() {
  const params = useParams();
  const publicId = params?.publicId as string;
  const apiBase = process.env.NEXT_PUBLIC_API_URL || "http://localhost:3000";

  const [invoice, setInvoice] = useState<PublicInvoice | null>(null);
  const [attempt, setAttempt] = useState<PaymentAttempt | null>(null);

  const [loading, setLoading] = useState(true);
  const [submittingPayment, setSubmittingPayment] = useState(false);
  const [submittingProof, setSubmittingProof] = useState(false);
  const [uploadingProof, setUploadingProof] = useState(false);

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const [paymentForm, setPaymentForm] = useState({
    channel: "MOBILE_MONEY",
    amount: "",
    payerName: "",
    payerPhone: "",
  });

  const [proofForm, setProofForm] = useState({
    reference: "",
    notes: "",
    proofUrl: "",
  });

  const loadInvoice = async () => {
    if (!publicId) return;

    try {
      setLoading(true);
      setError("");

      const res = await axios.get(`${apiBase}/public/invoices/${publicId}`);
      setInvoice(res.data);
    } catch (err: any) {
      appToast.error(err?.response?.data?.message || "Failed to load invoice");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadInvoice();
  }, [publicId]);

  const balance = useMemo(() => {
    return Math.max(0, (invoice?.total ?? 0) - (invoice?.amountPaid ?? 0));
  }, [invoice]);

  useEffect(() => {
    if (invoice && !paymentForm.amount) {
      setPaymentForm((prev) => ({
        ...prev,
        amount: toMoneyInput(balance),
      }));
    }
  }, [invoice, balance, paymentForm.amount]);

  const openPublicPdf = () => {
    if (!publicId) return;
    window.open(`${apiBase}/public/invoices/${publicId}/pdf`, "_blank");
  };

  const startPayment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!invoice) return;

    try {
      setSubmittingPayment(true);
      setError("");
      setSuccess("");

      const amount = moneyInputToCents(paymentForm.amount);

      const res = await axios.post(`${apiBase}/public/payments/start`, {
        invoicePublicId: invoice.publicId,
        channel: paymentForm.channel,
        amount,
        payerName: paymentForm.payerName || undefined,
        payerPhone: paymentForm.payerPhone || undefined,
      });

      setAttempt(res.data);
      appToast.success("Payment started. Submit your proof below.");
    } catch (err: any) {
      appToast.error(err?.response?.data?.message || "Failed to start payment");
    } finally {
      setSubmittingPayment(false);
    }
  };

  const uploadProofFile = async (file: File) => {
    try {
      setUploadingProof(true);
      setError("");
      setSuccess("");

      const formData = new FormData();
      formData.append("file", file);

      const res = await axios.post(`${apiBase}/uploads/image`, formData, {
        headers: {
          "Content-Type": "multipart/form-data",
        },
      });

      const rawUrl = res.data?.url;
      const fullUrl = rawUrl?.startsWith("http")
        ? rawUrl
        : `${apiBase}${rawUrl}`;

      setProofForm((prev) => ({
        ...prev,
        proofUrl: fullUrl,
      }));

      appToast.success("Proof file uploaded successfully.");
    } catch (err: any) {
      appToast.error(err?.response?.data?.message || "Failed to upload proof file");
    } finally {
      setUploadingProof(false);
    }
  };

  const submitProof = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!attempt?.id) return;

    try {
      setSubmittingProof(true);
      setError("");
      setSuccess("");

      await axios.post(
        `${apiBase}/public/payments/${attempt.id}/submit-proof`,
        {
          reference: proofForm.reference || undefined,
          notes: proofForm.notes || undefined,
          proofUrl: proofForm.proofUrl || undefined,
        },
      );

      const refreshed = await axios.get(
        `${apiBase}/public/payments/${attempt.id}`,
      );
      setAttempt(refreshed.data);
      appToast.success("Payment proof submitted successfully.");
    } catch (err: any) {
      appToast.error(err?.response?.data?.message || "Failed to submit proof");
    } finally {
      setSubmittingProof(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-[var(--bg-main)] p-4 sm:p-8">
        <div className="mx-auto max-w-6xl rounded-3xl border border-[var(--border-color)] bg-[var(--bg-card)] p-8 shadow-sm">
          Loading invoice...
        </div>
      </div>
    );
  }

  if (error && !invoice) {
    return (
      <div className="min-h-screen bg-[var(--bg-main)] p-4 sm:p-8">
        <div className="mx-auto max-w-6xl rounded-3xl border border-red-300 bg-red-50 p-8 text-red-700 dark:border-red-900 dark:bg-red-950/30 dark:text-red-300">
          {error}
        </div>
      </div>
    );
  }

  if (!invoice) return null;

  return (
    <div className="min-h-screen bg-[var(--bg-main)] p-4 sm:p-8">
      <div className="mx-auto max-w-6xl space-y-6">
        <div className="rounded-3xl border border-[var(--border-color)] bg-[var(--bg-card)] p-6 shadow-sm sm:p-8">
          <div className="flex flex-col gap-6 md:flex-row md:items-start md:justify-between">
            <div>
              <div className="inline-flex items-center gap-2 rounded-full bg-emerald-500/10 px-3 py-1 text-xs font-medium text-emerald-700 dark:text-emerald-300">
                <ShieldCheck className="h-3.5 w-3.5" />
                Secure public invoice
              </div>

              <h1 className="mt-4 text-3xl font-semibold text-[var(--text-main)] sm:text-4xl">
                {invoice.number}
              </h1>
              <p className="mt-2 text-sm text-[var(--text-muted)]">
                Review invoice details, download a PDF copy, and submit payment
                securely.
              </p>
            </div>

            <div className="flex items-center gap-3">
              <ThemeToggle />
              <button
                onClick={openPublicPdf}
                className="inline-flex h-11 items-center gap-2 rounded-2xl border border-[var(--border-color)] bg-[var(--bg-card)] px-4 text-sm font-medium text-[var(--text-main)]"
              >
                <Download className="h-4 w-4" />
                PDF
              </button>
              <div
                className={`rounded-2xl px-4 py-3 text-sm font-semibold ${statusTone(invoice.status)}`}
              >
                {invoice.status}
              </div>
            </div>
          </div>

          <div className="mt-8 grid gap-4 sm:grid-cols-3">
            <div className="rounded-2xl border border-[var(--border-color)] bg-slate-50 p-4 dark:bg-slate-900">
              <p className="text-xs font-medium uppercase tracking-wide text-[var(--text-muted)]">
                Total
              </p>
              <p className="mt-2 text-xl font-semibold text-[var(--text-main)]">
                {formatMoney(invoice.total, invoice.currencyCode)}
              </p>
            </div>

            <div className="rounded-2xl border border-[var(--border-color)] bg-slate-50 p-4 dark:bg-slate-900">
              <p className="text-xs font-medium uppercase tracking-wide text-[var(--text-muted)]">
                Paid
              </p>
              <p className="mt-2 text-xl font-semibold text-emerald-600 dark:text-emerald-300">
                {formatMoney(invoice.amountPaid, invoice.currencyCode)}
              </p>
            </div>

            <div className="rounded-2xl border border-[var(--border-color)] bg-slate-50 p-4 dark:bg-slate-900">
              <p className="text-xs font-medium uppercase tracking-wide text-[var(--text-muted)]">
                Balance Due
              </p>
              <p className="mt-2 text-xl font-semibold text-red-600 dark:text-red-300">
                {formatMoney(balance, invoice.currencyCode)}
              </p>
            </div>
          </div>
        </div>

        {error ? (
          <div className="rounded-2xl border border-red-300 bg-red-50 p-4 text-sm text-red-700 dark:border-red-900 dark:bg-red-950/30 dark:text-red-300">
            {error}
          </div>
        ) : null}

        {success ? (
          <div className="rounded-2xl border border-emerald-300 bg-emerald-50 p-4 text-sm text-emerald-800 dark:border-emerald-800 dark:bg-emerald-950/30 dark:text-emerald-300">
            {success}
          </div>
        ) : null}

        <div className="grid gap-6 xl:grid-cols-[1.15fr,0.85fr]">
          <div className="space-y-6">
            <div className="grid gap-6 md:grid-cols-2">
              <SectionCard
                icon={
                  <User className="h-5 w-5 text-slate-700 dark:text-white" />
                }
                title="Client Details"
              >
                <div className="space-y-2 text-sm text-[var(--text-muted)]">
                  <p className="font-medium text-[var(--text-main)]">
                    {invoice.client?.name || "—"}
                  </p>
                  <p>{invoice.client?.email || "—"}</p>
                  <p>{invoice.client?.phone || "—"}</p>
                  <p>{invoice.client?.address || "—"}</p>
                </div>
              </SectionCard>

              <SectionCard
                icon={
                  <CalendarDays className="h-5 w-5 text-slate-700 dark:text-white" />
                }
                title="Invoice Summary"
              >
                <div className="space-y-2 text-sm text-[var(--text-muted)]">
                  <p>
                    Issue Date:{" "}
                    <span className="text-[var(--text-main)]">
                      {invoice.issueDate
                        ? new Date(invoice.issueDate).toLocaleDateString()
                        : "—"}
                    </span>
                  </p>
                  <p>
                    Due Date:{" "}
                    <span className="text-[var(--text-main)]">
                      {invoice.dueDate
                        ? new Date(invoice.dueDate).toLocaleDateString()
                        : "—"}
                    </span>
                  </p>
                  <p>
                    Currency:{" "}
                    <span className="text-[var(--text-main)]">
                      {invoice.currencyCode}
                    </span>
                  </p>
                  <p>
                    Status:{" "}
                    <span className="text-[var(--text-main)]">
                      {invoice.status}
                    </span>
                  </p>
                </div>
              </SectionCard>
            </div>

            <SectionCard
              icon={
                <FileText className="h-5 w-5 text-slate-700 dark:text-white" />
              }
              title="Line Items"
              subtitle="Charges included in this invoice"
            >
              <div className="space-y-4">
                {invoice.lines?.map((line) => (
                  <div
                    key={line.id}
                    className="flex items-start justify-between gap-4 rounded-2xl border border-[var(--border-color)] bg-slate-50 p-4 dark:bg-slate-900"
                  >
                    <div>
                      <p className="font-medium text-[var(--text-main)]">
                        {line.name}
                      </p>
                      <p className="mt-1 text-sm text-[var(--text-muted)]">
                        {line.description || "—"}
                      </p>
                      <p className="mt-1 text-xs text-[var(--text-muted)]">
                        Qty: {line.quantity}
                      </p>
                    </div>

                    <div className="text-right font-semibold text-[var(--text-main)]">
                      {formatMoney(line.lineTotal, invoice.currencyCode)}
                    </div>
                  </div>
                ))}
              </div>

              {invoice.notes ? (
                <div className="mt-6 rounded-2xl border border-[var(--border-color)] bg-slate-50 p-4 text-sm text-[var(--text-muted)] dark:bg-slate-900">
                  <span className="font-medium text-[var(--text-main)]">
                    Notes:
                  </span>{" "}
                  {invoice.notes}
                </div>
              ) : null}
            </SectionCard>
          </div>

          <div className="space-y-6">
            <SectionCard
              icon={
                <CreditCard className="h-5 w-5 text-slate-700 dark:text-white" />
              }
              title="Start Payment"
              subtitle="Enter your payment details"
            >
              <form onSubmit={startPayment} className="space-y-4">
                <div>
                  <FieldLabel>Payment Method</FieldLabel>
                  <Select
                    value={paymentForm.channel}
                    onChange={(e) =>
                      setPaymentForm((prev) => ({
                        ...prev,
                        channel: e.target.value,
                      }))
                    }
                  >
                    <option value="MOBILE_MONEY">Mobile Money</option>
                    <option value="BANK_TRANSFER">Bank Transfer</option>
                    <option value="CASH">Cash</option>
                    <option value="OTHER">Other</option>
                  </Select>
                </div>

                <div>
                  <FieldLabel>Amount</FieldLabel>
                  <Input
                    placeholder="e.g. 3100.00"
                    value={paymentForm.amount}
                    onChange={(e) =>
                      setPaymentForm((prev) => ({
                        ...prev,
                        amount: e.target.value,
                      }))
                    }
                  />
                  <p className="mt-2 text-xs text-[var(--text-muted)]">
                    Balance due: {formatMoney(balance, invoice.currencyCode)}
                  </p>
                </div>

                <div>
                  <FieldLabel>Payer Name</FieldLabel>
                  <Input
                    placeholder="Your full name"
                    value={paymentForm.payerName}
                    onChange={(e) =>
                      setPaymentForm((prev) => ({
                        ...prev,
                        payerName: e.target.value,
                      }))
                    }
                  />
                </div>

                <div>
                  <FieldLabel>Phone</FieldLabel>
                  <Input
                    placeholder="Phone number used for payment"
                    value={paymentForm.payerPhone}
                    onChange={(e) =>
                      setPaymentForm((prev) => ({
                        ...prev,
                        payerPhone: e.target.value,
                      }))
                    }
                  />
                </div>

                <button
                  type="submit"
                  disabled={submittingPayment || balance <= 0}
                  className="h-12 w-full rounded-2xl bg-slate-950 text-sm font-medium text-white transition hover:bg-slate-800 disabled:opacity-60 dark:bg-white dark:text-slate-950 dark:hover:bg-slate-200"
                >
                  {submittingPayment ? "Starting..." : "Start Payment"}
                </button>
              </form>
            </SectionCard>

            {attempt ? (
              <SectionCard
                icon={
                  <Upload className="h-5 w-5 text-slate-700 dark:text-white" />
                }
                title="Submit Payment Proof"
                subtitle={`Attempt ID: ${attempt.id}`}
              >
                <div className="mb-4 rounded-2xl border border-[var(--border-color)] bg-slate-50 p-4 text-sm dark:bg-slate-900">
                  <p className="text-[var(--text-muted)]">
                    Status:{" "}
                    <span className="font-medium text-[var(--text-main)]">
                      {attempt.status}
                    </span>
                  </p>
                  <p className="mt-1 text-[var(--text-muted)]">
                    Amount:{" "}
                    <span className="font-medium text-[var(--text-main)]">
                      {formatMoney(attempt.amount, invoice.currencyCode)}
                    </span>
                  </p>
                  <p className="mt-1 text-[var(--text-muted)]">
                    Method:{" "}
                    <span className="font-medium text-[var(--text-main)]">
                      {attempt.channel}
                    </span>
                  </p>
                </div>

                <form onSubmit={submitProof} className="space-y-4">
                  <div>
                    <FieldLabel>Payment Reference</FieldLabel>
                    <Input
                      placeholder="Transaction/reference code"
                      value={proofForm.reference}
                      onChange={(e) =>
                        setProofForm((prev) => ({
                          ...prev,
                          reference: e.target.value,
                        }))
                      }
                    />
                  </div>

                  <div>
                    <FieldLabel>Upload Proof Image</FieldLabel>
                    <label className="flex cursor-pointer items-center gap-3 rounded-2xl border border-dashed border-[var(--border-color)] bg-slate-50 px-4 py-4 text-sm text-[var(--text-main)] dark:bg-slate-900">
                      <ImageIcon className="h-4 w-4" />
                      <span>
                        {uploadingProof
                          ? "Uploading..."
                          : "Choose screenshot / proof image"}
                      </span>
                      <input
                        type="file"
                        accept="image/png,image/jpeg,image/jpg,image/webp"
                        className="hidden"
                        onChange={(e) => {
                          const file = e.target.files?.[0];
                          if (file) uploadProofFile(file);
                        }}
                      />
                    </label>
                  </div>

                  <div>
                    <FieldLabel>
                      Proof URL{" "}
                      <span className="text-[var(--text-muted)]">
                        (optional)
                      </span>
                    </FieldLabel>
                    <div className="relative">
                      <Link2 className="pointer-events-none absolute left-4 top-4 h-4 w-4 text-[var(--text-muted)]" />
                      <Input
                        className="pl-10"
                        placeholder="Paste screenshot/proof link"
                        value={proofForm.proofUrl}
                        onChange={(e) =>
                          setProofForm((prev) => ({
                            ...prev,
                            proofUrl: e.target.value,
                          }))
                        }
                      />
                    </div>
                    {proofForm.proofUrl ? (
                      <p className="mt-2 break-all text-xs text-[var(--text-muted)]">
                        {proofForm.proofUrl}
                      </p>
                    ) : null}
                  </div>

                  <div>
                    <FieldLabel>Notes</FieldLabel>
                    <TextArea
                      placeholder="Optional payment note"
                      value={proofForm.notes}
                      onChange={(e) =>
                        setProofForm((prev) => ({
                          ...prev,
                          notes: e.target.value,
                        }))
                      }
                    />
                  </div>

                  <button
                    type="submit"
                    disabled={submittingProof}
                    className="inline-flex h-12 w-full items-center justify-center gap-2 rounded-2xl bg-emerald-600 text-sm font-medium text-white transition hover:bg-emerald-700 disabled:opacity-60"
                  >
                    <CheckCircle2 className="h-4 w-4" />
                    {submittingProof ? "Submitting..." : "Submit Proof"}
                  </button>
                </form>
              </SectionCard>
            ) : null}

            <SectionCard
              icon={
                <Wallet className="h-5 w-5 text-slate-700 dark:text-white" />
              }
              title="Payment Instructions"
              subtitle="Complete payment then submit proof"
            >
              <div className="space-y-2 text-sm text-[var(--text-muted)]">
                <p>1. Choose your payment method.</p>
                <p>2. Enter the amount you are paying.</p>
                <p>3. Start payment to generate an attempt.</p>
                <p>4. Make the payment using your selected method.</p>
                <p>5. Upload proof or paste a proof link, then submit.</p>
              </div>
            </SectionCard>
          </div>
        </div>

        <PublicFooter />
      </div>
    </div>
  );
}
