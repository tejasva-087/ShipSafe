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

function SidebarContent({
  pathname,
  activeUser,
  onClose,
  onSignOut,
  signingOut,
}) {
  return (
    <div className="flex h-full flex-col justify-between p-5">
      <div>
        <div className="flex items-center justify-between border-b border-border pb-4">
          <Link
            href="/dashboard"
            onClick={onClose}
            className="flex items-center gap-2.5"
          >
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary text-white">
              <ShieldCheck className="h-4 w-4" />
            </div>
            <div>
              <div className="text-sm font-bold tracking-tight text-text">
                Ship Safe
              </div>
              <div className="font-mono text-[10.5px] text-text-muted">
                COD RTO Advisory
              </div>
            </div>
          </Link>

          {onClose && (
            <button
              type="button"
              onClick={onClose}
              aria-label="Close menu"
              className="rounded-lg p-1.5 text-text-muted transition hover:bg-surface-muted hover:text-text lg:hidden"
            >
              <X className="h-4 w-4" />
            </button>
          )}
        </div>

        <nav aria-label="Dashboard navigation" className="mt-5 space-y-1">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const isActive =
              item.href === "/dashboard"
                ? pathname === "/dashboard"
                : pathname === item.href ||
                  pathname.startsWith(`${item.href}/`);

            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={onClose}
                aria-current={isActive ? "page" : undefined}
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
          onClick={onSignOut}
          disabled={signingOut}
          className="flex w-full items-center justify-center gap-1.5 rounded-lg border border-border bg-surface px-3 py-2 text-xs font-semibold text-text-muted transition hover:border-danger/40 hover:text-danger disabled:opacity-60"
        >
          <LogOut className="h-3.5 w-3.5" />
          {signingOut ? "Signing out..." : "Sign out"}
        </button>
      </div>
    </div>
  );
}

export default function DashboardShell({ children, initialUser = null }) {
  const pathname = usePathname();
  const router = useRouter();
  const { data: session, isPending } = authClient.useSession();
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [signingOut, setSigningOut] = useState(false);

  const activeUser = session?.user ?? initialUser ?? null;

  useEffect(() => {
    if (!isPending && !session?.user && !initialUser) {
      router.replace("/signin");
    }
  }, [isPending, session, initialUser, router]);

  useEffect(() => {
    if (!drawerOpen) return;
    const handleKeyDown = (event) => {
      if (event.key === "Escape") {
        setDrawerOpen(false);
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [drawerOpen]);

  if (isPending && !initialUser) {
    return null;
  }

  if (!isPending && !session?.user && !initialUser) {
    return null;
  }

  const handleSignOut = async () => {
    setSigningOut(true);
    try {
      await authClient.signOut({
        fetchOptions: {
          onSuccess: () => {
            setDrawerOpen(false);
            router.replace("/signin");
            router.refresh();
          },
        },
      });
    } finally {
      setSigningOut(false);
    }
  };

  const closeDrawer = () => setDrawerOpen(false);

  return (
    <div className="min-h-screen bg-surface text-text antialiased">
      <header className="sticky top-0 z-30 flex h-14 items-center justify-between border-b border-border bg-surface/90 px-4 backdrop-blur-md lg:hidden">
        <Link href="/dashboard" className="flex items-center gap-2">
          <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-primary text-white">
            <ShieldCheck className="h-4 w-4" />
          </div>
          <span className="text-sm font-bold tracking-tight">Ship Safe</span>
        </Link>

        <button
          type="button"
          onClick={() => setDrawerOpen(true)}
          aria-label="Open menu"
          aria-expanded={drawerOpen}
          className="inline-flex items-center gap-1.5 rounded-lg border border-border bg-surface px-2.5 py-1.5 text-xs font-semibold text-text transition hover:bg-surface-muted"
        >
          <Menu className="h-4 w-4" />
          Menu
        </button>
      </header>

      {drawerOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Dashboard menu"
          className="fixed inset-0 z-50 flex justify-start lg:hidden"
        >
          <button
            type="button"
            aria-label="Dismiss menu"
            onClick={closeDrawer}
            className="fixed inset-0 bg-black/40 backdrop-blur-2xs"
          />
          <aside className="relative z-10 h-full w-72 max-w-[85vw] border-r border-border bg-surface shadow-xl">
            <SidebarContent
              pathname={pathname}
              activeUser={activeUser}
              onClose={closeDrawer}
              onSignOut={handleSignOut}
              signingOut={signingOut}
            />
          </aside>
        </div>
      )}

      <div className="mx-auto grid min-h-screen max-w-[1600px] grid-cols-1 lg:grid-cols-[16rem_minmax(0,1fr)]">
        <aside className="hidden border-r border-border bg-surface-muted/30 lg:col-start-1 lg:row-start-1 lg:block">
          <div className="sticky top-0 h-screen">
            <SidebarContent
              pathname={pathname}
              activeUser={activeUser}
              onClose={null}
              onSignOut={handleSignOut}
              signingOut={signingOut}
            />
          </div>
        </aside>

        <main className="min-w-0 px-4 py-6 sm:px-6 lg:col-start-2 lg:row-start-1 lg:px-8 lg:py-8">
          {children}
        </main>
      </div>
    </div>
  );
}
