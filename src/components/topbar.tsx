"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { Bell, Search, Menu } from "lucide-react";
import { useAuthStore } from "@/store/auth-store";
import ThemeToggle from "@/components/theme-toggle";

type TopbarProps = {
  onOpenSidebar?: () => void;
};

export default function Topbar({ onOpenSidebar }: TopbarProps) {
  const router = useRouter();
  const { user, tenant, logout } = useAuthStore();
  const [search, setSearch] = useState("");

  const submitSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (!search.trim()) return;
    router.push(`/search?q=${encodeURIComponent(search.trim())}`);
  };

  return (
    <header className="sticky top-0 z-20 border-b border-[var(--border-color)] bg-[var(--bg-main)]/90 backdrop-blur">
      <div className="flex items-center justify-between gap-3 px-4 py-4 sm:px-6">
        <div className="flex min-w-0 items-center gap-3">
          <button
            onClick={onOpenSidebar}
            className="rounded-2xl border border-[var(--border-color)] bg-[var(--bg-card)] p-3 text-[var(--text-main)] lg:hidden"
          >
            <Menu className="h-5 w-5" />
          </button>

          <div className="min-w-0">
            <p className="truncate text-sm font-medium text-[var(--text-muted)]">
              {tenant?.name || "Workspace"}
            </p>
            <h2 className="truncate text-xl font-semibold tracking-tight text-[var(--text-main)] sm:text-2xl">
              Welcome back
              {user?.fullName ? `, ${user.fullName.split(" ")[0]}` : ""}
            </h2>
          </div>
        </div>

        <div className="flex items-center gap-2 sm:gap-3">
          <form
            onSubmit={submitSearch}
            className="hidden items-center gap-2 rounded-2xl border border-[var(--border-color)] bg-[var(--bg-card)] px-3 py-2 md:flex"
          >
            <Search className="h-4 w-4 text-[var(--text-muted)]" />
            <input
              className="w-48 bg-transparent text-sm text-[var(--text-main)] outline-none placeholder:text-[var(--text-muted)]"
              placeholder="Search..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </form>

          <ThemeToggle />

          <button
            onClick={() => router.push("/notifications")}
            className="rounded-2xl border border-[var(--border-color)] bg-[var(--bg-card)] p-3 text-[var(--text-main)] transition hover:bg-slate-50 dark:hover:bg-slate-900"
          >
            <Bell className="h-4 w-4" />
          </button>

          <button
            onClick={() => {
              logout();
              router.push("/login");
            }}
            className="rounded-2xl bg-slate-950 px-3 py-3 text-sm font-semibold text-white transition hover:bg-slate-800 dark:bg-white dark:text-slate-950 dark:hover:bg-slate-200 sm:px-4"
          >
            Logout
          </button>
        </div>
      </div>
    </header>
  );
}
