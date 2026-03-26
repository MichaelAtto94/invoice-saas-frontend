"use client";

import { useState } from "react";
import Sidebar from "@/components/sidebar";
import Topbar from "@/components/topbar";

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <div className="min-h-screen bg-[var(--bg-main)]">
      <div className="flex min-h-screen">
        <Sidebar mobileOpen={mobileOpen} onClose={() => setMobileOpen(false)} />

        <div className="min-w-0 flex-1">
          <Topbar onOpenSidebar={() => setMobileOpen(true)} />
          <main className="min-h-[calc(100vh-80px)] bg-[var(--bg-main)] p-4 sm:p-6">
            {children}
          </main>
        </div>
      </div>
    </div>
  );
}
