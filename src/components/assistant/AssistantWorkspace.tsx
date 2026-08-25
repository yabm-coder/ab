"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { AssistantForm } from "@/components/assistant/AssistantForm";
import { AssistantLoading } from "@/components/assistant/AssistantLoading";
import { AssistantResult } from "@/components/assistant/AssistantResult";
import { useToast } from "@/components/layout/Toast";
import { Button } from "@/components/ui/Button";
import type { BuilderItem } from "@/lib/types";
import type { GeneratedOutfitDTO } from "@/lib/ai/types";

const DRAFT_KEY = "stylematch:builder-draft";

type Stage = "form" | "loading" | "result" | "error";

export function AssistantWorkspace({ hasWardrobeItems }: { hasWardrobeItems: boolean }) {
  const router = useRouter();
  const toast = useToast();
  const [stage, setStage] = useState<Stage>("form");
  const [prompt, setPrompt] = useState("");
  const [outfit, setOutfit] = useState<GeneratedOutfitDTO | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  async function generate(nextPrompt: string) {
    setPrompt(nextPrompt);
    setStage("loading");
    setErrorMessage(null);

    const res = await fetch("/api/ai/generate-outfit", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ prompt: nextPrompt }),
    });
    const data = await res.json().catch(() => ({}));

    if (!res.ok) {
      setErrorMessage(data.error ?? "We couldn't create your outfit right now.");
      setStage("error");
      return;
    }
    setOutfit(data.outfit);
    setStage("result");
  }

  function replaceItem(zone: string, replacement: BuilderItem) {
    setOutfit((current) => {
      if (!current) return current;
      const items = current.items.filter((i) => i.zone !== zone).concat({ ...replacement, zone });
      const totalPrice = Math.round(items.reduce((sum, i) => sum + i.price, 0) * 100) / 100;
      return { ...current, items, totalPrice };
    });
  }

  async function saveOutfit() {
    if (!outfit) return;
    setSaving(true);
    const res = await fetch("/api/outfits", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        name: outfit.title,
        isPublic: true,
        items: outfit.items.map((i) => ({ source: i.source, id: i.id, zone: i.zone })),
      }),
    });
    setSaving(false);
    if (!res.ok) {
      const data = await res.json().catch(() => ({}));
      toast(data.error ?? "Could not save outfit", "error");
      return;
    }
    const data = await res.json();
    toast("Outfit saved");
    router.push(`/outfit/${data.outfit.id}`);
  }

  function editInBuilder() {
    if (!outfit) return;
    const picks: Record<string, { source: "catalog" | "wardrobe"; id: string }> = {};
    for (const item of outfit.items) {
      picks[item.zone] = { source: item.source, id: item.id };
    }
    sessionStorage.setItem(DRAFT_KEY, JSON.stringify(picks));
    router.push("/build");
  }

  if (stage === "loading") return <AssistantLoading />;

  if (stage === "error") {
    return (
      <div className="flex min-h-[50vh] flex-col items-center justify-center gap-4 px-6 text-center animate-fade-in-up">
        <p className="font-display text-2xl">We couldn&apos;t create your outfit right now.</p>
        <p className="max-w-sm text-sm text-ink-soft">{errorMessage}</p>
        <Button onClick={() => setStage("form")}>Try again</Button>
      </div>
    );
  }

  if (stage === "result" && outfit) {
    return (
      <AssistantResult
        outfit={outfit}
        onReplace={replaceItem}
        onSave={saveOutfit}
        onEditInBuilder={editInBuilder}
        onTryAnother={() => generate(prompt)}
        saving={saving}
      />
    );
  }

  return <AssistantForm hasWardrobeItems={hasWardrobeItems} onSubmit={generate} initialPrompt={prompt} />;
}
