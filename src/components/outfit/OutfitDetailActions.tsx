"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { Heart, Bookmark, Share2 } from "lucide-react";
import { cn } from "@/lib/utils";

export function OutfitDetailActions({
  outfitId,
  authenticated,
  initiallyLiked,
  initiallySaved,
  likeCount,
}: {
  outfitId: string;
  authenticated: boolean;
  initiallyLiked: boolean;
  initiallySaved: boolean;
  likeCount: number;
}) {
  const router = useRouter();
  const [liked, setLiked] = useState(initiallyLiked);
  const [saved, setSaved] = useState(initiallySaved);
  const [count, setCount] = useState(likeCount);
  const [copied, setCopied] = useState(false);

  function requireAuth() {
    router.push(`/login?callbackUrl=/outfit/${outfitId}`);
  }

  async function toggleLike() {
    if (!authenticated) return requireAuth();
    setLiked((v) => !v);
    setCount((c) => c + (liked ? -1 : 1));
    const res = await fetch(`/api/outfits/${outfitId}/like`, { method: "POST" });
    if (res.ok) {
      const data = await res.json();
      setLiked(data.liked);
      setCount(data.count);
    }
  }

  async function toggleSave() {
    if (!authenticated) return requireAuth();
    setSaved((v) => !v);
    const res = await fetch(`/api/outfits/${outfitId}/save`, { method: "POST" });
    if (res.ok) {
      const data = await res.json();
      setSaved(data.saved);
    }
  }

  async function share() {
    const url = window.location.href;
    if (navigator.share) {
      await navigator.share({ url, title: "StyleMatch outfit" }).catch(() => {});
      return;
    }
    await navigator.clipboard.writeText(url);
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  }

  return (
    <div className="flex items-center gap-4">
      <button
        onClick={toggleLike}
        className={cn("flex items-center gap-1.5 text-sm", liked ? "text-accent" : "text-ink-soft hover:text-ink")}
      >
        <Heart size={18} strokeWidth={1.5} fill={liked ? "currentColor" : "none"} />
        {count.toLocaleString("nl-NL")}
      </button>
      <button
        onClick={toggleSave}
        className={cn("flex items-center gap-1.5 text-sm", saved ? "text-ink" : "text-ink-soft hover:text-ink")}
      >
        <Bookmark size={18} strokeWidth={1.5} fill={saved ? "currentColor" : "none"} />
        {saved ? "Saved" : "Save"}
      </button>
      <button onClick={share} className="flex items-center gap-1.5 text-sm text-ink-soft hover:text-ink">
        <Share2 size={18} strokeWidth={1.5} />
        {copied ? "Copied!" : "Share"}
      </button>
    </div>
  );
}
