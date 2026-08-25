import Link from "next/link";
import { auth } from "@/lib/auth";
import { NavSearch } from "@/components/layout/NavSearch";
import { NavUserMenu } from "@/components/layout/NavUserMenu";

const LINKS = [
  { href: "/discover", label: "Discover" },
  { href: "/assistant", label: "AI Stylist" },
  { href: "/community", label: "Community" },
  { href: "/wardrobe", label: "Wardrobe" },
  { href: "/brands", label: "Brands" },
];

export async function Nav() {
  const session = await auth();

  return (
    <header className="sticky top-0 z-40 border-b border-line bg-paper/90 backdrop-blur">
      <div className="mx-auto flex h-16 max-w-[1400px] items-center justify-between gap-6 px-5 sm:px-8">
        <Link
          href="/"
          className="font-display text-xl tracking-[0.02em] text-ink shrink-0"
        >
          STYLEMATCH
        </Link>

        <nav className="hidden items-center gap-8 lg:flex">
          {LINKS.map((l) => (
            <Link
              key={l.href}
              href={l.href}
              className="text-xs font-medium uppercase tracking-[0.14em] text-ink-soft transition-colors hover:text-ink"
            >
              {l.label}
            </Link>
          ))}
        </nav>

        <div className="flex flex-1 items-center justify-end gap-3">
          <NavSearch />
          <Link
            href="/build"
            className="hidden shrink-0 items-center border border-ink bg-ink px-5 py-2 text-xs font-semibold uppercase tracking-[0.14em] text-paper transition-colors hover:bg-accent hover:border-accent sm:inline-flex"
          >
            Build Outfit
          </Link>
          <NavUserMenu
            authenticated={Boolean(session?.user)}
            username={session?.user?.username ?? undefined}
            image={session?.user?.image ?? undefined}
          />
        </div>
      </div>
    </header>
  );
}
