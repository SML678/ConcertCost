"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { ThemeSelector } from "@/components/ThemeSelector";

const NAV = [
  { href: "/dashboard", label: "Dashboard" },
  { href: "/add", label: "Add Concert" },
  { href: "/concerts", label: "My Concerts" },
];

export function AppShell({
  email,
  children,
}: {
  email: string;
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const router = useRouter();

  async function logout() {
    const supabase = createClient();
    await supabase.auth.signOut();
    router.push("/login");
    router.refresh();
  }

  return (
    <div className="min-h-screen bg-base-200">
      <header className="sticky top-0 z-30 border-b border-base-300 bg-base-100/95 backdrop-blur">
        <div className="mx-auto flex max-w-6xl flex-col gap-3 px-4 py-4 sm:px-6">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
            <div>
              <h1 className="text-2xl font-bold tracking-tight text-primary sm:text-3xl">
                Concert Cost Tracker
              </h1>
              <p className="mt-1 max-w-xl text-sm text-base-content/70">
                Track the true cost of every show and turn dollars into fun
                scores.
              </p>
            </div>
            <div className="flex flex-col items-stretch gap-2 sm:items-end">
              <ThemeSelector className="sm:w-44" />
              <div className="flex flex-wrap items-center gap-2">
                <span className="badge badge-outline badge-sm max-w-[14rem] truncate">
                  {email}
                </span>
                <button
                  type="button"
                  className="btn btn-ghost btn-sm"
                  onClick={logout}
                >
                  Log out
                </button>
              </div>
            </div>
          </div>
          <nav className="tabs tabs-boxed w-full bg-base-200 p-1 sm:w-auto">
            {NAV.map((item) => {
              const active = pathname === item.href;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`tab flex-1 sm:flex-none ${active ? "tab-active" : ""}`}
                >
                  {item.label}
                </Link>
              );
            })}
          </nav>
        </div>
      </header>
      <main className="mx-auto max-w-6xl px-4 py-6 sm:px-6 sm:py-8">
        {children}
      </main>
    </div>
  );
}
