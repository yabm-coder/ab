"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { Button } from "@/components/ui/Button";

export function CommentForm({ outfitId, authenticated }: { outfitId: string; authenticated: boolean }) {
  const router = useRouter();
  const [value, setValue] = useState("");
  const [loading, setLoading] = useState(false);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!authenticated) {
      router.push(`/login?callbackUrl=/outfit/${outfitId}`);
      return;
    }
    if (!value.trim()) return;
    setLoading(true);
    const res = await fetch(`/api/outfits/${outfitId}/comments`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ body: value.trim() }),
    });
    setLoading(false);
    if (res.ok) {
      setValue("");
      router.refresh();
    }
  }

  return (
    <form onSubmit={submit} className="mt-4 flex gap-2">
      <input
        value={value}
        onChange={(e) => setValue(e.target.value)}
        placeholder={authenticated ? "Add a comment…" : "Sign in to comment…"}
        className="flex-1 border border-line bg-paper-raised px-3 py-2 text-sm outline-none focus:border-ink"
      />
      <Button type="submit" size="sm" disabled={loading}>
        Post
      </Button>
    </form>
  );
}
