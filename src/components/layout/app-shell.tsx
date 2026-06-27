"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Bandage, BookOpen, CalendarDays, Home, ShieldCheck } from "lucide-react";
import { cn } from "@/lib/utils";

const NAV_ITEMS = [
  { href: "/", label: "Сегодня", icon: Home },
  { href: "/apothecary", label: "Аптечка", icon: Bandage },
  { href: "/practices", label: "Практики", icon: BookOpen },
  { href: "/resilience", label: "Лист", icon: CalendarDays },
  { href: "/supports", label: "Банк", icon: ShieldCheck },
];

export function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();

  return (
    <div className="mx-auto flex min-h-full w-full max-w-lg flex-col px-5 pb-28 pt-8 sm:px-6">
      <header className="mb-8">
        <Link href="/" className="inline-flex items-center gap-2">
          <span className="flex size-8 items-center justify-center rounded-full bg-primary/10 text-sm font-medium text-primary">
            ○
          </span>
          <span className="text-lg font-medium tracking-tight text-foreground">
            Спокойный день
          </span>
        </Link>
      </header>

      <main className="flex-1">{children}</main>

      <nav className="fixed inset-x-0 bottom-0 z-20 border-t border-border/60 bg-background/95 backdrop-blur-sm">
        <div className="mx-auto flex max-w-lg items-center gap-1 overflow-x-auto px-2 py-2">
          {NAV_ITEMS.map(({ href, label, icon: Icon }) => {
            const isActive =
              href === "/"
                ? pathname === "/"
                : pathname === href || pathname.startsWith(`${href}/`);

            return (
              <Link
                key={href}
                href={href}
                className={cn(
                  "flex min-w-[72px] flex-1 flex-col items-center gap-1 rounded-lg px-1 py-2 text-[10px] transition-colors",
                  isActive
                    ? "text-primary"
                    : "text-muted-foreground hover:text-foreground"
                )}
              >
                <Icon className="size-5" strokeWidth={1.75} />
                <span>{label}</span>
              </Link>
            );
          })}
        </div>
      </nav>
    </div>
  );
}
