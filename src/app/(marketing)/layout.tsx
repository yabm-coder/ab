import { Navbar } from "@/components/marketing/navbar";
import { Footer } from "@/components/marketing/footer";
import { auth } from "@/lib/auth";

export default async function MarketingLayout({ children }: { children: React.ReactNode }) {
  const session = await auth();

  return (
    <div className="flex min-h-screen flex-col">
      <Navbar isLoggedIn={!!session?.user} />
      <main className="flex-1">{children}</main>
      <Footer />
    </div>
  );
}
