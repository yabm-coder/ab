import Link from "next/link";
import { Sparkles, LogOut, FlaskConical } from "lucide-react";
import { SidebarNav } from "./sidebar-nav";
import { MobileSidebar } from "./mobile-sidebar";
import { logoutAction } from "@/lib/auth/actions";
import { Button } from "@/components/ui/button";

function Brand() {
  return (
    <Link href="/dashboard" className="flex items-center gap-2">
      <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-brand-600 text-white">
        <Sparkles className="h-4.5 w-4.5" />
      </span>
      <span className="text-base font-semibold tracking-tight text-slate-900">Offerto</span>
    </Link>
  );
}

export function AppShell({
  userName,
  companyName,
  demoMode,
  children,
}: {
  userName: string;
  companyName: string;
  demoMode: boolean;
  children: React.ReactNode;
}) {
  return (
    <div className="min-h-screen bg-background">
      <div className="mx-auto flex max-w-[1440px]">
        <aside className="sticky top-0 hidden h-screen w-64 shrink-0 flex-col border-r border-slate-100 bg-white px-4 py-5 md:flex">
          <div className="mb-6 px-1">
            <Brand />
          </div>
          <SidebarNav />
        </aside>

        <div className="flex min-h-screen flex-1 flex-col">
          <header className="sticky top-0 z-30 flex h-16 items-center justify-between border-b border-slate-100 bg-white/80 px-4 backdrop-blur md:px-8">
            <div className="flex items-center gap-3">
              <MobileSidebar brand={<Brand />} />
              <div className="hidden md:block">
                <p className="text-sm font-medium text-slate-900">{companyName}</p>
              </div>
            </div>
            <div className="flex items-center gap-3">
              {demoMode && (
                <span className="hidden items-center gap-1.5 rounded-full bg-warning-50 px-3 py-1 text-xs font-medium text-warning-700 sm:inline-flex">
                  <FlaskConical className="h-3.5 w-3.5" />
                  Demo-modus (mock AI)
                </span>
              )}
              <span className="hidden text-sm text-slate-500 sm:inline">{userName}</span>
              <form action={logoutAction}>
                <Button type="submit" variant="ghost" size="sm">
                  <LogOut className="h-4 w-4" />
                  <span className="hidden sm:inline">Uitloggen</span>
                </Button>
              </form>
            </div>
          </header>

          <main className="flex-1 px-4 py-6 md:px-8 md:py-8">{children}</main>
        </div>
      </div>
    </div>
  );
}
