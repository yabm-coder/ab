"use client";

import { useState } from "react";
import { signOut } from "next-auth/react";
import { Menu, LogOut } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { MobileSidebar } from "@/components/dashboard/sidebar";
import { PLAN_LABELS } from "@/lib/constants";
import { gradientFor, initials } from "@/lib/utils";
import type { PlanTier } from "@prisma/client";

export function Topbar({ name, plan }: { name: string; plan: PlanTier }) {
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <>
      <header className="sticky top-0 z-30 flex h-16 items-center justify-between border-b border-slate-200 bg-white/90 px-4 backdrop-blur-md sm:px-6">
        <div className="flex items-center gap-3">
          <button
            onClick={() => setMobileOpen(true)}
            aria-label="Menu"
            className="flex h-9 w-9 items-center justify-center rounded-lg text-slate-500 hover:bg-slate-100 lg:hidden"
          >
            <Menu className="h-5 w-5" />
          </button>
        </div>

        <div className="flex items-center gap-3">
          <Badge variant="brand" className="hidden sm:inline-flex">
            {PLAN_LABELS[plan]} plan
          </Badge>
          <div
            className={`flex h-9 w-9 items-center justify-center rounded-full bg-gradient-to-br ${gradientFor(
              name
            )} text-xs font-semibold text-white`}
          >
            {initials(name)}
          </div>
          <button
            onClick={() => signOut({ callbackUrl: "/" })}
            aria-label="Uitloggen"
            className="flex h-9 w-9 items-center justify-center rounded-lg text-slate-500 hover:bg-slate-100"
          >
            <LogOut className="h-4.5 w-4.5" />
          </button>
        </div>
      </header>
      <MobileSidebar open={mobileOpen} onClose={() => setMobileOpen(false)} />
    </>
  );
}
