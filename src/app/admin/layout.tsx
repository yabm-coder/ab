import type { Metadata } from "next";
import Link from "next/link";
import { requireAdmin } from "@/lib/admin";

export const metadata: Metadata = {
  title: "Admin",
  robots: { index: false },
};

const LINKS = [
  { href: "/admin", label: "Overview" },
  { href: "/admin/brands", label: "Brands" },
  { href: "/admin/categories", label: "Categories" },
  { href: "/admin/products", label: "Products" },
  { href: "/admin/outfits", label: "Outfits" },
  { href: "/admin/users", label: "Users" },
];

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  await requireAdmin();

  return (
    <div className="mx-auto max-w-[1400px] px-5 py-10 sm:px-8">
      <p className="text-xs font-medium uppercase tracking-[0.2em] text-ink-faint">Internal</p>
      <h1 className="mt-1 font-display text-3xl">Admin</h1>

      <nav className="no-scrollbar mt-6 flex gap-2 overflow-x-auto border-b border-line pb-3">
        {LINKS.map((l) => (
          <Link
            key={l.href}
            href={l.href}
            className="shrink-0 border border-line px-4 py-1.5 text-xs uppercase tracking-[0.08em] text-ink-soft hover:border-ink hover:text-ink"
          >
            {l.label}
          </Link>
        ))}
      </nav>

      <div className="mt-8">{children}</div>
    </div>
  );
}
