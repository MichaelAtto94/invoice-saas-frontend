"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard,
  Users,
  FileText,
  CreditCard,
  Receipt,
  WalletCards,
  Settings,
  UserCog,
  ScrollText,
  X,
} from "lucide-react";

const items = [
  { href: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { href: "/clients", label: "Clients", icon: Users },
  { href: "/quotes", label: "Quotes", icon: ScrollText },
  { href: "/invoices", label: "Invoices", icon: FileText },
  { href: "/payments", label: "Payments", icon: CreditCard },
  { href: "/receipts", label: "Receipts", icon: Receipt },
  { href: "/subscriptions", label: "Subscriptions", icon: WalletCards },
  { href: "/users", label: "Users", icon: UserCog },
  { href: "/settings", label: "Settings", icon: Settings },
];

type SidebarProps = {
  mobileOpen?: boolean;
  onClose?: () => void;
};

function SidebarContent({ onClose }: { onClose?: () => void }) {
  const pathname = usePathname();

  return (
    <>
      <div className="flex items-center justify-between border-b border-white/10 px-6 py-6">
        <div>
          <p className="text-xs font-medium uppercase tracking-[0.2em] text-slate-400">
            Cloud Motion
          </p>
          <h1 className="mt-2 text-2xl font-semibold text-white">
            Invoice SaaS
          </h1>
          <p className="mt-2 text-sm text-slate-400">
            Smart billing for modern teams
          </p>
        </div>

        <button
          onClick={onClose}
          className="rounded-xl p-2 text-slate-400 hover:bg-[var(--bg-main)]/10 hover:text-white lg:hidden"
        >
          <X className="h-5 w-5" />
        </button>
      </div>

      <nav className="flex-1 space-y-2 px-4 py-6">
        {items.map((item) => {
          const Icon = item.icon;
          const active = pathname === item.href;

          return (
            <Link
              key={item.href}
              href={item.href}
              onClick={onClose}
              className={`flex items-center gap-3 rounded-2xl px-4 py-3 text-sm font-medium transition ${
                active
                  ? "bg-[var(--bg-main)] text-slate-950 shadow-sm"
                  : "text-slate-300 hover:bg-[var(--bg-main)]/10 hover:text-white"
              }`}
            >
              <Icon className="h-4 w-4" />
              <span>{item.label}</span>
            </Link>
          );
        })}
      </nav>

      <div className="border-t border-white/10 px-6 py-5">
        <div className="rounded-2xl bg-[var(--bg-main)]/5 p-4">
          <p className="text-xs uppercase tracking-wide text-slate-400">
            Workspace
          </p>
          <p className="mt-2 text-sm text-slate-200">
            Professional invoicing, payments, receipts, and subscriptions.
          </p>
        </div>
      </div>
    </>
  );
}

export default function Sidebar({ mobileOpen = false, onClose }: SidebarProps) {
  return (
    <>
      <aside className="hidden w-72 shrink-0 bg-slate-950 text-white lg:flex lg:flex-col">
        <SidebarContent />
      </aside>

      <div
        className={`fixed inset-0 z-40 bg-slate-950/50 transition lg:hidden ${
          mobileOpen
            ? "pointer-events-auto opacity-100"
            : "pointer-events-none opacity-0"
        }`}
        onClick={onClose}
      />

      <aside
        className={`fixed inset-y-0 left-0 z-50 flex w-80 max-w-[86vw] flex-col bg-slate-950 text-white shadow-2xl transition-transform duration-300 lg:hidden ${
          mobileOpen ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        <SidebarContent onClose={onClose} />
      </aside>
    </>
  );
}
