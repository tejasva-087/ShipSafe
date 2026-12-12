"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { authClient } from "@/app/_lib/authClient";
import {
  ShieldCheck,
  LayoutDashboard,
  KeyRound,
  FileSpreadsheet,
  LogOut,
  Menu,
  X,
} from "lucide-react";

const NAV_ITEMS = [
  { href: "/dashboard", label: "Overview & Orders", icon: LayoutDashboard },
  { href: "/dashboard/keys", label: "API Keys", icon: KeyRound },
  {
    href: "/dashboard/calibration",
    label: "CSV Calibration",
    icon: FileSpreadsheet,
  },
];

export default function DashboardShell({ children, initialUser }) {
  const pathname = usePathname();
  const router = useRouter();
  const { data: session, isPending } = authClient.useSession();
  const [drawerOpen, setDrawerOpen] = useState(false);

  const activeUser = session?.user ?? initialUser ?? null;

  useEffect(() => {
    if (!isPending && !session?.user) {
      router.replace("/signin");
    }
  }, [isPending, session, router]);

  if (isPending && !initialUser) {
    return null;
  }

  if (!isPending && !session?.user) {
    return null;
  }

  const handleSignOut = async () => {
    await authClient.signOut({
      fetchOptions: {
        onSuccess: () => {
          router.replace("/signin");
          router.refresh();
        },
      },
    });
  };

  const renderMenu = (closeFn) => (
    <div className="flex h-full flex-col justify-between p-5">
      <div>
        <div className="flex items-center justify-between border-b border-border pb-4">
          <Link
            href="/dashboard"
            onClick={closeFn}
            className="flex items-center gap-2.5"
          >
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary text-white">
              <ShieldCheck className="h-4 w-4" />
            </div>
            <div>
              <div className="text-sm font-bold tracking-tight text-text">
                DispatchGate
              </div>
              <div className="font-mono text-[10.5px] text-text-muted">
                COD RTO Advisory
              </div>
            </div>
          </Link>

          {closeFn && (
            <button
              type="button"
              onClick={closeFn}
              aria-label="Close menu"
              className="rounded-lg p-1.5 text-text-muted hover:bg-surface-muted hover:text-text lg:hidden"
            >
              <X className="h-4 w-4" />
            </button>
          )}
        </div>

        <nav className="mt-5 space-y-1">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const isActive = pathname === item.href;
            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={closeFn}
                className={`flex items-center gap-2.5 rounded-lg px-3 py-2 text-xs font-semibold transition ${
                  isActive
                    ? "bg-primary/10 text-primary"
                    : "text-text-muted hover:bg-surface-muted hover:text-text"
                }`}
              >
                <Icon className="h-4 w-4 shrink-0" />
                <span>{item.label}</span>
              </Link>
            );
          })}
        </nav>
      </div>

      <div className="border-t border-border pt-4">
        <div className="mb-3 rounded-lg bg-surface-muted/70 px-3 py-2">
          <div className="truncate text-xs font-semibold text-text">
            {activeUser?.name || "Workspace Operator"}
          </div>
          <div className="truncate font-mono text-[10.5px] text-text-muted">
            {activeUser?.email || ""}
          </div>
        </div>

        <button
          type="button"
          onClick={handleSignOut}
          className="flex w-full items-center justify-center gap-1.5 rounded-lg border border-border bg-surface px-3 py-2 text-xs font-semibold text-text-muted transition hover:border-danger/40 hover:text-danger"
        >
          <LogOut className="h-3.5 w-3.5" />
          Sign out
        </button>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-surface text-text antialiased">
      {/* Mobile / Tablet Top Bar */}
      <header className="sticky top-0 z-30 flex h-14 items-center justify-between border-b border-border bg-surface/90 px-4 backdrop-blur-md lg:hidden">
        <Link href="/dashboard" className="flex items-center gap-2">
          <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-primary text-white">
            <ShieldCheck className="h-4 w-4" />
          </div>
          <span className="text-sm font-bold tracking-tight">DispatchGate</span>
        </Link>

        <button
          type="button"
          onClick={() => setDrawerOpen(true)}
          aria-label="Open menu"
          className="inline-flex items-center gap-1.5 rounded-lg border border-border bg-surface px-2.5 py-1.5 text-xs font-semibold text-text hover:bg-surface-muted"
        >
          <Menu className="h-4 w-4" />
          Menu
        </button>
      </header>

      {/* Mobile Drawer (Slides from Left) */}
      {drawerOpen && (
        <div className="fixed inset-0 z-50 flex justify-start lg:hidden">
          <div
            onClick={() => setDrawerOpen(false)}
            className="fixed inset-0 bg-black/40 backdrop-blur-2xs"
          />
          <aside className="relative z-10 h-full w-72 max-w-[85vw] border-r border-border bg-surface shadow-xl">
            {renderMenu(() => setDrawerOpen(false))}
          </aside>
        </div>
      )}

      {/* Desktop Layout: Menu (Left) + Main Content (Right) */}
      <div className="mx-auto grid min-h-screen max-w-[1600px] grid-cols-1 lg:grid-cols-[16rem_minmax(0,1fr)]">
        <aside className="hidden border-r border-border bg-surface-muted/30 lg:col-start-1 lg:row-start-1 lg:block">
          <div className="sticky top-0 h-screen">{renderMenu(null)}</div>
        </aside>

        <main className="min-w-0 px-4 py-6 sm:px-6 lg:col-start-2 lg:row-start-1 lg:px-8 lg:py-8">
          {children}
        </main>
      </div>
    </div>
  );
}
