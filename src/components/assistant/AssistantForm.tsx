"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { cn } from "@/lib/utils";

const QUICK_PROMPTS = [
  "Quiet luxury under €500",
  "Streetwear under €300",
  "Date night, minimal but luxe",
  "Minimal summer outfit",
  "Build around my sneakers",
  "Use my wardrobe",
  "Office look under €400",
  "Winter outfit under €700",
];

export function AssistantForm({
  hasWardrobeItems,
  onSubmit,
  initialPrompt = "",
}: {
  hasWardrobeItems: boolean;
  onSubmit: (prompt: string) => void;
  initialPrompt?: string;
}) {
  const [prompt, setPrompt] = useState(initialPrompt);

  function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!prompt.trim()) return;
    onSubmit(prompt.trim());
  }

  return (
    <div className="animate-fade-in-up">
      <p className="text-xs font-medium uppercase tracking-[0.3em] text-ink-faint">AI Style Assistant</p>
      <h1 className="mt-3 font-display text-4xl leading-tight sm:text-5xl">What are you wearing?</h1>
      <p className="mt-3 max-w-md text-base text-ink-soft">
        Tell us the look you&apos;re going for. We&apos;ll build it for you from real StyleMatch
        pieces{hasWardrobeItems ? " — and your own wardrobe, if you want." : "."}
      </p>

      <form onSubmit={submit} className="mt-8">
        <textarea
          value={prompt}
          onChange={(e) => setPrompt(e.target.value)}
          placeholder="Create a minimal summer outfit under €400…"
          rows={3}
          maxLength={500}
          aria-label="Describe the outfit you want"
          className="w-full resize-none border border-line bg-paper-raised px-5 py-4 text-lg text-ink placeholder:text-ink-faint outline-none transition-colors focus:border-ink"
        />
        <div className="mt-4 flex items-center justify-between gap-4">
          {!hasWardrobeItems && (
            <Link href="/wardrobe" className="text-xs text-ink-faint underline underline-offset-4 hover:text-ink">
              Add clothes to your wardrobe to build around them
            </Link>
          )}
          <button
            type="submit"
            disabled={!prompt.trim()}
            className={cn(
              "ml-auto flex items-center gap-2 border border-ink bg-ink px-6 py-3 text-xs font-semibold uppercase tracking-[0.14em] text-paper transition-colors hover:bg-accent hover:border-accent disabled:opacity-40"
            )}
          >
            Create my outfit
            <ArrowRight size={14} />
          </button>
        </div>
      </form>

      <div className="mt-10">
        <p className="mb-3 text-[11px] font-medium uppercase tracking-[0.12em] text-ink-faint">
          Or try one of these
        </p>
        <div className="flex flex-wrap gap-2">
          {QUICK_PROMPTS.map((q) => (
            <button
              key={q}
              type="button"
              onClick={() => setPrompt(q)}
              className="border border-line px-3 py-1.5 text-xs text-ink-soft transition-colors hover:border-ink hover:text-ink"
            >
              {q}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
