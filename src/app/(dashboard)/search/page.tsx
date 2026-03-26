"use client";

import { useEffect, useMemo, useState } from "react";
import { useSearchParams } from "next/navigation";
import {
  Search,
  Users,
  FileText,
  Receipt,
  CreditCard,
  ScrollText,
  UserCog,
} from "lucide-react";
import { api } from "@/lib/api";
import { ui } from "@/lib/ui";
import PageHeader from "@/components/ui/page-header";
import { ErrorAlert } from "@/components/ui/alert";
import { appToast } from "@/lib/toast";

type SearchResults = {
  clients?: Array<{ id: string; name: string; email?: string | null }>;
  invoices?: Array<{ id: string; number: string; status: string }>;
  receipts?: Array<{ id: string; number: string; amount: number }>;
  payments?: Array<{
    id: string;
    status: string;
    amount: number;
    channel: string;
  }>;
  quotes?: Array<{ id: string; number: string; status: string }>;
  users?: Array<{ id: string; fullName: string; email: string; role: string }>;
};

function formatMoney(amount: number, currency = "ZMW") {
  return new Intl.NumberFormat("en", {
    style: "currency",
    currency,
    minimumFractionDigits: 2,
  }).format((amount ?? 0) / 100);
}

export default function SearchPage() {
  const searchParams = useSearchParams();
  const initialQuery = searchParams.get("q") || "";

  const [query, setQuery] = useState(initialQuery);
  const [results, setResults] = useState<SearchResults>({});
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const runSearch = async (q: string) => {
    if (!q.trim()) {
      setResults({});
      return;
    }

    try {
      setLoading(true);
      setError("");

      const [
        clientsRes,
        invoicesRes,
        receiptsRes,
        paymentsRes,
        quotesRes,
        usersRes,
      ] = await Promise.allSettled([
        api.get("/clients"),
        api.get("/invoices"),
        api.get("/receipts"),
        api.get("/payments/pending"),
        api.get("/quotes"),
        api.get("/users"),
      ]);

      const needle = q.trim().toLowerCase();

      const clients =
        clientsRes.status === "fulfilled"
          ? clientsRes.value.data.filter((x: any) =>
              [x.name, x.email]
                .filter(Boolean)
                .some((v: any) => String(v).toLowerCase().includes(needle)),
            )
          : [];

      const invoices =
        invoicesRes.status === "fulfilled"
          ? invoicesRes.value.data.filter((x: any) =>
              [x.number, x.status, x.client?.name]
                .filter(Boolean)
                .some((v: any) => String(v).toLowerCase().includes(needle)),
            )
          : [];

      const receipts =
        receiptsRes.status === "fulfilled"
          ? receiptsRes.value.data.filter((x: any) =>
              [x.number, x.reference, x.method, x.invoice?.number]
                .filter(Boolean)
                .some((v: any) => String(v).toLowerCase().includes(needle)),
            )
          : [];

      const payments =
        paymentsRes.status === "fulfilled"
          ? paymentsRes.value.data.filter((x: any) =>
              [
                x.status,
                x.channel,
                x.reference,
                x.invoice?.number,
                x.client?.name,
              ]
                .filter(Boolean)
                .some((v: any) => String(v).toLowerCase().includes(needle)),
            )
          : [];

      const quotes =
        quotesRes.status === "fulfilled"
          ? quotesRes.value.data.filter((x: any) =>
              [x.number, x.status, x.client?.name]
                .filter(Boolean)
                .some((v: any) => String(v).toLowerCase().includes(needle)),
            )
          : [];

      const users =
        usersRes.status === "fulfilled"
          ? usersRes.value.data.filter((x: any) =>
              [x.fullName, x.email, x.role]
                .filter(Boolean)
                .some((v: any) => String(v).toLowerCase().includes(needle)),
            )
          : [];

      setResults({ clients, invoices, receipts, payments, quotes, users });
    } catch (err: any) {
      appToast.error(err?.response?.data?.message || "Failed to search");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (initialQuery) {
      runSearch(initialQuery);
    }
  }, [initialQuery]);

  const totalResults = useMemo(() => {
    return (
      (results.clients?.length || 0) +
      (results.invoices?.length || 0) +
      (results.receipts?.length || 0) +
      (results.payments?.length || 0) +
      (results.quotes?.length || 0) +
      (results.users?.length || 0)
    );
  }, [results]);

  const onSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    runSearch(query);
  };

  return (
    <div className={ui.pageWrap}>
      <PageHeader
        eyebrow="Global Search"
        title="Find records across your workspace."
        description="Search clients, invoices, receipts, payments, quotes, and users from one place."
      />

      {error ? <ErrorAlert>{error}</ErrorAlert> : null}

      <div className={ui.card}>
        <form onSubmit={onSubmit} className="flex flex-col gap-3 md:flex-row">
          <div className="flex-1">
            <div className={ui.searchWrap}>
              <Search className="h-4 w-4 text-[var(--text-muted)]" />
              <input
                className={ui.searchInput}
                placeholder="Search anything..."
                value={query}
                onChange={(e) => setQuery(e.target.value)}
              />
            </div>
          </div>

          <button type="submit" className={ui.primaryButton}>
            Search
          </button>
        </form>

        <div className="mt-4 text-sm text-[var(--text-muted)]">
          {loading ? "Searching..." : `Results found: ${totalResults}`}
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <ResultCard
          title="Clients"
          icon={<Users className="h-5 w-5 text-slate-700 dark:text-white" />}
          items={results.clients}
          renderItem={(item: any) => (
            <>
              <p className="font-medium text-[var(--text-main)]">{item.name}</p>
              <p className="text-sm text-[var(--text-muted)]">
                {item.email || "—"}
              </p>
            </>
          )}
        />

        <ResultCard
          title="Invoices"
          icon={<FileText className="h-5 w-5 text-slate-700 dark:text-white" />}
          items={results.invoices}
          renderItem={(item: any) => (
            <>
              <p className="font-medium text-[var(--text-main)]">
                {item.number}
              </p>
              <p className="text-sm text-[var(--text-muted)]">{item.status}</p>
            </>
          )}
        />

        <ResultCard
          title="Receipts"
          icon={<Receipt className="h-5 w-5 text-slate-700 dark:text-white" />}
          items={results.receipts}
          renderItem={(item: any) => (
            <>
              <p className="font-medium text-[var(--text-main)]">
                {item.number}
              </p>
              <p className="text-sm text-[var(--text-muted)]">
                {formatMoney(item.amount)}
              </p>
            </>
          )}
        />

        <ResultCard
          title="Payments"
          icon={
            <CreditCard className="h-5 w-5 text-slate-700 dark:text-white" />
          }
          items={results.payments}
          renderItem={(item: any) => (
            <>
              <p className="font-medium text-[var(--text-main)]">
                {item.channel} • {item.status}
              </p>
              <p className="text-sm text-[var(--text-muted)]">
                {formatMoney(item.amount)}
              </p>
            </>
          )}
        />

        <ResultCard
          title="Quotes"
          icon={
            <ScrollText className="h-5 w-5 text-slate-700 dark:text-white" />
          }
          items={results.quotes}
          renderItem={(item: any) => (
            <>
              <p className="font-medium text-[var(--text-main)]">
                {item.number}
              </p>
              <p className="text-sm text-[var(--text-muted)]">{item.status}</p>
            </>
          )}
        />

        <ResultCard
          title="Users"
          icon={<UserCog className="h-5 w-5 text-slate-700 dark:text-white" />}
          items={results.users}
          renderItem={(item: any) => (
            <>
              <p className="font-medium text-[var(--text-main)]">
                {item.fullName}
              </p>
              <p className="text-sm text-[var(--text-muted)]">
                {item.email} • {item.role}
              </p>
            </>
          )}
        />
      </div>
    </div>
  );
}

function ResultCard({
  title,
  icon,
  items,
  renderItem,
}: {
  title: string;
  icon: React.ReactNode;
  items?: any[];
  renderItem: (item: any) => React.ReactNode;
}) {
  return (
    <div className={ui.card}>
      <div className="mb-5 flex items-center gap-3">
        <div className="rounded-2xl bg-slate-100 p-3 dark:bg-slate-800">
          {icon}
        </div>
        <div>
          <h2 className={ui.sectionTitle}>{title}</h2>
          <p className={ui.sectionText}>Matching records</p>
        </div>
      </div>

      {!items || items.length === 0 ? (
        <p className={ui.muted}>No matches.</p>
      ) : (
        <div className="space-y-3">
          {items.slice(0, 8).map((item, index) => (
            <div
              key={item.id || index}
              className="rounded-2xl border border-[var(--border-color)] bg-slate-50 p-4 dark:bg-slate-900"
            >
              {renderItem(item)}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
