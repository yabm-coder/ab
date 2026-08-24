import { prisma } from "@/lib/prisma";

export default async function AdminOverview() {
  const [users, brands, products, outfits, comments] = await Promise.all([
    prisma.user.count(),
    prisma.brand.count(),
    prisma.product.count(),
    prisma.outfit.count(),
    prisma.comment.count(),
  ]);

  const stats = [
    { label: "Users", value: users },
    { label: "Brands", value: brands },
    { label: "Products", value: products },
    { label: "Outfits", value: outfits },
    { label: "Comments", value: comments },
  ];

  return (
    <div className="grid grid-cols-2 gap-3 sm:grid-cols-5">
      {stats.map((s) => (
        <div key={s.label} className="border border-line bg-paper-raised p-5">
          <p className="font-display text-3xl">{s.value}</p>
          <p className="mt-1 text-xs uppercase tracking-[0.1em] text-ink-faint">{s.label}</p>
        </div>
      ))}
    </div>
  );
}
