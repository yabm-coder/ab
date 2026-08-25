import { prisma } from "@/lib/prisma";
import { createBrand, deleteBrand } from "@/app/admin/actions";
import { Field, SubmitButton, DeleteButton, AdminErrorBanner } from "@/components/admin/AdminFormControls";

export default async function AdminBrandsPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string }>;
}) {
  const { error } = await searchParams;
  const brands = await prisma.brand.findMany({
    orderBy: { name: "asc" },
    include: { _count: { select: { products: true } } },
  });

  return (
    <div>
      <AdminErrorBanner error={error} />
      <form action={createBrand} className="mb-8 flex flex-wrap items-end gap-3 border border-line bg-paper-raised p-4">
        <Field label="Name" name="name" />
        <div>
          <label className="mb-1.5 block text-xs font-medium uppercase tracking-[0.1em] text-ink-soft">Tier</label>
          <select name="tier" className="border border-line bg-paper-raised px-3 py-2 text-sm outline-none focus:border-ink">
            <option value="luxury">Luxury</option>
            <option value="premium">Premium</option>
            <option value="sport">Sport</option>
            <option value="budget">Budget</option>
          </select>
        </div>
        <SubmitButton>Add brand</SubmitButton>
      </form>

      <table className="w-full text-left text-sm">
        <thead>
          <tr className="border-b border-line text-xs uppercase tracking-[0.08em] text-ink-faint">
            <th className="py-2">Name</th>
            <th className="py-2">Tier</th>
            <th className="py-2">Products</th>
            <th className="py-2" />
          </tr>
        </thead>
        <tbody>
          {brands.map((b) => (
            <tr key={b.id} className="border-b border-line-soft">
              <td className="py-2.5">{b.name}</td>
              <td className="py-2.5 text-ink-soft">{b.tier}</td>
              <td className="py-2.5 text-ink-soft">{b._count.products}</td>
              <td className="py-2.5 text-right">
                <form action={deleteBrand}>
                  <input type="hidden" name="id" value={b.id} />
                  <DeleteButton />
                </form>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
