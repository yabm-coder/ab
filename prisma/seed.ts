import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";
import { BRANDS, CATEGORIES, STYLES, COLORS, PRICE_RANGES, PRODUCT_NOUNS } from "./seed-lib/data";
import { productPlaceholder, avatarPlaceholder } from "./seed-lib/placeholder";
import { CREATORS, OUTFITS } from "./seed-lib/community";

const prisma = new PrismaClient();

function seededRandom(seed: number) {
  let s = seed % 2147483647;
  if (s <= 0) s += 2147483646;
  return () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };
}

async function main() {
  console.log("Seeding admin account...");
  const adminPasswordHash = await bcrypt.hash("StyleMatch2026!", 10);
  await prisma.user.upsert({
    where: { email: "admin@stylematch.app" },
    update: { role: "admin" },
    create: {
      email: "admin@stylematch.app",
      username: "admin",
      name: "StyleMatch Admin",
      passwordHash: adminPasswordHash,
      role: "admin",
      avatarUrl: avatarPlaceholder("StyleMatch Admin"),
    },
  });

  console.log("Seeding categories...");
  const categoryBySlug = new Map<string, { id: string; zone: string }>();
  for (const c of CATEGORIES) {
    const created = await prisma.category.upsert({
      where: { slug: c.slug },
      update: { name: c.name, zone: c.zone },
      create: c,
    });
    categoryBySlug.set(c.slug, { id: created.id, zone: created.zone });
  }

  console.log("Seeding styles...");
  const styleBySlug = new Map<string, string>();
  for (const s of STYLES) {
    const created = await prisma.style.upsert({
      where: { slug: s.slug },
      update: { name: s.name },
      create: s,
    });
    styleBySlug.set(s.slug, created.id);
  }

  console.log("Seeding brands...");
  const brandBySlug = new Map<string, { id: string; tier: string }>();
  for (const b of BRANDS) {
    const created = await prisma.brand.upsert({
      where: { slug: b.slug },
      update: { name: b.name, tier: b.tier },
      create: { slug: b.slug, name: b.name, tier: b.tier },
    });
    brandBySlug.set(b.slug, { id: created.id, tier: created.tier });
  }

  console.log("Clearing previous demo products...");
  await prisma.productStyle.deleteMany({});
  await prisma.outfitItem.deleteMany({});
  await prisma.product.deleteMany({ where: { source: "demo" } });

  console.log("Seeding products...");
  let totalProducts = 0;

  for (const brand of BRANDS) {
    const rand = seededRandom(hashString(brand.slug));
    const brandRow = brandBySlug.get(brand.slug)!;
    const [min, max] = PRICE_RANGES[brand.tier];

    for (const categorySlug of brand.categories) {
      const category = categoryBySlug.get(categorySlug);
      if (!category) continue;
      const nouns = PRODUCT_NOUNS[categorySlug] ?? ["Item"];

      // 1-2 products per brand/category combo
      const count = 1 + Math.floor(rand() * 2);
      for (let i = 0; i < count; i++) {
        const noun = nouns[Math.floor(rand() * nouns.length)];
        const color = COLORS[Math.floor(rand() * COLORS.length)];
        const price = Math.round(min + rand() * (max - min));
        const name = `${brand.name} ${noun}`;
        const isNew = rand() > 0.82;
        const isTrending = rand() > 0.78;
        const gender = rand() > 0.66 ? "women" : rand() > 0.33 ? "men" : "unisex";

        const product = await prisma.product.create({
          data: {
            name,
            brandId: brandRow.id,
            categoryId: category.id,
            price,
            currency: "EUR",
            color,
            description: `${name} in ${color.toLowerCase()} from ${brand.name}. A versatile piece designed to mix effortlessly with other brands in your rotation.`,
            gender,
            isNew,
            isTrending,
            source: "demo",
            availability: "in_stock",
            imageUrl: productPlaceholder({
              brand: brand.name,
              productName: name,
              category: category ? categorySlug : "",
              color,
            }),
          },
        });

        // attach 1-2 relevant styles
        const styleSlugs = brand.styles;
        const chosenStyles = new Set<string>();
        chosenStyles.add(styleSlugs[Math.floor(rand() * styleSlugs.length)]);
        if (rand() > 0.5) chosenStyles.add(styleSlugs[Math.floor(rand() * styleSlugs.length)]);

        for (const styleSlug of chosenStyles) {
          const styleId = styleBySlug.get(styleSlug);
          if (!styleId) continue;
          await prisma.productStyle.create({
            data: { productId: product.id, styleId },
          });
        }

        totalProducts++;
      }
    }
  }

  console.log(`Seeded ${totalProducts} products across ${BRANDS.length} brands.`);

  await seedCommunity(categoryBySlug, styleBySlug);
}

