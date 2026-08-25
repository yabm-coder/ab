"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard,
  FilePlus2,
  FileText,
  Clock,
  Users,
  Settings,
  CreditCard,
} from "lucide-react";
import { cn } from "@/lib/utils";

const navItems = [
  { href: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { href: "/aanvragen/nieuw", label: "Nieuwe aanvraag", icon: FilePlus2 },
  { href: "/offertes", label: "Offertes", icon: FileText },
  { href: "/follow-ups", label: "Follow-ups", icon: Clock },
  { href: "/klanten", label: "Klanten", icon: Users },
];

const bottomNavItems = [
  { href: "/instellingen", label: "Instellingen", icon: Settings },
  { href: "/abonnement", label: "Abonnement", icon: CreditCard },
];

function NavLink({
  href,
  label,
  icon: Icon,
  active,
}: {
  href: string;
  label: string;
  icon: typeof LayoutDashboard;
  active: boolean;
}) {
  return (
    <Link
      href={href}
      className={cn(
        "flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-colors",
        active
          ? "bg-brand-50 text-brand-700"
          : "text-slate-600 hover:bg-slate-100 hover:text-slate-900"
      )}
    >
      <Icon className="h-4.5 w-4.5" strokeWidth={2} />
      {label}
    </Link>
  );
}

export function SidebarNav() {
  const pathname = usePathname();

  return (
    <nav className="flex h-full flex-col justify-between">
      <div className="space-y-1">
        {navItems.map((item) => (
          <NavLink key={item.href} {...item} active={pathname.startsWith(item.href)} />
        ))}
      </div>
      <div className="space-y-1 border-t border-slate-100 pt-3">
        {bottomNavItems.map((item) => (
          <NavLink key={item.href} {...item} active={pathname.startsWith(item.href)} />
        ))}
      </div>
    </nav>
  );
}
