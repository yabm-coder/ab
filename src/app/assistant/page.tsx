import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { AssistantWorkspace } from "@/components/assistant/AssistantWorkspace";

export const metadata: Metadata = {
  title: "AI Style Assistant",
  description: "Tell us the look you're going for. We'll build it from real StyleMatch pieces.",
  robots: { index: false },
};

export default async function AssistantPage() {
  const session = await auth();
  if (!session?.user?.id) redirect("/login?callbackUrl=/assistant");

  const wardrobeCount = await prisma.wardrobeItem.count({ where: { userId: session.user.id } });

  return (
    <div className="mx-auto max-w-[900px] px-5 py-10 sm:px-8 sm:py-16">
      <AssistantWorkspace hasWardrobeItems={wardrobeCount > 0} />
    </div>
  );
}
