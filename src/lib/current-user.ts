import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function getCurrentUser() {
  const session = await auth();
  if (!session?.user?.id) return null;

  const user = await prisma.user.findUnique({
    where: { id: session.user.id },
    include: { creatorProfile: true, subscription: true },
  });

  return user;
}

/** Use in server components/actions that require a logged-in user. */
export async function requireUser() {
  const user = await getCurrentUser();
  if (!user) redirect("/login");
  return user;
}

/** Use in pages that require a completed creator profile (most of the app). */
export async function requireCreatorProfile() {
  const user = await requireUser();
  if (!user.creatorProfile || !user.creatorProfile.onboardingCompleted) {
    redirect("/onboarding");
  }
  return { user, profile: user.creatorProfile };
}
