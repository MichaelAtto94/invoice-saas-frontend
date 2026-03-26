"use client";

import { useEffect, useMemo, useState } from "react";
import { Search, Users, Mail, Phone, MapPin, Plus } from "lucide-react";
import { api } from "@/lib/api";
import { ui } from "@/lib/ui";
import PageHeader from "@/components/ui/page-header";
import StatCard from "@/components/ui/stat-card";
import { ErrorAlert, SuccessAlert } from "@/components/ui/alert";
import { appToast } from "@/lib/toast";

type Client = {
  id: string;
  name: string;
  email?: string | null;
  phone?: string | null;
  address?: string | null;
  createdAt: string;
};

export default function ClientsPage() {
  const [clients, setClients] = useState<Client[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [query, setQuery] = useState("");

  const [form, setForm] = useState({
    name: "",
    email: "",
    phone: "",
    address: "",
  });

  const loadClients = async () => {
    try {
      setLoading(true);
      setError("");
      const res = await api.get("/clients");
      setClients(res.data);
    } catch (err: any) {
      appToast.error(err?.response?.data?.message || "Failed to load clients");
      appToast.error("Failed to load clients");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadClients();
  }, []);

  const filteredClients = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return clients;

    return clients.filter((client) =>
      [client.name, client.email, client.phone, client.address]
        .filter(Boolean)
        .some((value) => String(value).toLowerCase().includes(q)),
    );
  }, [clients, query]);

  const createClient = async (e: React.FormEvent) => {
    e.preventDefault();

    try {
      setSaving(true);
      setError("");
      setSuccess("");

      await api.post("/clients", {
        name: form.name,
        email: form.email || undefined,
        phone: form.phone || undefined,
        address: form.address || undefined,
      });

      appToast.success("Client created successfully.");
      setForm({
        name: "",
        email: "",
        phone: "",
        address: "",
      });

      await loadClients();
    } catch (err: any) {
      appToast.error(err?.response?.data?.message || "Failed to create client");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className={ui.pageWrap}>
      <PageHeader
        eyebrow="Client Management"
        title="Manage your customer base with clarity."
        description="Add clients, organize contacts, and keep a clean foundation for quotes, invoices, and payments."
      />

      {error ? <ErrorAlert>{error}</ErrorAlert> : null}
      {success ? <SuccessAlert>{success}</SuccessAlert> : null}

      <div className="grid gap-6 xl:grid-cols-[380px,1fr]">
        <div className={ui.card}>
          <div className="flex items-center gap-3">
            <div className="rounded-2xl bg-slate-100 p-3 dark:bg-slate-800">
              <Plus className="h-5 w-5 text-slate-700 dark:text-white" />
            </div>
            <div>
              <h2 className={ui.sectionTitle}>Add Client</h2>
              <p className={ui.sectionText}>
                Save customer information for billing.
              </p>
            </div>
          </div>

          <form onSubmit={createClient} className="mt-6 space-y-4">
            <div>
              <label className={ui.label}>Client Name</label>
              <input
                className={ui.input}
                placeholder="e.g. Zamtel"
                value={form.name}
                onChange={(e) =>
                  setForm((prev) => ({ ...prev, name: e.target.value }))
                }
              />
            </div>

            <div>
              <label className={ui.label}>Email</label>
              <input
                className={ui.input}
                placeholder="client@example.com"
                value={form.email}
                onChange={(e) =>
                  setForm((prev) => ({ ...prev, email: e.target.value }))
                }
              />
            </div>

            <div>
              <label className={ui.label}>Phone</label>
              <input
                className={ui.input}
                placeholder="0970000000"
                value={form.phone}
                onChange={(e) =>
                  setForm((prev) => ({ ...prev, phone: e.target.value }))
                }
              />
            </div>

            <div>
              <label className={ui.label}>Address</label>
              <textarea
                className={ui.textarea}
                placeholder="Lusaka, Zambia"
                value={form.address}
                onChange={(e) =>
                  setForm((prev) => ({ ...prev, address: e.target.value }))
                }
              />
            </div>

            <button
              type="submit"
              disabled={saving}
              className={`${ui.primaryButton} w-full`}
            >
              {saving ? "Saving..." : "Create Client"}
            </button>
          </form>
        </div>

        <div className="space-y-6">
          <div className="grid gap-4 md:grid-cols-3">
            <StatCard
              title="Total Clients"
              value={clients.length}
              icon={<Users className="h-5 w-5" />}
            />
            <StatCard
              title="With Email"
              value={clients.filter((c) => c.email).length}
              icon={<Mail className="h-5 w-5" />}
            />
            <StatCard
              title="With Phone"
              value={clients.filter((c) => c.phone).length}
              icon={<Phone className="h-5 w-5" />}
            />
          </div>

          <div className={ui.card}>
            <div className="mb-5 flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
              <div>
                <h2 className={ui.sectionTitle}>Client Directory</h2>
                <p className={ui.sectionText}>
                  Search and review customer records.
                </p>
              </div>

              <div className={`${ui.searchWrap} md:w-80`}>
                <Search className="h-4 w-4 text-[var(--text-muted)]" />
                <input
                  className={ui.searchInput}
                  placeholder="Search clients..."
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                />
              </div>
            </div>

            {loading ? (
              <div className="grid gap-4 md:grid-cols-2">
                {[...Array(4)].map((_, i) => (
                  <div
                    key={i}
                    className="h-44 animate-pulse rounded-3xl bg-slate-100 dark:bg-slate-900"
                  />
                ))}
              </div>
            ) : filteredClients.length === 0 ? (
              <p className={ui.muted}>No clients found.</p>
            ) : (
              <div className="grid gap-4 md:grid-cols-2">
                {filteredClients.map((client) => (
                  <div
                    key={client.id}
                    className="rounded-3xl border border-[var(--border-color)] bg-[var(--bg-card)] p-5 shadow-sm transition hover:shadow-md"
                  >
                    <div className="flex items-start justify-between gap-4">
                      <div>
                        <h3 className="text-lg font-semibold text-[var(--text-main)]">
                          {client.name}
                        </h3>
                        <p className="mt-1 text-xs uppercase tracking-wide text-[var(--text-muted)]">
                          Client record
                        </p>
                      </div>
                      <div className="rounded-2xl bg-slate-100 p-3 dark:bg-slate-800">
                        <Users className="h-5 w-5 text-slate-700 dark:text-white" />
                      </div>
                    </div>

                    <div className="mt-5 space-y-3 text-sm text-[var(--text-muted)]">
                      <div className="flex items-center gap-3">
                        <Mail className="h-4 w-4" />
                        <span>{client.email || "No email added"}</span>
                      </div>
                      <div className="flex items-center gap-3">
                        <Phone className="h-4 w-4" />
                        <span>{client.phone || "No phone added"}</span>
                      </div>
                      <div className="flex items-center gap-3">
                        <MapPin className="h-4 w-4" />
                        <span>{client.address || "No address added"}</span>
                      </div>
                    </div>

                    <div className="mt-5 border-t border-[var(--border-color)] pt-4 text-xs text-[var(--text-muted)]">
                      Added {new Date(client.createdAt).toLocaleDateString()}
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
