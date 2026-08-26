"use client";

import { useRouter } from "next/navigation";
import { CreatorProfileForm } from "@/components/profile/creator-profile-form";
import { completeOnboarding } from "./actions";

export function OnboardingForm() {
  const router = useRouter();

  return (
    <CreatorProfileForm
      submitLabel="Profiel voltooien"
      defaultValues={{}}
      onSubmit={async (values) => {
        const result = await completeOnboarding(values);
        if (!result?.error) {
          router.refresh();
        }
        return result;
      }}
    />
  );
}
