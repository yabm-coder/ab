import { cn } from "@/lib/utils";

export function Badge({
  children,
  className,
  tone = "default",
}: {
  children: React.ReactNode;
  className?: string;
  tone?: "default" | "accent" | "gold" | "success";
}) {
  const tones = {
    default: "bg-line-soft text-ink-soft",
    accent: "bg-accent-soft text-accent",
    gold: "bg-[#f6efdf] text-gold-ink",
    success: "bg-[#e7f0e9] text-success",
  };
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full px-2.5 py-1 text-[10px] font-semibold uppercase tracking-[0.12em]",
        tones[tone],
        className
      )}
    >
      {children}
    </span>
  );
}
