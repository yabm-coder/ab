import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { requireCurrentUser } from "@/lib/auth/current-user";
import { generateQuotePdfBuffer } from "@/lib/pdf/generate-quote-pdf";

export async function GET(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const user = await requireCurrentUser();

  // Server-side eigendomscontrole: alleen offertes van het eigen bedrijf.
  const quote = await prisma.quote.findFirst({
    where: { id, companyId: user.companyId },
    include: { items: { orderBy: { position: "asc" } }, customer: true },
  });

  if (!quote) {
    return NextResponse.json({ error: "Offerte niet gevonden." }, { status: 404 });
  }

  const pdfBuffer = await generateQuotePdfBuffer(quote, user.company, quote.customer);

  return new NextResponse(new Uint8Array(pdfBuffer), {
    headers: {
      "Content-Type": "application/pdf",
      "Content-Disposition": `inline; filename="${quote.quoteNumber}.pdf"`,
    },
  });
}
