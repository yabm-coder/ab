"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Home, Compass, Shirt, Archive, User } from "lucide-react";
import { cn } from "@/lib/utils";

const ITEMS = [
  { href: "/", label: "Home", icon: Home },
  { href: "/discover", label: "Discover", icon: Compass },
  { href: "/build", label: "Build", icon: Shirt, prominent: true },
  { href: "/wardrobe", label: "Wardrobe", icon: Archive },
  { href: "/profile", label: "Profile", icon: User },
];

export function MobileNav() {
  const pathname = usePathname();

  return (
    <nav className="fixed inset-x-0 bottom-0 z-40 flex h-16 items-center justify-around border-t border-line bg-paper-raised lg:hidden">
      {ITEMS.map((item) => {
        const active = item.href === "/" ? pathname === "/" : pathname.startsWith(item.href);
        const Icon = item.icon;
        if (item.prominent) {
          return (
            <Link
              key={item.href}
              href={item.href}
              className="flex h-11 w-11 -translate-y-3 items-center justify-center rounded-full bg-ink text-paper shadow-[0_6px_16px_rgba(20,18,15,0.25)]"
            >
              <Icon size={18} strokeWidth={1.5} />
            </Link>
          );
        }
        return (
          <Link
            key={item.href}
            href={item.href}
            className={cn(
              "flex flex-col items-center gap-1 text-[10px] uppercase tracking-[0.08em]",
              active ? "text-ink" : "text-ink-faint"
            )}
          >
            <Icon size={18} strokeWidth={1.5} />
            {item.label}
          </Link>
        );
      })}
    </nav>
  );
}
