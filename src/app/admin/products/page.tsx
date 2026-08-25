import { prisma } from "@/lib/prisma";
import { createProduct, deleteProduct } from "@/app/admin/actions";
import { Field, SubmitButton, DeleteButton, AdminErrorBanner } from "@/components/admin/AdminFormControls";
import { formatPrice } from "@/lib/utils";

export default async function AdminProductsPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string }>;
}) {
  const { error } = await searchParams;
  const [products, brands, categories] = await Promise.all([
    prisma.product.findMany({
      include: { brand: true, category: true },
      orderBy: { createdAt: "desc" },
      take: 60,
    }),
    prisma.brand.findMany({ orderBy: { name: "asc" } }),
    prisma.category.findMany({ orderBy: { name: "asc" } }),
  ]);

  return (
    <div>
      <AdminErrorBanner error={error} />
      <form action={createProduct} className="mb-8 grid gap-3 border border-line bg-paper-raised p-4 sm:grid-cols-3">
        <Field label="Name" name="name" />
        <SelectField label="Brand" name="brandId" options={brands.map((b) => ({ value: b.id, label: b.name }))} />
        <SelectField label="Category" name="categoryId" options={categories.map((c) => ({ value: c.id, label: c.name }))} />
        <Field label="Price (EUR)" name="price" type="number" />
        <Field label="Color" name="color" />
        <SelectField
          label="Gender"
          name="gender"
          options={[
            { value: "unisex", label: "Unisex" },
            { value: "women", label: "Women" },
            { value: "men", label: "Men" },
          ]}
        />
        <div className="sm:col-span-3">
          <Field label="Description" name="description" required={false} />
        </div>
        <div className="sm:col-span-3">
          <SubmitButton>Add product</SubmitButton>
        </div>
      </form>

      <table className="w-full text-left text-sm">
        <thead>
          <tr className="border-b border-line text-xs uppercase tracking-[0.08em] text-ink-faint">
            <th className="py-2">Name</th>
            <th className="py-2">Brand</th>
            <th className="py-2">Category</th>
            <th className="py-2">Price</th>
            <th className="py-2" />
          </tr>
        </thead>
        <tbody>
          {products.map((p) => (
            <tr key={p.id} className="border-b border-line-soft">
              <td className="py-2.5">{p.name}</td>
              <td className="py-2.5 text-ink-soft">{p.brand.name}</td>
              <td className="py-2.5 text-ink-soft">{p.category.name}</td>
              <td className="py-2.5 text-ink-soft">{formatPrice(p.price, p.currency)}</td>
              <td className="py-2.5 text-right">
                <form action={deleteProduct}>
                  <input type="hidden" name="id" value={p.id} />
                  <DeleteButton />
                </form>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
      <p className="mt-3 text-xs text-ink-faint">Showing latest 60 products.</p>
    </div>
  );
}

function SelectField({
  label,
  name,
  options,
}: {
  label: string;
  name: string;
  options: { value: string; label: string }[];
}) {
  return (
    <div>
      <label className="mb-1.5 block text-xs font-medium uppercase tracking-[0.1em] text-ink-soft">{label}</label>
      <select name={name} required className="w-full border border-line bg-paper-raised px-3 py-2 text-sm outline-none focus:border-ink">
        {options.map((o) => (
          <option key={o.value} value={o.value}>
            {o.label}
          </option>
        ))}
      </select>
    </div>
  );
}
