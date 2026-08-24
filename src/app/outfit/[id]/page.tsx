import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getOutfitById } from "@/lib/outfits";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { formatPrice } from "@/lib/utils";
import { OutfitDetailActions } from "@/components/outfit/OutfitDetailActions";
import { CommentForm } from "@/components/outfit/CommentForm";
import { avatarPlaceholder } from "@/lib/placeholder";

export default async function OutfitDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const [outfit, session] = await Promise.all([getOutfitById(id), auth()]);
  if (!outfit) notFound();

  const userId = session?.user?.id;
  const [liked, saved] = userId
    ? await Promise.all([
        prisma.like.findUnique({ where: { userId_outfitId: { userId, outfitId: id } } }),
        prisma.savedOutfit.findUnique({ where: { userId_outfitId: { userId, outfitId: id } } }),
      ])
    : [null, null];

  const ownerAvatar = outfit.owner.avatarUrl ?? avatarPlaceholder(outfit.owner.name ?? outfit.owner.username);

  return (
    <div className="mx-auto max-w-[1100px] px-5 py-10 sm:px-8">
      <div className="grid gap-10 lg:grid-cols-[1fr_1.1fr]">
        <div className="grid grid-cols-2 gap-2">
          {outfit.items.map((item) => (
            <div key={item.id} className="relative aspect-[3/4] overflow-hidden bg-line-soft">
              <Image src={item.product.imageUrl} alt={item.product.name} fill unoptimized className="object-cover" />
            </div>
          ))}
        </div>

        <div>
          <Link
            href={`/profile/${outfit.owner.username}`}
            className="flex items-center gap-2 text-sm text-ink-soft hover:text-ink"
          >
            <span className="relative h-8 w-8 overflow-hidden rounded-full bg-line-soft">
              <Image src={ownerAvatar} alt={outfit.owner.username} fill unoptimized className="object-cover" />
            </span>
            {outfit.owner.name ?? outfit.owner.username}
          </Link>

          <h1 className="mt-4 font-display text-4xl">{outfit.name}</h1>

          <div className="mt-3 flex items-center gap-6">
            <span className="text-xl text-ink">{formatPrice(outfit.totalPrice)}</span>
            <span className="text-sm text-ink-faint">{outfit.compatibility}% compatibility</span>
          </div>

          <div className="mt-5">
            <OutfitDetailActions
              outfitId={outfit.id}
              authenticated={Boolean(userId)}
              initiallyLiked={Boolean(liked)}
              initiallySaved={Boolean(saved)}
              likeCount={outfit.likes.length}
            />
          </div>

          <div className="mt-8 border-t border-line-soft pt-6">
            <p className="mb-3 text-xs font-medium uppercase tracking-[0.12em] text-ink-faint">Pieces</p>
            <ul className="flex flex-col gap-3">
              {outfit.items.map((item) => (
                <li key={item.id}>
                  <Link
                    href={`/product/${item.product.id}`}
                    className="flex items-center justify-between text-sm hover:text-ink"
                  >
                    <span className="text-ink-soft">
                      <span className="font-semibold uppercase tracking-[0.06em] text-ink">
                        {item.product.brand.name}
                      </span>{" "}
                      — {item.product.name}
                    </span>
                    <span>{formatPrice(item.product.price, item.product.currency)}</span>
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div className="mt-8 border-t border-line-soft pt-6">
            <p className="mb-3 text-xs font-medium uppercase tracking-[0.12em] text-ink-faint">
              Comments ({outfit.comments.length})
            </p>
            <ul className="flex flex-col gap-4">
              {outfit.comments.map((c) => (
                <li key={c.id} className="text-sm">
                  <span className="font-semibold text-ink">{c.user.name ?? c.user.username}</span>{" "}
                  <span className="text-ink-soft">{c.body}</span>
                </li>
              ))}
              {outfit.comments.length === 0 && (
                <li className="text-sm text-ink-faint">Be the first to comment.</li>
              )}
            </ul>
            <CommentForm outfitId={outfit.id} authenticated={Boolean(userId)} />
          </div>
        </div>
      </div>
    </div>
  );
}
