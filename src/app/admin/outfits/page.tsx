import { prisma } from "@/lib/prisma";
import { toggleOutfitPublic, deleteOutfit } from "@/app/admin/actions";
import { formatPrice } from "@/lib/utils";
import { AdminErrorBanner } from "@/components/admin/AdminFormControls";

export default async function AdminOutfitsPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string }>;
}) {
  const { error } = await searchParams;
  const outfits = await prisma.outfit.findMany({
    include: { owner: true, _count: { select: { likes: true, comments: true } } },
    orderBy: { createdAt: "desc" },
    take: 100,
  });

  return (
    <div>
      <AdminErrorBanner error={error} />
      <table className="w-full text-left text-sm">
      <thead>
        <tr className="border-b border-line text-xs uppercase tracking-[0.08em] text-ink-faint">
          <th className="py-2">Name</th>
          <th className="py-2">Creator</th>
          <th className="py-2">Value</th>
          <th className="py-2">Likes</th>
          <th className="py-2">Status</th>
          <th className="py-2" />
        </tr>
      </thead>
      <tbody>
        {outfits.map((o) => (
          <tr key={o.id} className="border-b border-line-soft">
            <td className="py-2.5">{o.name}</td>
            <td className="py-2.5 text-ink-soft">{o.owner.username}</td>
            <td className="py-2.5 text-ink-soft">{formatPrice(o.totalPrice)}</td>
            <td className="py-2.5 text-ink-soft">{o._count.likes}</td>
            <td className="py-2.5 text-ink-soft">{o.isPublic ? "Public" : "Private"}</td>
            <td className="py-2.5 text-right">
              <div className="flex justify-end gap-3">
                <form action={toggleOutfitPublic}>
                  <input type="hidden" name="id" value={o.id} />
                  <button className="text-xs text-ink-soft hover:underline">
                    {o.isPublic ? "Unpublish" : "Publish"}
                  </button>
                </form>
                <form action={deleteOutfit}>
                  <input type="hidden" name="id" value={o.id} />
                  <button className="text-xs text-accent hover:underline">Delete</button>
                </form>
              </div>
            </td>
          </tr>
        ))}
      </tbody>
      </table>
    </div>
  );
}
