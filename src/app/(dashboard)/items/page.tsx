"use client";

import { useEffect, useMemo, useState } from "react";
import { Package, Plus, Search, Tag, Boxes } from "lucide-react";
import { api } from "@/lib/api";
import { ui } from "@/lib/ui";
import PageHeader from "@/components/ui/page-header";
import StatCard from "@/components/ui/stat-card";
import { ErrorAlert, SuccessAlert } from "@/components/ui/alert";
import { appToast } from "@/lib/toast";

type Item = {
  id: string;
  name: string;
  description?: string | null;
  price?: number | null;
  createdAt: string;
};

function formatMoney(amount: number, currency = "ZMW") {
  return new Intl.NumberFormat("en", {
    style: "currency",
    currency,
    minimumFractionDigits: 2,
  }).format((amount ?? 0) / 100);
}

export default function ItemsPage() {
  const [items, setItems] = useState<Item[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [query, setQuery] = useState("");

  const [form, setForm] = useState({
    name: "",
    description: "",
    price: "",
  });

  const loadItems = async () => {
    try {
      setLoading(true);
      setError("");
      const res = await api.get("/items");
      setItems(res.data);
    } catch (err: any) {
      appToast.error(err?.response?.data?.message || "Failed to load items");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadItems();
  }, []);

  const filteredItems = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return items;

    return items.filter((item) =>
      [item.name, item.description]
        .filter(Boolean)
        .some((value) => String(value).toLowerCase().includes(q)),
    );
  }, [items, query]);

  const createItem = async (e: React.FormEvent) => {
    e.preventDefault();

    try {
      setSaving(true);
      setError("");
      setSuccess("");

      await api.post("/items", {
        name: form.name,
        description: form.description || undefined,
        price: form.price ? Number(form.price) : undefined,
      });

      appToast.success("Item created successfully.");
      setForm({
        name: "",
        description: "",
        price: "",
      });

      await loadItems();
    } catch (err: any) {
      appToast.error(err?.response?.data?.message || "Failed to create item");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className={ui.pageWrap}>
      <PageHeader
        eyebrow="Items Catalog"
        title="Manage reusable products and services."
        description="Create saved items for invoices and quotes so billing becomes faster, cleaner, and more consistent."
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
              <h2 className={ui.sectionTitle}>Add Item</h2>
              <p className={ui.sectionText}>Create a reusable billing item.</p>
            </div>
          </div>

          <form onSubmit={createItem} className="mt-6 space-y-4">
            <div>
              <label className={ui.label}>Item Name</label>
              <input
                className={ui.input}
                placeholder="Website Design"
                value={form.name}
                onChange={(e) =>
                  setForm((prev) => ({ ...prev, name: e.target.value }))
                }
              />
            </div>

            <div>
              <label className={ui.label}>Description</label>
              <textarea
                className={ui.textarea}
                placeholder="Short service or product description"
                value={form.description}
                onChange={(e) =>
                  setForm((prev) => ({ ...prev, description: e.target.value }))
                }
              />
            </div>

            <div>
              <label className={ui.label}>Price</label>
              <input
                className={ui.input}
                type="number"
                placeholder="Amount in cents"
                value={form.price}
                onChange={(e) =>
                  setForm((prev) => ({ ...prev, price: e.target.value }))
                }
              />
            </div>

            <button
              type="submit"
              disabled={saving}
              className={`${ui.primaryButton} w-full`}
            >
              {saving ? "Saving..." : "Create Item"}
            </button>
          </form>
        </div>

        <div className="space-y-6">
          <div className="grid gap-4 md:grid-cols-3">
            <StatCard
              title="Total Items"
              value={items.length}
              icon={<Boxes className="h-5 w-5" />}
            />
            <StatCard
              title="Priced Items"
              value={items.filter((i) => (i.price ?? 0) > 0).length}
              icon={<Tag className="h-5 w-5" />}
            />
            <StatCard
              title="Catalog Ready"
              value={items.length > 0 ? "Yes" : "No"}
              icon={<Package className="h-5 w-5" />}
            />
          </div>

          <div className={ui.card}>
            <div className="mb-5 flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
              <div>
                <h2 className={ui.sectionTitle}>Saved Items</h2>
                <p className={ui.sectionText}>
                  Search and reuse items in your billing workflow.
                </p>
              </div>

              <div className={`${ui.searchWrap} md:w-80`}>
                <Search className="h-4 w-4 text-[var(--text-muted)]" />
                <input
                  className={ui.searchInput}
                  placeholder="Search items..."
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
                    className="h-36 animate-pulse rounded-3xl bg-slate-100 dark:bg-slate-900"
                  />
                ))}
              </div>
            ) : filteredItems.length === 0 ? (
              <p className={ui.muted}>No items found.</p>
            ) : (
              <div className="grid gap-4 md:grid-cols-2">
                {filteredItems.map((item) => (
                  <div
                    key={item.id}
                    className="rounded-3xl border border-[var(--border-color)] bg-[var(--bg-card)] p-5 shadow-sm"
                  >
                    <div className="flex items-start justify-between gap-4">
                      <div>
                        <h3 className="text-lg font-semibold text-[var(--text-main)]">
                          {item.name}
                        </h3>
                        <p className="mt-2 text-sm text-[var(--text-muted)]">
                          {item.description || "No description added"}
                        </p>
                      </div>

                      <div className="rounded-2xl bg-slate-100 p-3 dark:bg-slate-800">
                        <Package className="h-5 w-5 text-slate-700 dark:text-white" />
                      </div>
                    </div>

                    <div className="mt-5 flex items-center justify-between border-t border-[var(--border-color)] pt-4">
                      <span className="text-sm text-[var(--text-muted)]">
                        Added {new Date(item.createdAt).toLocaleDateString()}
                      </span>
                      <span className="text-sm font-semibold text-[var(--text-main)]">
                        {(item.price ?? 0) > 0
                          ? formatMoney(item.price ?? 0)
                          : "No price"}
                      </span>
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
