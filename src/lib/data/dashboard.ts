import "server-only";

import { prisma } from "@/lib/db";
import { calculateQuoteTotals } from "@/lib/quotes";

export async function getDashboardData(companyId: string) {
  const startOfToday = new Date();
  startOfToday.setHours(0, 0, 0, 0);
  const endOfToday = new Date();
  endOfToday.setHours(23, 59, 59, 999);

  const [
    newInquiries,
    openQuotes,
    awaitingResponseQuotes,
    wonQuotes,
    lostQuotes,
    followUpsToday,
    recentQuotes,
  ] = await Promise.all([
    prisma.inquiry.count({
      where: { companyId, status: { in: ["NIEUW", "GEANALYSEERD"] } },
    }),
    prisma.quote.count({ where: { companyId, status: { in: ["CONCEPT", "GOEDGEKEURD"] } } }),
    prisma.quote.count({ where: { companyId, status: "VERZONDEN" } }),
    prisma.quote.findMany({
      where: { companyId, status: "GEWONNEN" },
      include: { items: true },
    }),
    prisma.quote.count({ where: { companyId, status: "VERLOREN" } }),
    prisma.followUp.findMany({
      where: {
        status: "GEPLAND",
        scheduledAt: { gte: startOfToday, lte: endOfToday },
        quote: { companyId },
      },
      include: { quote: { include: { customer: true } } },
      orderBy: { scheduledAt: "asc" },
    }),
    prisma.quote.findMany({
      where: { companyId },
      include: { customer: true },
      orderBy: { updatedAt: "desc" },
      take: 6,
    }),
  ]);

  const revenue = wonQuotes.reduce((sum, quote) => {
    const { total } = calculateQuoteTotals(quote.items, quote.vatRate);
    return sum + total;
  }, 0);

  return {
    newInquiries,
    openQuotes,
    awaitingResponseQuotes,
    wonQuotesCount: wonQuotes.length,
    lostQuotes,
    followUpsToday,
    revenue,
    recentQuotes,
  };
}
