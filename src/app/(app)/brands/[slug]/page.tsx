import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Link from "next/link";
import { ArrowLeft, BookmarkCheck, Bookmark, Euro, Globe, MapPin, Sparkles, Wand2 } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { requireCreatorProfile } from "@/lib/current-user";
import { prisma } from "@/lib/prisma";
import { scoreBrandForProfile } from "@/lib/matching";
import { toList } from "@/lib/list";
import { COLLAB_TYPE_LABELS } from "@/lib/constants";
import { gradientFor, initials } from "@/lib/utils";
import { saveBrand } from "../actions";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const brand = await prisma.brand.findUnique({ where: { slug } });
  return { title: brand ? brand.name : "Merk" };
}

export default async function BrandDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const { profile } = await requireCreatorProfile();
  if (!profile) return null;

  const brand = await prisma.brand.findUnique({ where: { slug } });
  if (!brand) notFound();

  const saved = await prisma.savedBrand.findUnique({
    where: { creatorProfileId_brandId: { creatorProfileId: profile.id, brandId: brand.id } },
  });

  const { reasons } = scoreBrandForProfile(profile, brand);
  const collabTypes = toList(brand.collaborationTypes);
  const saveWithId = saveBrand.bind(null, brand.id);

  return (
    <div className="space-y-6">
      <Link href="/brands" className="inline-flex items-center gap-1.5 text-sm text-slate-500 hover:text-slate-900">
        <ArrowLeft className="h-4 w-4" /> Terug naar merken
      </Link>

      <Card className="p-8">
        <div className="flex flex-col items-start justify-between gap-6 sm:flex-row">
          <div className="flex items-start gap-4">
            <div
              className={`flex h-16 w-16 flex-shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br ${gradientFor(
                brand.name
              )} text-lg font-semibold text-white`}
            >
              {initials(brand.name)}
            </div>
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <h1 className="text-2xl font-semibold tracking-tight text-slate-900">
                  {brand.name}
                </h1>
                <Badge variant="default">Demo merk</Badge>
              </div>
              <p className="mt-1 flex items-center gap-1.5 text-sm text-slate-500">
                <MapPin className="h-3.5 w-3.5" /> {brand.location}
                <span className="text-slate-300">&bull;</span>
                {brand.industry}
              </p>
            </div>
          </div>

          <div className="flex w-full gap-2 sm:w-auto">
            <form action={saveWithId} className="flex-1 sm:flex-none">
              <Button type="submit" variant="outline" className="w-full" disabled={!!saved}>
                {saved ? (
                  <>
                    <BookmarkCheck className="h-4 w-4" /> Opgeslagen
                  </>
                ) : (
                  <>
                    <Bookmark className="h-4 w-4" /> Opslaan
                  </>
                )}
              </Button>
            </form>
            <Button href={`/pitch?brandId=${brand.id}`} className="flex-1 sm:flex-none">
              <Wand2 className="h-4 w-4" /> Genereer pitch
            </Button>
          </div>
        </div>

        <p className="mt-6 max-w-3xl text-slate-600">{brand.description}</p>

        <div className="mt-6 flex flex-wrap gap-1.5">
          <Badge variant="outline">{brand.category}</Badge>
          {collabTypes.map((type) => (
            <Badge key={type} variant="outline">
              {COLLAB_TYPE_LABELS[type as keyof typeof COLLAB_TYPE_LABELS] ?? type}
            </Badge>
          ))}
        </div>
      </Card>

      <div className="grid gap-6 sm:grid-cols-2">
        <Card>
          <CardContent className="space-y-4 p-6">
            <h2 className="text-sm font-semibold text-slate-900">Merkdetails</h2>
            <dl className="space-y-3 text-sm">
              <div className="flex items-center justify-between">
                <dt className="flex items-center gap-2 text-slate-500">
                  <Euro className="h-4 w-4" /> Indicatief budget
                </dt>
                <dd className="font-medium text-slate-900">
                  €{brand.budgetMin} - €{brand.budgetMax}
                </dd>
              </div>
              <div className="flex items-center justify-between">
                <dt className="flex items-center gap-2 text-slate-500">
                  <Globe className="h-4 w-4" /> Website
                </dt>
                <dd className="font-medium text-brand-600">
                  <a href={brand.website} target="_blank" rel="noopener noreferrer">
                    {brand.website.replace("https://", "")}
                  </a>
                </dd>
              </div>
            </dl>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="space-y-3 p-6">
            <h2 className="flex items-center gap-2 text-sm font-semibold text-slate-900">
              <Sparkles className="h-4 w-4 text-brand-600" /> Waarom dit merk bij jou past
            </h2>
            <ul className="space-y-2">
              {reasons.map((reason) => (
                <li key={reason} className="flex items-start gap-2 text-sm text-slate-600">
                  <span className="mt-1.5 h-1.5 w-1.5 flex-shrink-0 rounded-full bg-brand-500" />
                  {reason}
                </li>
              ))}
            </ul>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