async function seedCommunity(
  categoryBySlug: Map<string, { id: string; zone: string }>,
  styleBySlug: Map<string, string>
) {
  console.log("Seeding community: creators...");
  const creatorByUsername = new Map<string, { id: string }>();

  for (const c of CREATORS) {
    const rand = seededRandom(hashString(c.username));
    const favoriteBrandIds = c.brandSlugs;
    const favoriteStyleIds = c.styleSlugs.map((s) => styleBySlug.get(s)).filter(Boolean);

    const user = await prisma.user.upsert({
      where: { username: c.username },
      update: {},
      create: {
        username: c.username,
        name: c.name,
        email: `${c.username}@seed.stylematch.app`,
        bio: c.bio,
        avatarUrl: avatarPlaceholder(c.name),
        isPublic: true,
        styleScore: 60 + Math.floor(rand() * 39),
        favoriteBrandIds: JSON.stringify(favoriteBrandIds),
        favoriteStyleIds: JSON.stringify(favoriteStyleIds),
      },
    });
    creatorByUsername.set(c.username, { id: user.id });
  }

  console.log("Seeding community: likers...");
  const likerIds: string[] = [];
  for (let i = 1; i <= 60; i++) {
    const username = `member_${i}`;
    const user = await prisma.user.upsert({
      where: { username },
      update: {},
      create: {
        username,
        name: `Member ${i}`,
        email: `${username}@seed.stylematch.app`,
        avatarUrl: avatarPlaceholder(username),
        isPublic: true,
      },
    });
    likerIds.push(user.id);
  }

  console.log("Seeding community: follows...");
  const creatorIds = [...creatorByUsername.values()].map((v) => v.id);
  for (let i = 0; i < creatorIds.length; i++) {
    const rand = seededRandom(hashString(`follow-${i}`));
    for (let j = 0; j < creatorIds.length; j++) {
      if (i === j) continue;
      if (rand() > 0.55) {
        await prisma.follow
          .create({ data: { followerId: creatorIds[i], followingId: creatorIds[j] } })
          .catch(() => {});
      }
    }
  }

  console.log("Clearing previous demo outfits...");
  await prisma.outfit.deleteMany({});

  console.log("Seeding community: outfits...");
  for (const o of OUTFITS) {
    const rand = seededRandom(hashString(o.name));
    const owner = creatorByUsername.get(o.creatorUsername);
    if (!owner) continue;

    const items: { productId: string; zone: string; price: number; image: string; brand: string }[] = [];

    for (const pick of o.itemPicks) {
      const category = categoryBySlug.get(pick.categorySlug);
      if (!category) continue;

      let product = await prisma.product.findFirst({
        where: {
          categoryId: category.id,
          ...(pick.brandSlug ? { brand: { slug: pick.brandSlug } } : {}),
        },
        include: { brand: true },
      });

      if (!product) {
        product = await prisma.product.findFirst({
          where: { categoryId: category.id },
          include: { brand: true },
        });
      }
      if (!product) continue;

      items.push({
        productId: product.id,
        zone: category.zone,
        price: product.price,
        image: product.imageUrl,
        brand: product.brand.name,
      });
    }

    if (items.length === 0) continue;

    const totalPrice = items.reduce((sum, it) => sum + it.price, 0);
    const compatibility = 78 + Math.floor(rand() * 19);

    const outfit = await prisma.outfit.create({
      data: {
        name: o.name,
        ownerId: owner.id,
        isPublic: o.isPublic,
        coverImageUrl: items[0]?.image ?? null,
        totalPrice,
        compatibility,
        items: {
          create: items.map((it) => ({ productId: it.productId, zone: it.zone })),
        },
      },
    });

    // seeded like distribution
    const likeShare = 0.15 + rand() * 0.55;
    const shuffled = [...likerIds].sort(() => rand() - 0.5);
    const likeCount = Math.floor(shuffled.length * likeShare);
    for (const likerId of shuffled.slice(0, likeCount)) {
      await prisma.like
        .create({ data: { userId: likerId, outfitId: outfit.id } })
        .catch(() => {});
    }
    // a couple of creators like/comment on each other's fits too
    for (const cid of creatorIds) {
      if (cid === owner.id) continue;
      if (rand() > 0.6) {
        await prisma.like.create({ data: { userId: cid, outfitId: outfit.id } }).catch(() => {});
      }
    }
    if (rand() > 0.5) {
      const commenter = creatorIds[Math.floor(rand() * creatorIds.length)];
      await prisma.comment.create({
        data: {
          userId: commenter,
          outfitId: outfit.id,
          body: pick(
            [
              "This combination just works.",
              "Need this exact fit.",
              "The price-to-look ratio here is unreal.",
              "Saving this for next season.",
              "Didn't expect these brands to mix this well.",
            ],
            Math.floor(rand() * 5)
          ),
        },
      });
    }
  }

  console.log(`Seeded ${OUTFITS.length} community outfits.`);
}

function pick<T>(arr: T[], i: number): T {
  return arr[i % arr.length];
}

function hashString(str: string) {
  let h = 0;
  for (let i = 0; i < str.length; i++) {
    h = (h << 5) - h + str.charCodeAt(i);
    h |= 0;
  }
  return Math.abs(h) + 1;
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
