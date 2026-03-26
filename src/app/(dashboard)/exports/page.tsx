"use client";

import { useState } from "react";
import {
  Download,
  FileSpreadsheet,
  Receipt,
  Users,
  CreditCard,
} from "lucide-react";
import { ui } from "@/lib/ui";
import PageHeader from "@/components/ui/page-header";
import StatCard from "@/components/ui/stat-card";
import { ErrorAlert, SuccessAlert } from "@/components/ui/alert";

export default function ExportsPage() {
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [form, setForm] = useState({
    dateFrom: "",
    dateTo: "",
    format: "CSV",
  });

  const fakeExport = (name: string) => {
    setError("");
    setSuccess(
      `${name} export queued. Connect your backend export route next.`,
    );
  };

  return (
    <div className={ui.pageWrap}>
      <PageHeader
        eyebrow="Exports"
        title="Export your business data cleanly."
        description="Prepare invoice, receipt, client, and payment data for reporting, sharing, and offline analysis."
      />

      {error ? <ErrorAlert>{error}</ErrorAlert> : null}
      {success ? <SuccessAlert>{success}</SuccessAlert> : null}

      <div className="grid gap-4 md:grid-cols-4">
        <StatCard
          title="Invoices"
          value="Export"
          icon={<FileSpreadsheet className="h-5 w-5" />}
        />
        <StatCard
          title="Receipts"
          value="Export"
          icon={<Receipt className="h-5 w-5" />}
        />
        <StatCard
          title="Clients"
          value="Export"
          icon={<Users className="h-5 w-5" />}
        />
        <StatCard
          title="Payments"
          value="Export"
          icon={<CreditCard className="h-5 w-5" />}
        />
      </div>

      <div className="grid gap-6 xl:grid-cols-[360px,1fr]">
        <div className={ui.card}>
          <h2 className={ui.sectionTitle}>Export Filters</h2>
          <p className={ui.sectionText}>Set a date range and output format.</p>

          <div className="mt-6 space-y-4">
            <div>
              <label className={ui.label}>Date From</label>
              <input
                className={ui.input}
                type="date"
                value={form.dateFrom}
                onChange={(e) =>
                  setForm((prev) => ({ ...prev, dateFrom: e.target.value }))
                }
              />
            </div>

            <div>
              <label className={ui.label}>Date To</label>
              <input
                className={ui.input}
                type="date"
                value={form.dateTo}
                onChange={(e) =>
                  setForm((prev) => ({ ...prev, dateTo: e.target.value }))
                }
              />
            </div>

            <div>
              <label className={ui.label}>Format</label>
              <select
                className={ui.select}
                value={form.format}
                onChange={(e) =>
                  setForm((prev) => ({ ...prev, format: e.target.value }))
                }
              >
                <option value="CSV">CSV</option>
                <option value="XLSX">XLSX</option>
                <option value="PDF">PDF</option>
              </select>
            </div>
          </div>
        </div>

        <div className={ui.card}>
          <div className="mb-5">
            <h2 className={ui.sectionTitle}>Available Exports</h2>
            <p className={ui.sectionText}>
              Pick a dataset to export using your selected filters.
            </p>
          </div>

          <div className="grid gap-4 md:grid-cols-2">
            <ExportCard
              title="Invoices Export"
              text="Download invoice records for accounting and reporting."
              onClick={() => fakeExport("Invoices")}
            />
            <ExportCard
              title="Receipts Export"
              text="Download receipt history for payment tracking."
              onClick={() => fakeExport("Receipts")}
            />
            <ExportCard
              title="Clients Export"
              text="Download client contacts and account details."
              onClick={() => fakeExport("Clients")}
            />
            <ExportCard
              title="Payments Export"
              text="Download payment attempts and approval history."
              onClick={() => fakeExport("Payments")}
            />
          </div>

          <div className="mt-6 rounded-2xl border border-[var(--border-color)] bg-slate-50 p-4 text-sm text-[var(--text-muted)] dark:bg-slate-900">
            Current filter range:{" "}
            <span className="font-medium text-[var(--text-main)]">
              {form.dateFrom || "Any"} → {form.dateTo || "Any"}
            </span>{" "}
            • Format:{" "}
            <span className="font-medium text-[var(--text-main)]">
              {form.format}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}

function ExportCard({
  title,
  text,
  onClick,
}: {
  title: string;
  text: string;
  onClick: () => void;
}) {
  return (
    <div className="rounded-3xl border border-[var(--border-color)] bg-[var(--bg-card)] p-5 shadow-sm">
      <div className="flex items-center gap-3">
        <div className="rounded-2xl bg-slate-100 p-3 dark:bg-slate-800">
          <Download className="h-5 w-5 text-slate-700 dark:text-white" />
        </div>
        <div>
          <h3 className="text-lg font-semibold text-[var(--text-main)]">
            {title}
          </h3>
          <p className="mt-1 text-sm text-[var(--text-muted)]">{text}</p>
        </div>
      </div>

      <button onClick={onClick} className={`${ui.primaryButton} mt-5 w-full`}>
        <Download className="h-4 w-4" />
        Export
      </button>
    </div>
  );
}
