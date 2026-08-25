import { Button } from "@/components/ui/Button";

export default function NotFound() {
  return (
    <div className="mx-auto flex min-h-[70vh] max-w-md flex-col items-center justify-center gap-4 px-6 text-center">
      <p className="text-xs font-medium uppercase tracking-[0.2em] text-ink-faint">404</p>
      <p className="font-display text-3xl">This page doesn&apos;t exist</p>
      <p className="text-sm text-ink-soft">
        The link might be broken, or the page may have moved. Let&apos;s get you back to
        building outfits.
      </p>
      <div className="mt-2 flex gap-3">
        <Button href="/discover">Discover</Button>
        <Button href="/" variant="secondary">
          Go home
        </Button>
      </div>
    </div>
  );
}
