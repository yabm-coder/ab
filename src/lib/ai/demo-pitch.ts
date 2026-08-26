import type { Brand, CreatorProfile, CollaborationType } from "@prisma/client";
import { COLLAB_TYPE_LABELS } from "@/lib/constants";

const COLLAB_INTROS: Record<CollaborationType, string> = {
  UGC: "een aantal authentieke UGC-video's te maken die jullie kunnen inzetten in advertenties en op social media",
  INSTAGRAM: "een Instagram-samenwerking te doen, bijvoorbeeld via een post en stories",
  TIKTOK: "een TikTok-video te maken die past bij jullie merk en mijn contentstijl",
  PRODUCT_REVIEW: "een eerlijke productreview te delen met mijn publiek",
  AFFILIATE: "te starten met een affiliate-samenwerking, zodat we allebei profiteren van de resultaten",
  OTHER: "te onderzoeken welke vorm van samenwerking het beste bij ons beiden past",
};

/**
 * Deterministic, template-based pitch used when no AI API key is configured.
 * Clearly a fallback — not a real AI generation — but keeps the product fully
 * usable in local/offline development.
 */
export function generateDemoPitch({
  profile,
  brand,
  collaborationType,
}: {
  profile: CreatorProfile;
  brand: Brand;
  collaborationType: CollaborationType;
}): string {
  const collabLabel = COLLAB_TYPE_LABELS[collaborationType];
  const collabIntro = COLLAB_INTROS[collaborationType];
  const followersText =
    profile.followers >= 1000
      ? `${Math.round(profile.followers / 1000)}K`
      : `${profile.followers}`;

  return `Onderwerp: Samenwerking met ${profile.creatorName} x ${brand.name}

Hoi ${brand.name}-team,

Mijn naam is ${profile.creatorName} en ik maak content in de ${profile.niche.toLowerCase()}-niche vanuit ${profile.location}. Ik volg ${brand.name} al een tijdje en jullie ${brand.description.toLowerCase()} sluit goed aan op wat mijn publiek interessant vindt.

Met ${followersText} volgers en een gemiddelde engagement rate van ${profile.engagementRate}% bereik ik ${
    profile.targetAudience || "een betrokken en relevante doelgroep"
  }. Ik denk dat een samenwerking in de vorm van ${collabLabel.toLowerCase()} goed zou passen: ik zou graag ${collabIntro}.

Ik ga graag met jullie in gesprek om te kijken wat de mogelijkheden zijn, inclusief een passend voorstel qua vergoeding binnen jullie budget.

Benieuwd naar jullie reactie!

Groet,
${profile.creatorName}
${profile.instagram ? `Instagram: ${profile.instagram}` : ""}${
    profile.tiktok ? `\nTikTok: ${profile.tiktok}` : ""
  }${profile.website ? `\nWebsite: ${profile.website}` : ""}`;
}
