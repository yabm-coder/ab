import { prisma } from "@/lib/prisma";
import { createCategory, deleteCategory } from "@/app/admin/actions";
import { Field, SubmitButton, DeleteButton, AdminErrorBanner } from "@/components/admin/AdminFormControls";
import { OUTFIT_ZONES } from "@/lib/constants";

export default async function AdminCategoriesPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string }>;
}) {
  const { error } = await searchParams;
  const categories = await prisma.category.findMany({
    orderBy: { name: "asc" },
    include: { _count: { select: { products: true } } },
  });

  return (
    <div>
      <AdminErrorBanner error={error} />
      <form action={createCategory} className="mb-8 flex flex-wrap items-end gap-3 border border-line bg-paper-raised p-4">
        <Field label="Name" name="name" />
        <div>
          <label className="mb-1.5 block text-xs font-medium uppercase tracking-[0.1em] text-ink-soft">Zone</label>
          <select name="zone" className="border border-line bg-paper-raised px-3 py-2 text-sm outline-none focus:border-ink">
            {OUTFIT_ZONES.map((z) => (
              <option key={z} value={z}>
                {z}
              </option>
            ))}
          </select>
        </div>
        <SubmitButton>Add category</SubmitButton>
      </form>

      <table className="w-full text-left text-sm">
        <thead>
          <tr className="border-b border-line text-xs uppercase tracking-[0.08em] text-ink-faint">
            <th className="py-2">Name</th>
            <th className="py-2">Zone</th>
            <th className="py-2">Products</th>
            <th className="py-2" />
          </tr>
        </thead>
        <tbody>
          {categories.map((c) => (
            <tr key={c.id} className="border-b border-line-soft">
              <td className="py-2.5">{c.name}</td>
              <td className="py-2.5 text-ink-soft">{c.zone}</td>
              <td className="py-2.5 text-ink-soft">{c._count.products}</td>
              <td className="py-2.5 text-right">
                <form action={deleteCategory}>
                  <input type="hidden" name="id" value={c.id} />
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
