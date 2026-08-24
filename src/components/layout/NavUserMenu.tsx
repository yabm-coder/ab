"use client";

import Link from "next/link";
import { useState, useRef, useEffect } from "react";
import { signOut } from "next-auth/react";
import { User, Heart } from "lucide-react";

export function NavUserMenu({
  authenticated,
  username,
}: {
  authenticated: boolean;
  username?: string;
  image?: string;
}) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function onClick(e: MouseEvent) {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    }
    document.addEventListener("mousedown", onClick);
    return () => document.removeEventListener("mousedown", onClick);
  }, []);

  return (
    <div className="flex items-center gap-1">
      <Link
        href="/wishlist"
        aria-label="Wishlist"
        className="hidden h-9 w-9 items-center justify-center text-ink-soft transition-colors hover:text-ink sm:flex"
      >
        <Heart size={18} strokeWidth={1.5} />
      </Link>

      {authenticated ? (
        <div className="relative" ref={ref}>
          <button
            onClick={() => setOpen((v) => !v)}
            aria-label="Profile menu"
            className="flex h-9 w-9 items-center justify-center border border-line text-ink-soft transition-colors hover:border-ink hover:text-ink"
          >
            <User size={16} strokeWidth={1.5} />
          </button>
          {open && (
            <div className="absolute right-0 top-11 w-48 border border-line bg-paper-raised py-1 shadow-[0_8px_24px_rgba(20,18,15,0.08)] animate-fade-in-up">
              <Link
                href={`/profile/${username ?? ""}`}
                className="block px-4 py-2.5 text-sm text-ink hover:bg-line-soft"
                onClick={() => setOpen(false)}
              >
                My profile
              </Link>
              <Link
                href="/wardrobe"
                className="block px-4 py-2.5 text-sm text-ink hover:bg-line-soft"
                onClick={() => setOpen(false)}
              >
                Wardrobe
              </Link>
              <button
                onClick={() => signOut({ callbackUrl: "/" })}
                className="block w-full px-4 py-2.5 text-left text-sm text-ink hover:bg-line-soft"
              >
                Sign out
              </button>
            </div>
          )}
        </div>
      ) : (
        <Link
          href="/login"
          className="flex h-9 w-9 items-center justify-center text-ink-soft transition-colors hover:text-ink"
          aria-label="Sign in"
        >
          <User size={18} strokeWidth={1.5} />
        </Link>
      )}
    </div>
  );
}
