import type { Metadata } from "next";
import Image from "next/image";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { auth } from "@/lib/auth";
import { avatarPlaceholder } from "@/lib/placeholder";
import { OutfitCard } from "@/components/product/OutfitCard";
import { toOutfitCard } from "@/lib/outfits";
import { FollowButton } from "@/components/profile/FollowButton";
import { OwnOutfitMenu } from "@/components/profile/OwnOutfitMenu";
import { Badge } from "@/components/ui/Badge";

const outfitInclude = {
  owner: true,
  items: { include: { product: { include: { brand: true } }, wardrobeItem: true } },
  likes: true,
};

export async function generateMetadata({
  params,
}: {
  params: Promise<{ username: string }>;
}): Promise<Metadata> {
  const { username } = await params;
  const user = await prisma.user.findUnique({ where: { username } });
  if (!user) return { title: "Profile not found" };

  const title = user.name ? `${user.name} (@${user.username})` : `@${user.username}`;
  return {
    title,
    description: user.bio ?? `See ${user.username}'s outfits on StyleMatch.`,
    robots: user.isPublic ? undefined : { index: false },
  };
}

export default async function ProfilePage({
  params,
}: {
  params: Promise<{ username: string }>;
}) {
  const { username } = await params;
  const [profileUser, session] = await Promise.all([
    prisma.user.findUnique({ where: { username } }),
    auth(),
  ]);
  if (!profileUser) notFound();

  const isOwnProfile = session?.user?.id === profileUser.id;
  if (!profileUser.isPublic && !isOwnProfile) {
    return (
      <div className="mx-auto flex min-h-[50vh] max-w-lg flex-col items-center justify-center gap-2 px-6 text-center">
        <p className="font-display text-2xl">This profile is private</p>
        <p className="text-sm text-ink-soft">Only {profileUser.username} can see their style.</p>
      </div>
    );
  }

  const [followerCount, followingCount, ownedOutfits, likedOutfits, savedOutfits, isFollowing] =
    await Promise.all([
      prisma.follow.count({ where: { followingId: profileUser.id } }),
      prisma.follow.count({ where: { followerId: profileUser.id } }),
      prisma.outfit.findMany({
        where: { ownerId: profileUser.id, ...(isOwnProfile ? {} : { isPublic: true }) },
        include: outfitInclude,
        orderBy: { createdAt: "desc" },
      }),
      prisma.outfit.findMany({
        where: { isPublic: true, likes: { some: { userId: profileUser.id } } },
        include: outfitInclude,
        take: 12,
      }),
      isOwnProfile
        ? prisma.outfit.findMany({
            where: { savedBy: { some: { userId: profileUser.id } } },
            include: outfitInclude,
            take: 12,
          })
        : Promise.resolve([]),
      session?.user?.id
        ? prisma.follow.findUnique({
            where: {
              followerId_followingId: { followerId: session.user.id, followingId: profileUser.id },
            },
          })
        : null,
    ]);

  const favoriteBrandSlugs: string[] = JSON.parse(profileUser.favoriteBrandIds || "[]");
  const favoriteStyleIds: string[] = JSON.parse(profileUser.favoriteStyleIds || "[]");
  const [favoriteBrands, favoriteStyles] = await Promise.all([
    favoriteBrandSlugs.length
      ? prisma.brand.findMany({ where: { slug: { in: favoriteBrandSlugs } } })
      : [],
    favoriteStyleIds.length ? prisma.style.findMany({ where: { id: { in: favoriteStyleIds } } }) : [],
  ]);

  const avatar = profileUser.avatarUrl ?? avatarPlaceholder(profileUser.name ?? profileUser.username);

  return (
    <div className="mx-auto max-w-[1100px] px-5 py-10 sm:px-8">
      <div className="flex flex-col items-center gap-4 border-b border-line pb-10 text-center sm:flex-row sm:text-left">
        <span className="relative h-24 w-24 shrink-0 overflow-hidden rounded-full bg-line-soft">
          <Image src={avatar} alt={profileUser.username} fill unoptimized className="object-cover" />
        </span>
        <div className="flex-1">
          <h1 className="font-display text-3xl">{profileUser.name ?? profileUser.username}</h1>
          <p className="text-sm text-ink-faint">@{profileUser.username}</p>
          {profileUser.bio && <p className="mt-2 max-w-md text-sm text-ink-soft">{profileUser.bio}</p>}

          <div className="mt-4 flex flex-wrap items-center justify-center gap-6 text-sm sm:justify-start">
            <span><strong className="text-ink">{ownedOutfits.length}</strong> <span className="text-ink-faint">outfits</span></span>
            <span><strong className="text-ink">{followerCount}</strong> <span className="text-ink-faint">followers</span></span>
            <span><strong className="text-ink">{followingCount}</strong> <span className="text-ink-faint">following</span></span>
            <span><strong className="text-ink">{profileUser.styleScore}</strong> <span className="text-ink-faint">style score</span></span>
          </div>
        </div>
        {!isOwnProfile && (
          <FollowButton username={profileUser.username} authenticated={Boolean(session?.user?.id)} initiallyFollowing={Boolean(isFollowing)} />
        )}
      </div>

      {(favoriteBrands.length > 0 || favoriteStyles.length > 0) && (
        <div className="flex flex-wrap gap-2 border-b border-line-soft py-6">
          {favoriteStyles.map((s) => (
            <Badge key={s.id} tone="accent">{s.name}</Badge>
          ))}
          {favoriteBrands.map((b) => (
            <Badge key={b.id}>{b.name}</Badge>
          ))}
        </div>
      )}

      <ProfileSection
        title={`${profileUser.username}'s outfits`}
        outfits={ownedOutfits.map(toOutfitCard)}
        empty="No outfits created yet."
        ownerControls={isOwnProfile}
      />
      <ProfileSection title="Liked outfits" outfits={likedOutfits.map(toOutfitCard)} empty="No liked outfits yet." />
      {isOwnProfile && (
        <ProfileSection title="Saved outfits" outfits={savedOutfits.map(toOutfitCard)} empty="No saved outfits yet." />
      )}
    </div>
  );
}

function ProfileSection({
  title,
  outfits,
  empty,
  ownerControls,
}: {
  title: string;
  outfits: ReturnType<typeof toOutfitCard>[];
  empty: string;
  ownerControls?: boolean;
}) {
  return (
    <section className="border-b border-line-soft py-10 last:border-none">
      <h2 className="font-display text-2xl">{title}</h2>
      {outfits.length === 0 ? (
        <p className="mt-4 text-sm text-ink-faint">{empty}</p>
      ) : (
        <div className="mt-6 grid grid-cols-2 gap-x-5 gap-y-10 sm:grid-cols-3 lg:grid-cols-4">
          {outfits.map((o) => (
            <OutfitCard
              key={o.id}
              outfit={o}
              actions={ownerControls ? <OwnOutfitMenu outfitId={o.id} isPublic={o.isPublic} /> : undefined}
            />
          ))}
        </div>
      )}
    </section>
  );
}
