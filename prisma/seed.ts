import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";
import { generateQuoteNumber } from "../src/lib/quotes";

const prisma = new PrismaClient();

async function main() {
  const email = "demo@offerto.nl";
  const existing = await prisma.user.findUnique({ where: { email } });
  if (existing) {
    console.log("Demo-account bestaat al, seed wordt overgeslagen.");
    return;
  }

  const passwordHash = await bcrypt.hash("demo1234", 10);

  const company = await prisma.company.create({
    data: {
      name: "Installatiebedrijf De Vries",
      trade: "Loodgieter / CV-monteur",
      kvkNumber: "12345678",
      address: "Kerkstraat 12",
      postalCode: "3511 AB",
      city: "Utrecht",
      phone: "030 1234567",
      email: "info@devries-installaties.nl",
      iban: "NL91 ABNA 0417 1643 00",
      vatRate: 21,
      plan: "PRO",
      followUpSchedule: "[2,5,10]",
      users: {
        create: {
          name: "Peter de Vries",
          email,
          passwordHash,
          role: "OWNER",
        },
      },
    },
  });

  const customer1 = await prisma.customer.create({
    data: {
      companyId: company.id,
      name: "Fam. Jansen",
      email: "jansen@voorbeeld.nl",
      phone: "06 12345678",
      address: "Kerkstraat 12",
      city: "Utrecht",
    },
  });

  const customer2 = await prisma.customer.create({
    data: {
      companyId: company.id,
      name: "Mevr. Bakker",
      email: "bakker@voorbeeld.nl",
      phone: "06 87654321",
      address: "Molenweg 5",
      city: "Zeist",
    },
  });

  const inquiry1 = await prisma.inquiry.create({
    data: {
      companyId: company.id,
      customerId: customer1.id,
      channel: "WHATSAPP",
      status: "OFFERTE_GEMAAKT",
      rawText:
        "Hoi, onze cv-ketel doet het niet meer. Kunnen jullie een nieuwe installeren? We wonen op de Kerkstraat 12 in Utrecht.",
      aiAnalysis: JSON.stringify({
        summary: "Vervangen CV-ketel. Klant schrijft: \"Hoi, onze cv-ketel doet het niet meer...\"",
        detectedInfo: { "Vermoedelijk vakgebied": "Loodgieter / CV-monteur", "Type klus": "Vervangen CV-ketel" },
        missingInfo: ["Merk en type huidige ketel", "Bouwjaar van de ketel"],
        suggestedQuestions: ["Zou u ons willen laten weten: merk en type huidige ketel?"],
        suggestedTrade: "Loodgieter / CV-monteur",
      }),
    },
  });

  const items1 = [
    { description: "Nieuwe HR-ketel (geleverd en geplaatst)", quantity: 1, unit: "stuk", unitPrice: 1850 },
    { description: "Demontage en afvoer oude ketel", quantity: 1, unit: "stuk", unitPrice: 150 },
    { description: "Aansluiten op gas-, water- en rookgasafvoer", quantity: 1, unit: "stuk", unitPrice: 275 },
  ];

  const quote1 = await prisma.quote.create({
    data: {
      companyId: company.id,
      customerId: customer1.id,
      inquiryId: inquiry1.id,
      quoteNumber: generateQuoteNumber(1),
      title: "Vervangen CV-ketel",
      introText:
        "Naar aanleiding van uw aanvraag doen wij u graag een offerte toekomen voor het vervangen van uw CV-ketel door een nieuwe, energiezuinige HR-ketel.\n\nMet vriendelijke groet,\nInstallatiebedrijf De Vries",
      notes: "Prijzen zijn exclusief 21% btw.",
      vatRate: 21,
      generatedByAi: true,
      status: "VERZONDEN",
      sentAt: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000),
      approvedAt: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000),
      items: { create: items1.map((item, i) => ({ ...item, position: i })) },
    },
    include: { items: true },
  });

  await prisma.followUp.createMany({
    data: [2, 5, 10].map((dayOffset) => {
      const scheduledAt = new Date(quote1.sentAt!);
      scheduledAt.setDate(scheduledAt.getDate() + dayOffset);
      return {
        quoteId: quote1.id,
        dayOffset,
        scheduledAt,
        status: dayOffset <= 3 ? "VERZONDEN" : "GEPLAND",
      };
    }),
  });

  const inquiry2 = await prisma.inquiry.create({
    data: {
      companyId: company.id,
      customerId: customer2.id,
      channel: "EMAIL",
      status: "OFFERTE_GEMAAKT",
      rawText: "Goedemiddag, er zit een lekkage onder onze gootsteen. Kunt u hier snel naar kijken?",
    },
  });

  const items2 = [
    { description: "Voorrijkosten en lekkage-inspectie", quantity: 1, unit: "stuk", unitPrice: 95 },
    { description: "Opsporen en verhelpen lekkage", quantity: 2, unit: "uur", unitPrice: 75 },
  ];

  await prisma.quote.create({
    data: {
      companyId: company.id,
      customerId: customer2.id,
      inquiryId: inquiry2.id,
      quoteNumber: generateQuoteNumber(2),
      title: "Verhelpen lekkage keuken",
      introText:
        "Bedankt voor uw aanvraag. Hieronder vindt u onze offerte voor het opsporen en verhelpen van de gemelde lekkage.",
      vatRate: 21,
      generatedByAi: true,
      status: "CONCEPT",
      items: { create: items2.map((item, i) => ({ ...item, position: i })) },
    },
  });

  console.log("Seed voltooid. Log in met demo@offerto.nl / demo1234");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
