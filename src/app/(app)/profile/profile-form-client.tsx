"use client";

import { CreatorProfileForm, type CreatorProfileFormValues } from "@/components/profile/creator-profile-form";
import { updateProfile } from "./actions";

export function ProfileFormClient({
  defaultValues,
}: {
  defaultValues: Partial<CreatorProfileFormValues>;
}) {
  return (
    <CreatorProfileForm
      submitLabel="Wijzigingen opslaan"
      defaultValues={defaultValues}
      onSubmit={updateProfile}
    />
  );
}
