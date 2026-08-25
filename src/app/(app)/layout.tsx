import { requireCurrentUser } from "@/lib/auth/current-user";
import { isDemoMode } from "@/lib/ai";
import { AppShell } from "@/components/layout/app-shell";

export default async function AppLayout({ children }: { children: React.ReactNode }) {
  const user = await requireCurrentUser();
  const demoMode = await isDemoMode();

  return (
    <AppShell userName={user.name} companyName={user.company.name} demoMode={demoMode}>
      {children}
    </AppShell>
  );
}
