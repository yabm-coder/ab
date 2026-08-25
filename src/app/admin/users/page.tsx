import { prisma } from "@/lib/prisma";
import { setUserRole } from "@/app/admin/actions";
import { AdminErrorBanner } from "@/components/admin/AdminFormControls";

export default async function AdminUsersPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string }>;
}) {
  const { error } = await searchParams;
  const users = await prisma.user.findMany({
    orderBy: { createdAt: "desc" },
    take: 100,
    include: { _count: { select: { outfits: true, wardrobeItems: true } } },
  });

  return (
    <div>
    <AdminErrorBanner error={error} />
    <table className="w-full text-left text-sm">
      <thead>
        <tr className="border-b border-line text-xs uppercase tracking-[0.08em] text-ink-faint">
          <th className="py-2">Username</th>
          <th className="py-2">Email</th>
          <th className="py-2">Role</th>
          <th className="py-2">Outfits</th>
          <th className="py-2" />
        </tr>
      </thead>
      <tbody>
        {users.map((u) => (
          <tr key={u.id} className="border-b border-line-soft">
            <td className="py-2.5">{u.username}</td>
            <td className="py-2.5 text-ink-soft">{u.email}</td>
            <td className="py-2.5 text-ink-soft">{u.role}</td>
            <td className="py-2.5 text-ink-soft">{u._count.outfits}</td>
            <td className="py-2.5 text-right">
              <form action={setUserRole}>
                <input type="hidden" name="id" value={u.id} />
                <input type="hidden" name="role" value={u.role === "admin" ? "user" : "admin"} />
                <button className="text-xs text-ink-soft hover:underline">
                  {u.role === "admin" ? "Revoke admin" : "Make admin"}
                </button>
              </form>
            </td>
          </tr>
        ))}
      </tbody>
    </table>
    </div>
  );
}
