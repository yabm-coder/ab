import type { Metadata } from "next";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { requireCreatorProfile } from "@/lib/current-user";
import { toList } from "@/lib/list";
import { ProfileFormClient } from "./profile-form-client";

export const metadata: Metadata = {
  title: "Mijn profiel",
};

export default async function ProfilePage() {
  const { profile } = await requireCreatorProfile();
  if (!profile) return null;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight text-slate-900">Mijn profiel</h1>
        <p className="mt-1 text-sm text-slate-500">
          Houd je creatorprofiel actueel voor de beste merkmatches en pitches.
        </p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Creatorprofiel</CardTitle>
          <CardDescription>
            Deze gegevens worden gebruikt om merken te matchen en AI-pitches te personaliseren.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <ProfileFormClient
            defaultValues={{
              fullName: profile.fullName,
              creatorName: profile.creatorName,
              instagram: profile.instagram ?? "",
              tiktok: profile.tiktok ?? "",
              website: profile.website ?? "",
              niche: profile.niche,
              location: profile.location,
              followers: profile.followers,
              avgViews: profile.avgViews,
              engagementRate: profile.engagementRate,
              targetAudience: profile.targetAudience,
              contentCategories: toList(profile.contentCategories),
              desiredBrands: profile.desiredBrands,
              desiredCollaborations: toList(profile.desiredCollaborations),
            }}
          />
        </CardContent>
      </Card>
    </div>
  );
}
