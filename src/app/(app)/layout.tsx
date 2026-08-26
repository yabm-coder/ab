import { requireCreatorProfile } from "@/lib/current-user";
import { DesktopSidebar } from "@/components/dashboard/sidebar";
import { Topbar } from "@/components/dashboard/topbar";

export default async function AppLayout({ children }: { children: React.ReactNode }) {
  const { user } = await requireCreatorProfile();

  return (
    <div className="flex min-h-screen bg-slate-50/50">
      <DesktopSidebar />
      <div className="flex min-w-0 flex-1 flex-col">
        <Topbar name={user.name} plan={user.subscription?.plan ?? "FREE"} />
        <main className="flex-1 px-4 py-8 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-6xl">{children}</div>
        </main>
      </div>
    </div>
  );
}
