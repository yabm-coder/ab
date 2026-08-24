import { cn } from "@/lib/utils";

export function Input({ className, ...props }: React.InputHTMLAttributes<HTMLInputElement>) {
  return (
    <input
      className={cn(
        "w-full border border-line bg-paper-raised px-4 py-2.5 text-sm text-ink placeholder:text-ink-faint outline-none transition-colors focus:border-ink",
        className
      )}
      {...props}
    />
  );
}

export function Label({ className, ...props }: React.LabelHTMLAttributes<HTMLLabelElement>) {
  return (
    <label
      className={cn(
        "mb-1.5 block text-xs font-medium uppercase tracking-[0.1em] text-ink-soft",
        className
      )}
      {...props}
    />
  );
}
