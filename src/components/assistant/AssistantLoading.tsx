"use client";

import { useEffect, useState } from "react";
import { Check } from "lucide-react";
import { cn } from "@/lib/utils";

const STEPS = [
  "Analyzing your style",
  "Finding matching pieces",
  "Balancing your outfit",
  "Finalizing your look",
];

const STEP_DURATION_MS = 1400;

export function AssistantLoading() {
  const [activeIndex, setActiveIndex] = useState(0);

  useEffect(() => {
    if (activeIndex >= STEPS.length - 1) return;
    const timer = setTimeout(() => setActiveIndex((i) => i + 1), STEP_DURATION_MS);
    return () => clearTimeout(timer);
  }, [activeIndex]);

  return (
    <div className="flex min-h-[50vh] flex-col items-center justify-center px-6 text-center animate-fade-in-up">
      <p className="font-display text-3xl">Styling your look…</p>
      <div className="mt-8 flex flex-col gap-3">
        {STEPS.map((step, i) => (
          <div
            key={step}
            className={cn(
              "flex items-center gap-3 text-sm transition-opacity duration-300",
              i <= activeIndex ? "opacity-100" : "opacity-30"
            )}
          >
            <span
              className={cn(
                "flex h-5 w-5 shrink-0 items-center justify-center rounded-full border",
                i < activeIndex
                  ? "border-ink bg-ink text-paper"
                  : i === activeIndex
                    ? "border-ink"
                    : "border-line"
              )}
            >
              {i < activeIndex ? (
                <Check size={12} />
              ) : i === activeIndex ? (
                <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-ink" />
              ) : null}
            </span>
            <span className={i <= activeIndex ? "text-ink" : "text-ink-faint"}>{step}</span>
          </div>
        ))}
      </div>
    </div>
  );
}
