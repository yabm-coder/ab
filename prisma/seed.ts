import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

// Fictional demo brands for the MVP. None of these represent real companies —
// they exist purely to demonstrate the discovery, matching and pitch flows.
const DEMO_BRANDS = [
  {
    name: "Noord & Co",
    slug: "noord-and-co",
    category: "Fashion & Beauty",
    industry: "D2C merk",
    description:
      "Nederlands modelabel dat tijdloze basics maakt van duurzame materialen, rechtstreeks aan huis geleverd.",
    website: "https://www.noordandco.demo",
    location: "Amsterdam",
    budgetMin: 250,
    budgetMax: 1500,
    collaborationTypes: "UGC,INSTAGRAM,PRODUCT_REVIEW",
    targetNiches: "Fashion & Beauty,Sustainability",
  },
  {
    name: "Groenhof Kitchen",
    slug: "groenhof-kitchen",
    category: "Food & Lifestyle",
    industry: "E-commerce",
    description:
      "Maaltijdboxen met plantaardige recepten, verse ingrediënten en Nederlandse boerderijproducten.",
    website: "https://www.groenhofkitchen.demo",
    location: "Utrecht",
    budgetMin: 300,
    budgetMax: 2000,
    collaborationTypes: "UGC,TIKTOK,AFFILIATE",
    targetNiches: "Food & Lifestyle,Sustainability,Fitness & Health",
  },
  {
    name: "PixelForge Games",
    slug: "pixelforge-games",
    category: "Gaming & Tech",
    industry: "SaaS",
    description:
      "Indie gamestudio die casual mobiele games maakt en zoekt naar creators voor launch-campagnes.",
    website: "https://www.pixelforgegames.demo",
    location: "Eindhoven",
    budgetMin: 500,
    budgetMax: 5000,
    collaborationTypes: "TIKTOK,INSTAGRAM,OTHER",
    targetNiches: "Gaming & Tech,Comedy & Entertainment",
  },
  {
    name: "Havenlicht Koffie",
    slug: "havenlicht-koffie",
    category: "Food & Lifestyle",
    industry: "Retail",
    description:
      "Kleinschalige koffiebranderij uit Rotterdam met een abonnementsformule voor vers gebrande bonen.",
    website: "https://www.havenlichtkoffie.demo",
    location: "Rotterdam",
    budgetMin: 150,
    budgetMax: 800,
    collaborationTypes: "UGC,INSTAGRAM,PRODUCT_REVIEW",
    targetNiches: "Food & Lifestyle,Home & Interior",
  },
  {
    name: "Vezel & Vorm",
    slug: "vezel-en-vorm",
    category: "Fitness & Health",
    industry: "D2C merk",
    description:
      "Sportvoedingsmerk gespecialiseerd in plantaardige eiwitshakes en repen zonder toegevoegde suikers.",
    website: "https://www.vezelenvorm.demo",
    location: "Utrecht",
    budgetMin: 300,
    budgetMax: 1800,
    collaborationTypes: "UGC,TIKTOK,AFFILIATE,PRODUCT_REVIEW",
    targetNiches: "Fitness & Health",
  },
  {
    name: "Reislicht",
    slug: "reislicht",
    category: "Travel",
    industry: "Reizen",
    description:
      "Boekingsplatform voor duurzame stedentrips in Europa, gericht op jonge reizigers met een klein budget.",
    website: "https://www.reislicht.demo",
    location: "Amsterdam",
    budgetMin: 400,
    budgetMax: 3000,
    collaborationTypes: "INSTAGRAM,TIKTOK,OTHER",
    targetNiches: "Travel,Sustainability",
  },
  {
    name: "Klaar Financieel",
    slug: "klaar-financieel",
    category: "Finance",
    industry: "Financiële diensten",
    description:
      "App die jongvolwassenen helpt met budgetteren en beleggen, op zoek naar creators die financiële educatie geven.",
    website: "https://www.klaarfinancieel.demo",
    location: "Den Haag",
    budgetMin: 500,
    budgetMax: 4000,
    collaborationTypes: "INSTAGRAM,OTHER,AFFILIATE",
    targetNiches: "Finance,Comedy & Entertainment",
  },
  {
    name: "Thuisgroen",
    slug: "thuisgroen",
    category: "Home & Interior",
    industry: "E-commerce",
    description:
      "Webshop in kamerplanten en duurzame woonaccessoires, met focus op kleine steden en dorpen.",
    website: "https://www.thuisgroen.demo",
    location: "Groningen",
    budgetMin: 150,
    budgetMax: 1000,
    collaborationTypes: "UGC,INSTAGRAM,PRODUCT_REVIEW",
    targetNiches: "Home & Interior,Sustainability",
  },
  {
    name: "Kleine Stapjes",
    slug: "kleine-stapjes",
    category: "Parenting & Family",
    industry: "D2C merk",
    description:
      "Merk voor babykleding en -verzorging gemaakt van biologisch katoen, verkocht via een eigen webshop.",
    website: "https://www.kleinestapjes.demo",
    location: "Utrecht",
    budgetMin: 200,
    budgetMax: 1200,
    collaborationTypes: "UGC,INSTAGRAM,PRODUCT_REVIEW",
    targetNiches: "Parenting & Family,Sustainability",
  },
  {
    name: "Lachspiegel Media",
    slug: "lachspiegel-media",
    category: "Comedy & Entertainment",
    industry: "SaaS",
    description:
      "Streamingdienst voor Nederlandse comedy en entertainment, zoekt creators voor cross-promotie.",
    website: "https://www.lachspiegelmedia.demo",
    location: "Amsterdam",
    budgetMin: 600,
    budgetMax: 5000,
    collaborationTypes: "TIKTOK,INSTAGRAM,OTHER",
    targetNiches: "Comedy & Entertainment,Gaming & Tech",
  },
  {
    name: "Zuiver Huid",
    slug: "zuiver-huid",
    category: "Fashion & Beauty",
    industry: "D2C merk",
    description:
      "Nederlands huidverzorgingsmerk met vegan formules, ontwikkeld samen met dermatologen.",
    website: "https://www.zuiverhuid.demo",
    location: "Rotterdam",
    budgetMin: 250,
    budgetMax: 2000,
    collaborationTypes: "UGC,INSTAGRAM,PRODUCT_REVIEW,AFFILIATE",
    targetNiches: "Fashion & Beauty",
  },
  {
    name: "Wortelgrond",
    slug: "wortelgrond",
    category: "Sustainability",
    industry: "Marketplace",
    description:
      "Marktplaats voor lokale, biologische boerderijproducten met bezorging in de Randstad.",
    website: "https://www.wortelgrond.demo",
    location: "Utrecht",
    budgetMin: 200,
    budgetMax: 1200,
    collaborationTypes: "UGC,TIKTOK,AFFILIATE",
    targetNiches: "Sustainability,Food & Lifestyle",
  },
  {
    name: "FitFlow Studio",
    slug: "fitflow-studio",
    category: "Fitness & Health",
    industry: "SaaS",
    description:
      "Thuistrainings-app met on-demand workouts, op zoek naar fitnesscreators voor een affiliateprogramma.",
    website: "https://www.fitflowstudio.demo",
    location: "Eindhoven",
    budgetMin: 300,
    budgetMax: 2500,
    collaborationTypes: "AFFILIATE,TIKTOK,INSTAGRAM",
    targetNiches: "Fitness & Health",
  },
  {
    name: "Randstad Retail Co",
    slug: "randstad-retail-co",
    category: "Home & Interior",
    industry: "Retail",
    description:
      "Interieurketen met vestigingen in de Randstad, zoekt lifestyle-creators voor seizoenscampagnes.",
    website: "https://www.randstadretailco.demo",
    location: "Den Haag",
    budgetMin: 400,
    budgetMax: 3500,
    collaborationTypes: "INSTAGRAM,PRODUCT_REVIEW,OTHER",
    targetNiches: "Home & Interior,Fashion & Beauty",
  },
];

async function main() {
  for (const brand of DEMO_BRANDS) {
    await prisma.brand.upsert({
      where: { slug: brand.slug },
      create: { ...brand, isDemo: true },
      update: { ...brand, isDemo: true },
    });
  }
  console.log(`Seeded ${DEMO_BRANDS.length} demo brands.`);
}

main()
  .catch((error) => {
    console.error(error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
