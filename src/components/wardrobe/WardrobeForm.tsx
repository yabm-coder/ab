"use client";

import { useRef, useState } from "react";
import { useRouter } from "next/navigation";
import Image from "next/image";
import { Input, Label } from "@/components/ui/Input";
import { Button } from "@/components/ui/Button";

type Facet = { slug: string; name: string };

export function WardrobeForm({ categories }: { categories: Facet[] }) {
  const router = useRouter();
  const fileRef = useRef<HTMLInputElement>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [uploading, setUploading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [open, setOpen] = useState(false);

  const [form, setForm] = useState({
    brand: "",
    categorySlug: categories[0]?.slug ?? "",
    color: "",
    size: "",
    price: "",
    purchaseDate: "",
  });
  const [imageUrl, setImageUrl] = useState<string | null>(null);

  async function onFileChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    setPreview(URL.createObjectURL(file));
    setUploading(true);
    setError(null);
    const body = new FormData();
    body.append("file", file);
    const res = await fetch("/api/upload", { method: "POST", body });
    setUploading(false);
    if (!res.ok) {
      const data = await res.json().catch(() => ({}));
      setError(data.error ?? "Upload failed.");
      return;
    }
    const data = await res.json();
    setImageUrl(data.url);
  }

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!form.brand || !form.color) {
      setError("Brand and color are required.");
      return;
    }
    setSaving(true);
    setError(null);
    const res = await fetch("/api/wardrobe", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        brand: form.brand,
        categorySlug: form.categorySlug || undefined,
        color: form.color,
        size: form.size || undefined,
        price: form.price ? Number(form.price) : undefined,
        purchaseDate: form.purchaseDate || undefined,
        imageUrl: imageUrl ?? undefined,
      }),
    });
    setSaving(false);
    if (!res.ok) {
      const data = await res.json().catch(() => ({}));
      setError(data.error ?? "Could not add item.");
      return;
    }
    setForm({ brand: "", categorySlug: categories[0]?.slug ?? "", color: "", size: "", price: "", purchaseDate: "" });
    setImageUrl(null);
    setPreview(null);
    setOpen(false);
    router.refresh();
  }

  if (!open) {
    return (
      <Button onClick={() => setOpen(true)} className="mb-8">
        Add item to wardrobe
      </Button>
    );
  }

  return (
    <form onSubmit={submit} className="mb-10 grid gap-5 border border-line bg-paper-raised p-6 sm:grid-cols-[160px_1fr]">
      <div>
        <Label>Photo</Label>
        <button
          type="button"
          onClick={() => fileRef.current?.click()}
          className="relative flex aspect-[3/4] w-full items-center justify-center overflow-hidden border border-dashed border-line bg-paper text-xs text-ink-faint"
        >
          {preview ? (
            <Image src={preview} alt="Preview" fill className="object-cover" unoptimized />
          ) : uploading ? (
            "Uploading…"
          ) : (
            "Upload photo"
          )}
        </button>
        <input ref={fileRef} type="file" accept="image/png,image/jpeg,image/webp" className="hidden" onChange={onFileChange} />
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <Label htmlFor="brand">Brand</Label>
          <Input id="brand" required value={form.brand} onChange={(e) => setForm((f) => ({ ...f, brand: e.target.value }))} />
        </div>
        <div>
          <Label htmlFor="category">Category</Label>
          <select
            id="category"
            value={form.categorySlug}
            onChange={(e) => setForm((f) => ({ ...f, categorySlug: e.target.value }))}
            className="w-full border border-line bg-paper-raised px-4 py-2.5 text-sm outline-none focus:border-ink"
          >
            {categories.map((c) => (
              <option key={c.slug} value={c.slug}>
                {c.name}
              </option>
            ))}
          </select>
        </div>
        <div>
          <Label htmlFor="color">Color</Label>
          <Input id="color" required value={form.color} onChange={(e) => setForm((f) => ({ ...f, color: e.target.value }))} />
        </div>
        <div>
          <Label htmlFor="size">Size</Label>
          <Input id="size" value={form.size} onChange={(e) => setForm((f) => ({ ...f, size: e.target.value }))} />
        </div>
        <div>
          <Label htmlFor="price">Price (EUR)</Label>
          <Input id="price" type="number" min="0" value={form.price} onChange={(e) => setForm((f) => ({ ...f, price: e.target.value }))} />
        </div>
        <div>
          <Label htmlFor="purchaseDate">Purchase date</Label>
          <Input id="purchaseDate" type="date" value={form.purchaseDate} onChange={(e) => setForm((f) => ({ ...f, purchaseDate: e.target.value }))} />
        </div>

        {error && <p className="text-sm text-accent sm:col-span-2">{error}</p>}

        <div className="flex gap-3 sm:col-span-2">
          <Button type="submit" disabled={saving || uploading}>
            {saving ? "Saving…" : "Add to wardrobe"}
          </Button>
          <Button type="button" variant="ghost" onClick={() => setOpen(false)}>
            Cancel
          </Button>
        </div>
      </div>
    </form>
  );
}
