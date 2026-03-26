"use client";

import { useEffect, useMemo, useState } from "react";
import { Search, UserCog, Mail, Shield, Plus } from "lucide-react";
import { api } from "@/lib/api";
import { ui } from "@/lib/ui";
import PageHeader from "@/components/ui/page-header";
import StatCard from "@/components/ui/stat-card";
import { ErrorAlert, SuccessAlert } from "@/components/ui/alert";

type AppUser = {
  id: string;
  fullName: string;
  email: string;
  role: string;
  isActive?: boolean;
  createdAt: string;
  tenant?: {
    id: string;
    name: string;
  } | null;
};

export default function UsersPage() {
  const [users, setUsers] = useState<AppUser[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [query, setQuery] = useState("");

  const [form, setForm] = useState({
    fullName: "",
    email: "",
    password: "",
    role: "STAFF",
  });

  const loadUsers = async () => {
    try {
      setLoading(true);
      setError("");
      const res = await api.get("/users");
      setUsers(res.data);
    } catch (err: any) {
      setError(err?.response?.data?.message || "Failed to load users");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadUsers();
  }, []);

  const filteredUsers = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return users;

    return users.filter((user) =>
      [user.fullName, user.email, user.role, user.tenant?.name]
        .filter(Boolean)
        .some((value) => String(value).toLowerCase().includes(q)),
    );
  }, [users, query]);

  const createUser = async (e: React.FormEvent) => {
    e.preventDefault();

    try {
      setSaving(true);
      setError("");
      setSuccess("");

      await api.post("/users", form);

      setSuccess("User created successfully.");
      setForm({
        fullName: "",
        email: "",
        password: "",
        role: "STAFF",
      });

      await loadUsers();
    } catch (err: any) {
      setError(err?.response?.data?.message || "Failed to create user");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className={ui.pageWrap}>
      <PageHeader
        eyebrow="User Management"
        title="Manage team access with confidence."
        description="Create internal users, assign roles, and keep your workspace secure and organized."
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
              <h2 className={ui.sectionTitle}>Add User</h2>
              <p className={ui.sectionText}>
                Invite a team member to the workspace.
              </p>
            </div>
          </div>

          <form onSubmit={createUser} className="mt-6 space-y-4">
            <div>
              <label className={ui.label}>Full Name</label>
              <input
                className={ui.input}
                value={form.fullName}
                onChange={(e) =>
                  setForm((prev) => ({ ...prev, fullName: e.target.value }))
                }
                placeholder="John Doe"
              />
            </div>

            <div>
              <label className={ui.label}>Email</label>
              <input
                className={ui.input}
                value={form.email}
                onChange={(e) =>
                  setForm((prev) => ({ ...prev, email: e.target.value }))
                }
                placeholder="john@example.com"
              />
            </div>

            <div>
              <label className={ui.label}>Password</label>
              <input
                type="password"
                className={ui.input}
                value={form.password}
                onChange={(e) =>
                  setForm((prev) => ({ ...prev, password: e.target.value }))
                }
                placeholder="Enter password"
              />
            </div>

            <div>
              <label className={ui.label}>Role</label>
              <select
                className={ui.select}
                value={form.role}
                onChange={(e) =>
                  setForm((prev) => ({ ...prev, role: e.target.value }))
                }
              >
                <option value="STAFF">STAFF</option>
                <option value="ADMIN">ADMIN</option>
                <option value="OWNER">OWNER</option>
              </select>
            </div>

            <button
              type="submit"
              disabled={saving}
              className={`${ui.primaryButton} w-full`}
            >
              {saving ? "Saving..." : "Create User"}
            </button>
          </form>
        </div>

        <div className="space-y-6">
          <div className="grid gap-4 md:grid-cols-3">
            <StatCard
              title="Total Users"
              value={users.length}
              icon={<UserCog className="h-5 w-5" />}
            />
            <StatCard
              title="Admins"
              value={users.filter((u) => u.role === "ADMIN").length}
              icon={<Shield className="h-5 w-5" />}
            />
            <StatCard
              title="Owners"
              value={users.filter((u) => u.role === "OWNER").length}
              icon={<Mail className="h-5 w-5" />}
            />
          </div>

          <div className={ui.card}>
            <div className="mb-5 flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
              <div>
                <h2 className={ui.sectionTitle}>Workspace Users</h2>
                <p className={ui.sectionText}>
                  Review team members and access roles.
                </p>
              </div>

              <div className={`${ui.searchWrap} md:w-80`}>
                <Search className="h-4 w-4 text-[var(--text-muted)]" />
                <input
                  className={ui.searchInput}
                  placeholder="Search users..."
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
                    className="h-40 animate-pulse rounded-3xl bg-slate-100 dark:bg-slate-900"
                  />
                ))}
              </div>
            ) : filteredUsers.length === 0 ? (
              <p className={ui.muted}>No users found.</p>
            ) : (
              <div className="grid gap-4 md:grid-cols-2">
                {filteredUsers.map((user) => (
                  <div
                    key={user.id}
                    className="rounded-3xl border border-[var(--border-color)] bg-[var(--bg-card)] p-5 shadow-sm"
                  >
                    <div className="flex items-start justify-between gap-4">
                      <div>
                        <h3 className="text-lg font-semibold text-[var(--text-main)]">
                          {user.fullName}
                        </h3>
                        <p className="mt-1 text-sm text-[var(--text-muted)]">
                          {user.email}
                        </p>
                      </div>

                      <div className="rounded-2xl bg-slate-100 p-3 dark:bg-slate-800">
                        <UserCog className="h-5 w-5 text-slate-700 dark:text-white" />
                      </div>
                    </div>

                    <div className="mt-5 flex flex-wrap gap-2">
                      <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-medium text-slate-700 dark:bg-slate-800 dark:text-slate-300">
                        {String(user.role)}
                      </span>

                      <span
                        className={`rounded-full px-3 py-1 text-xs font-medium ${
                          user.isActive === false
                            ? "bg-red-100 text-red-700 dark:bg-red-950/40 dark:text-red-300"
                            : "bg-emerald-100 text-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-300"
                        }`}
                      >
                        {user.isActive === false ? "Inactive" : "Active"}
                      </span>

                      {user.tenant?.name ? (
                        <span className="rounded-full bg-blue-100 px-3 py-1 text-xs font-medium text-blue-700 dark:bg-blue-950/40 dark:text-blue-300">
                          {user.tenant.name}
                        </span>
                      ) : null}
                    </div>

                    <div className="mt-5 border-t border-[var(--border-color)] pt-4 text-xs text-[var(--text-muted)]">
                      Added {new Date(user.createdAt).toLocaleDateString()}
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
