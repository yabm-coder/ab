"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { Search, X } from "lucide-react";

export function NavSearch() {
  const [open, setOpen] = useState(false);
  const [value, setValue] = useState("");
  const router = useRouter();

  function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!value.trim()) return;
    router.push(`/discover?q=${encodeURIComponent(value.trim())}`);
    setOpen(false);
    setValue("");
  }

  if (!open) {
    return (
      <button
        aria-label="Search"
        onClick={() => setOpen(true)}
        className="flex h-9 w-9 items-center justify-center text-ink-soft transition-colors hover:text-ink"
      >
        <Search size={18} strokeWidth={1.5} />
      </button>
    );
  }

  return (
    <form
      onSubmit={submit}
      className="flex items-center gap-2 border border-ink bg-paper-raised px-3 py-1.5 animate-fade-in-up"
    >
      <Search size={15} strokeWidth={1.5} className="text-ink-faint" />
      <input
        autoFocus
        value={value}
        onChange={(e) => setValue(e.target.value)}
        placeholder="black prada jacket…"
        className="w-40 bg-transparent text-sm outline-none placeholder:text-ink-faint sm:w-56"
      />
      <button
        type="button"
        aria-label="Close search"
        onClick={() => setOpen(false)}
        className="text-ink-faint hover:text-ink"
      >
        <X size={15} strokeWidth={1.5} />
      </button>
    </form>
  );
}
