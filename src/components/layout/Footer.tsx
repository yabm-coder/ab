import Link from "next/link";

export function Footer() {
  return (
    <footer className="mt-24 border-t border-line pb-24 pt-12 lg:pb-12">
      <div className="mx-auto max-w-[1400px] px-5 sm:px-8">
        <div className="flex flex-col gap-10 sm:flex-row sm:justify-between">
          <div>
            <span className="font-display text-lg">STYLEMATCH</span>
            <p className="mt-2 max-w-xs text-sm text-ink-soft">
              Mix every brand. Build every look. Make it yours.
            </p>
          </div>
          <div className="grid grid-cols-2 gap-8 text-sm sm:grid-cols-3">
            <div className="flex flex-col gap-2">
              <span className="mb-1 text-xs font-medium uppercase tracking-[0.12em] text-ink-faint">
                Explore
              </span>
              <Link href="/discover" className="text-ink-soft hover:text-ink">Discover</Link>
              <Link href="/brands" className="text-ink-soft hover:text-ink">Brands</Link>
              <Link href="/community" className="text-ink-soft hover:text-ink">Community</Link>
            </div>
            <div className="flex flex-col gap-2">
              <span className="mb-1 text-xs font-medium uppercase tracking-[0.12em] text-ink-faint">
                You
              </span>
              <Link href="/build" className="text-ink-soft hover:text-ink">Build Outfit</Link>
              <Link href="/wardrobe" className="text-ink-soft hover:text-ink">Wardrobe</Link>
              <Link href="/wishlist" className="text-ink-soft hover:text-ink">Wishlist</Link>
            </div>
          </div>
        </div>
        <div className="mt-10 flex flex-col gap-2 border-t border-line-soft pt-6 text-xs text-ink-faint sm:flex-row sm:justify-between">
          <span>© {new Date().getFullYear()} StyleMatch</span>
          <span>Product data via demo catalog — live retailer feed integration in progress</span>
        </div>
      </div>
    </footer>
  );
}
