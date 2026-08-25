"use client";

import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { MoreHorizontal } from "lucide-react";
import { useToast } from "@/components/layout/Toast";
import { useConfirm } from "@/components/layout/ConfirmDialog";

export function OwnOutfitMenu({ outfitId, isPublic }: { outfitId: string; isPublic: boolean }) {
  const router = useRouter();
  const toast = useToast();
  const confirm = useConfirm();
  const [open, setOpen] = useState(false);
  const [busy, setBusy] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function onClick(e: MouseEvent) {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    }
    document.addEventListener("mousedown", onClick);
    return () => document.removeEventListener("mousedown", onClick);
  }, []);

  async function toggleVisibility(e: React.MouseEvent) {
    e.preventDefault();
    setBusy(true);
    const res = await fetch(`/api/outfits/${outfitId}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ isPublic: !isPublic }),
    });
    setBusy(false);
    setOpen(false);
    if (res.ok) {
      toast(isPublic ? "Outfit made private" : "Outfit shared to community");
      router.refresh();
    } else {
      toast("Couldn't update outfit — try again", "error");
    }
  }

  async function remove(e: React.MouseEvent) {
    e.preventDefault();
    setOpen(false);
    const ok = await confirm({
      title: "Delete this outfit?",
      description: "This can't be undone — it will disappear from the community feed and your profile.",
      confirmLabel: "Delete",
      tone: "danger",
    });
    if (!ok) return;
    setBusy(true);
    const res = await fetch(`/api/outfits/${outfitId}`, { method: "DELETE" });
    setBusy(false);
    setOpen(false);
    if (res.ok) {
      toast("Outfit deleted");
      router.refresh();
    } else {
      toast("Couldn't delete outfit — try again", "error");
    }
  }

  return (
    <div ref={ref} className="relative">
      <button
        onClick={(e) => {
          e.preventDefault();
          setOpen((v) => !v);
        }}
        disabled={busy}
        aria-label="Outfit options"
        className="flex h-8 w-8 items-center justify-center bg-paper/90 text-ink shadow-sm hover:bg-paper"
      >
        <MoreHorizontal size={16} />
      </button>
      {open && (
        <div className="absolute right-0 top-9 w-44 border border-line bg-paper-raised py-1 text-sm shadow-sm animate-fade-in-up">
          <button
            onClick={toggleVisibility}
            className="block w-full px-3 py-2 text-left text-ink hover:bg-line-soft"
          >
            {isPublic ? "Make private" : "Share to community"}
          </button>
          <button
            onClick={remove}
            className="block w-full px-3 py-2 text-left text-accent hover:bg-line-soft"
          >
            Delete outfit
          </button>
        </div>
      )}
    </div>
  );
}
