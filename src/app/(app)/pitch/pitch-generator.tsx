"use client";

import { useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import {
  Wand2,
  RotateCw,
  Pencil,
  Copy,
  Check,
  Save,
  AlertCircle,
  Sparkles,
  Info,
} from "lucide-react";
import type { Brand, CollaborationType } from "@prisma/client";
import { Card, CardContent } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Select } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { COLLAB_TYPE_LABELS } from "@/lib/constants";
import { savePitchToCrm } from "./actions";

const TONES = [
  { value: "professional", label: "Professioneel" },
  { value: "enthusiastic", label: "Enthousiast" },
  { value: "casual", label: "Casual" },
] as const;

export function PitchGenerator({
  brands,
  monthlyLimit,
  pitchesUsed,
}: {
  brands: Brand[];
  monthlyLimit: number | null;
  pitchesUsed: number;
}) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const initialBrandId = searchParams.get("brandId") ?? brands[0]?.id ?? "";

  const [brandId, setBrandId] = useState(initialBrandId);
  const [collaborationType, setCollaborationType] = useState<CollaborationType>("UGC");
  const [tone, setTone] = useState<"professional" | "enthusiastic" | "casual">("professional");

  const [content, setContent] = useState("");
  const [source, setSource] = useState<"ai" | "demo" | null>(null);
  const [editing, setEditing] = useState(false);
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [copied, setCopied] = useState(false);
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const limitReached = monthlyLimit !== null && pitchesUsed >= monthlyLimit;
  const selectedBrand = brands.find((b) => b.id === brandId);

  async function handleGenerate() {
    if (!brandId) return;
    setLoading(true);
    setError(null);
    setSaved(false);
    try {
      const res = await fetch("/api/generate-pitch", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ brandId, collaborationType, tone }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error ?? "Er ging iets mis bij het genereren van de pitch.");
        return;
      }
      setContent(data.content);
      setSource(data.source);
      setEditing(false);
    } catch {
      setError("Er ging iets mis. Probeer het opnieuw.");
    } finally {
      setLoading(false);
    }
  }

  async function handleCopy() {
    await navigator.clipboard.writeText(content);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }

  async function handleSave() {
    if (!brandId) return;
    setSaving(true);
    setError(null);
    const result = await savePitchToCrm({ brandId, collaborationType, content });
    setSaving(false);
    if (result?.error) {
      setError(result.error);
      return;
    }
    setSaved(true);
    router.refresh();
  }

  return (
    <div className="grid gap-6 lg:grid-cols-5">
      <Card className="lg:col-span-2">
        <CardContent className="space-y-5 p-6">
          <div>
            <Label htmlFor="brand">Merk</Label>
            <Select
              id="brand"
              value={brandId}
              onChange={(e) => {
                setBrandId(e.target.value);
                setContent("");
                setSource(null);
              }}
            >
              {brands.map((brand) => (
                <option key={brand.id} value={brand.id}>
                  {brand.name}
                </option>
              ))}
            </Select>
          </div>

          <div>
            <Label htmlFor="collab">Samenwerkingstype</Label>
            <Select
              id="collab"
              value={collaborationType}
              onChange={(e) => setCollaborationType(e.target.value as CollaborationType)}
            >
              {Object.entries(COLLAB_TYPE_LABELS).map(([key, label]) => (
                <option key={key} value={key}>
                  {label}
                </option>
              ))}
            </Select>
          </div>

          <div>
            <Label htmlFor="tone">Toon</Label>
            <Select id="tone" value={tone} onChange={(e) => setTone(e.target.value as typeof tone)}>
              {TONES.map((t) => (
                <option key={t.value} value={t.value}>
                  {t.label}
                </option>
              ))}
            </Select>
          </div>

          {selectedBrand && (
            <div className="rounded-xl bg-slate-50 p-3 text-xs text-slate-500">
              <p className="font-medium text-slate-700">{selectedBrand.name}</p>
              <p className="mt-1 line-clamp-3">{selectedBrand.description}</p>
            </div>
          )}

          {monthlyLimit !== null && (
            <p className="flex items-center gap-1.5 text-xs text-slate-400">
              <Info className="h-3.5 w-3.5" />
              {pitchesUsed} / {monthlyLimit} AI-pitches gebruikt deze maand
            </p>
          )}

          <Button
            onClick={handleGenerate}
            disabled={loading || !brandId || limitReached}
            className="w-full"
            size="lg"
          >
            <Wand2 className="h-4 w-4" />
            {loading ? "Pitch genereren..." : "Genereer pitch"}
          </Button>
          {limitReached && (
            <p className="text-xs text-rose-600">
              Je hebt je maandelijkse limiet bereikt.{" "}
              <a href="/pricing" className="underline">
                Bekijk plannen
              </a>
              .
            </p>
          )}
        </CardContent>
      </Card>

      <Card className="lg:col-span-3">
        <CardContent className="p-6">
          {error && (
            <div className="mb-4 flex items-center gap-2 rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-sm text-rose-700">
              <AlertCircle className="h-4 w-4 flex-shrink-0" />
              {error}
            </div>
          )}

          {!content && !loading && (
            <div className="flex flex-col items-center justify-center py-16 text-center">
              <div className="flex h-12 w-12 items-center justify-center rounded-full bg-brand-50 text-brand-600">
                <Sparkles className="h-5 w-5" />
              </div>
              <p className="mt-4 text-sm font-medium text-slate-700">Nog geen pitch gegenereerd</p>
              <p className="mt-1 max-w-sm text-sm text-slate-500">
                Kies een merk en samenwerkingstype en klik op &quot;Genereer pitch&quot;.
              </p>
            </div>
          )}

          {loading && (
            <div className="flex flex-col items-center justify-center py-16 text-center">
              <div className="h-8 w-8 animate-spin rounded-full border-2 border-brand-200 border-t-brand-600" />
              <p className="mt-4 text-sm text-slate-500">Pitch wordt gegenereerd...</p>
            </div>
          )}

          {content && !loading && (
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <Badge variant={source === "ai" ? "brand" : "outline"}>
                  {source === "ai" ? "AI-gegenereerd" : "Demo-pitch (geen AI-key ingesteld)"}
                </Badge>
                <p className="text-xs text-slate-400">Controleer altijd voor je verstuurt</p>
              </div>

              {editing ? (
                <Textarea
                  value={content}
                  onChange={(e) => setContent(e.target.value)}
                  rows={14}
                  className="font-mono text-sm"
                />
              ) : (
                <div className="whitespace-pre-wrap rounded-xl border border-slate-200 bg-slate-50/50 p-4 text-sm text-slate-700">
                  {content}
                </div>
              )}

              <div className="flex flex-wrap gap-2">
                <Button variant="outline" size="sm" onClick={handleGenerate} disabled={loading}>
                  <RotateCw className="h-4 w-4" /> Regenerate
                </Button>
                <Button variant="outline" size="sm" onClick={() => setEditing((v) => !v)}>
                  <Pencil className="h-4 w-4" /> {editing ? "Klaar met bewerken" : "Edit"}
                </Button>
                <Button variant="outline" size="sm" onClick={handleCopy}>
                  {copied ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
                  {copied ? "Gekopieerd" : "Copy pitch"}
                </Button>
                <Button size="sm" onClick={handleSave} disabled={saving || saved}>
                  <Save className="h-4 w-4" /> {saved ? "Opgeslagen in CRM" : "Save to CRM"}
                </Button>
              </div>
              <p className="text-xs text-slate-400">
                CollabMatch verstuurt niets automatisch. Kopieer de pitch en verstuur &apos;m zelf via
                e-mail of DM wanneer jij er klaar voor bent.
              </p>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
