import Link from "next/link";
import { Users } from "lucide-react";
import { prisma } from "@/lib/db";
import { requireCurrentUser } from "@/lib/auth/current-user";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

export const metadata = { title: "Klanten" };

export default async function CustomersPage() {
  const user = await requireCurrentUser();

  const customers = await prisma.customer.findMany({
    where: { companyId: user.companyId },
    include: { quotes: true },
    orderBy: { createdAt: "desc" },
  });

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight text-slate-900">Klanten</h1>
        <p className="mt-1 text-sm text-slate-500">
          Klanten worden automatisch aangemaakt zodra u een aanvraag verwerkt.
        </p>
      </div>

      <Card>
        {customers.length === 0 ? (
          <div className="flex flex-col items-center gap-3 px-5 py-16 text-center">
            <Users className="h-8 w-8 text-slate-300" />
            <p className="text-sm text-slate-500">Nog geen klanten.</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-slate-100 text-xs uppercase tracking-wide text-slate-400">
                  <th className="px-5 py-3 font-medium">Naam</th>
                  <th className="px-5 py-3 font-medium">E-mail</th>
                  <th className="px-5 py-3 font-medium">Telefoon</th>
                  <th className="px-5 py-3 font-medium">Offertes</th>
                </tr>
              </thead>
              <tbody>
                {customers.map((customer) => (
                  <tr key={customer.id} className="border-b border-slate-50 last:border-0 hover:bg-slate-50">
                    <td className="px-5 py-3.5 font-medium text-slate-900">{customer.name}</td>
                    <td className="px-5 py-3.5 text-slate-600">{customer.email || "—"}</td>
                    <td className="px-5 py-3.5 text-slate-600">{customer.phone || "—"}</td>
                    <td className="px-5 py-3.5">
                      {customer.quotes.length === 0 ? (
                        <span className="text-slate-400">Geen</span>
                      ) : (
                        <div className="flex flex-wrap gap-1.5">
                          {customer.quotes.slice(0, 3).map((quote) => (
                            <Link key={quote.id} href={`/offertes/${quote.id}`}>
                              <Badge tone="brand">{quote.quoteNumber}</Badge>
                            </Link>
                          ))}
                          {customer.quotes.length > 3 && (
                            <Badge tone="slate">+{customer.quotes.length - 3}</Badge>
                          )}
                        </div>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Card>
    </div>
  );
}
