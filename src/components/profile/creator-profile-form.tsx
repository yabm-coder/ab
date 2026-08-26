"use client";

import { useState } from "react";
import { useForm, Controller } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { AlertCircle, CheckCircle2 } from "lucide-react";
import { creatorProfileSchema } from "@/lib/validations";
import type { z } from "zod";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Select } from "@/components/ui/select";
import { Label, FieldError, HelperText } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { ChipCheckbox } from "@/components/ui/chip-checkbox";
import { NICHES, COLLAB_TYPE_LABELS } from "@/lib/constants";

export type CreatorProfileFormValues = z.output<typeof creatorProfileSchema>;
type CreatorProfileFormInput = z.input<typeof creatorProfileSchema>;

const CONTENT_CATEGORIES = [
  "Mode",
  "Beauty",
  "Fitness",
  "Voeding",
  "Reizen",
  "Gaming",
  "Tech",
  "Lifestyle",
  "Ouderschap",
  "Comedy",
  "Duurzaamheid",
  "Financiën",
];

export function CreatorProfileForm({
  defaultValues,
  onSubmit,
  submitLabel,
  successMessage = "Wijzigingen opgeslagen",
}: {
  defaultValues: Partial<CreatorProfileFormInput>;
  onSubmit: (values: CreatorProfileFormValues) => Promise<{ error?: string; ok?: boolean } | void>;
  submitLabel: string;
  successMessage?: string;
}) {
  const [serverError, setServerError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);
  const [loading, setLoading] = useState(false);

  const {
    register,
    handleSubmit,
    control,
    formState: { errors },
  } = useForm<CreatorProfileFormInput, unknown, CreatorProfileFormValues>({
    resolver: zodResolver(creatorProfileSchema),
    defaultValues: {
      followers: 0,
      avgViews: 0,
      engagementRate: 0,
      contentCategories: [],
      desiredCollaborations: [],
      ...defaultValues,
    },
  });

  async function handle(values: CreatorProfileFormValues) {
    setServerError(null);
    setSuccess(false);
    setLoading(true);
    const result = await onSubmit(values).catch(() => null);
    setLoading(false);
    if (result?.error) {
      setServerError(result.error);
      return;
    }
    setSuccess(true);
  }

  return (
    <form onSubmit={handleSubmit(handle)} noValidate className="space-y-10">
      {serverError && (
        <div className="flex items-center gap-2 rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-sm text-rose-700">
          <AlertCircle className="h-4 w-4 flex-shrink-0" />
          {serverError}
        </div>
      )}
      {success && (
        <div className="flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-3.5 py-2.5 text-sm text-emerald-700">
          <CheckCircle2 className="h-4 w-4 flex-shrink-0" />
          {successMessage}
        </div>
      )}

      <section>
        <h2 className="text-base font-semibold text-slate-900">Basisgegevens</h2>
        <p className="mt-1 text-sm text-slate-500">Zo leren merken je kennen.</p>
        <div className="mt-5 grid gap-5 sm:grid-cols-2">
          <div>
            <Label htmlFor="fullName">Naam</Label>
            <Input id="fullName" placeholder="Je volledige naam" {...register("fullName")} />
            <FieldError>{errors.fullName?.message}</FieldError>
          </div>
          <div>
            <Label htmlFor="creatorName">Creatornaam</Label>
            <Input
              id="creatorName"
              placeholder="Je publieke naam / merknaam"
              {...register("creatorName")}
            />
            <FieldError>{errors.creatorName?.message}</FieldError>
          </div>
          <div>
            <Label htmlFor="instagram">Instagram</Label>
            <Input id="instagram" placeholder="@gebruikersnaam" {...register("instagram")} />
          </div>
          <div>
            <Label htmlFor="tiktok">TikTok</Label>
            <Input id="tiktok" placeholder="@gebruikersnaam" {...register("tiktok")} />
          </div>
          <div>
            <Label htmlFor="website">Website</Label>
            <Input id="website" placeholder="https://" {...register("website")} />
          </div>
          <div>
            <Label htmlFor="location">Locatie</Label>
            <Input id="location" placeholder="Bijv. Amsterdam" {...register("location")} />
            <FieldError>{errors.location?.message}</FieldError>
          </div>
          <div className="sm:col-span-2">
            <Label htmlFor="niche">Niche</Label>
            <Select id="niche" defaultValue="" {...register("niche")}>
              <option value="" disabled>
                Kies je belangrijkste niche
              </option>
              {NICHES.map((niche) => (
                <option key={niche} value={niche}>
                  {niche}
                </option>
              ))}
            </Select>
            <FieldError>{errors.niche?.message}</FieldError>
          </div>
        </div>
      </section>

      <section>
        <h2 className="text-base font-semibold text-slate-900">Publiek &amp; prestaties</h2>
        <p className="mt-1 text-sm text-slate-500">
          Indicatieve cijfers, gebruikt om je matches te verbeteren.
        </p>
        <div className="mt-5 grid gap-5 sm:grid-cols-3">
          <div>
            <Label htmlFor="followers">Aantal volgers</Label>
            <Input
              id="followers"
              type="number"
              min={0}
              {...register("followers", { valueAsNumber: true })}
            />
            <FieldError>{errors.followers?.message}</FieldError>
          </div>
          <div>
            <Label htmlFor="avgViews">Gemiddelde views</Label>
            <Input
              id="avgViews"
              type="number"
              min={0}
              {...register("avgViews", { valueAsNumber: true })}
            />
            <FieldError>{errors.avgViews?.message}</FieldError>
          </div>
          <div>
            <Label htmlFor="engagementRate">Engagement rate (%)</Label>
            <Input
              id="engagementRate"
              type="number"
              min={0}
              max={100}
              step={0.1}
              {...register("engagementRate", { valueAsNumber: true })}
            />
            <FieldError>{errors.engagementRate?.message}</FieldError>
          </div>
          <div className="sm:col-span-3">
            <Label htmlFor="targetAudience">Doelgroep</Label>
            <Textarea
              id="targetAudience"
              rows={2}
              placeholder="Bijv. vrouwen 20-35 jaar, geïnteresseerd in duurzame mode"
              {...register("targetAudience")}
            />
          </div>
        </div>
      </section>

      <section>
        <h2 className="text-base font-semibold text-slate-900">Content &amp; voorkeuren</h2>
        <p className="mt-1 text-sm text-slate-500">
          Dit helpt ons de juiste merken en samenwerkingstypes voor te stellen.
        </p>
        <div className="mt-5 space-y-6">
          <div>
            <Label>Contentcategorieën</Label>
            <Controller
              name="contentCategories"
              control={control}
              render={({ field }) => (
                <div className="flex flex-wrap gap-2">
                  {CONTENT_CATEGORIES.map((category) => (
                    <ChipCheckbox
                      key={category}
                      label={category}
                      checked={field.value?.includes(category) ?? false}
                      onChange={(checked) => {
                        const current = field.value ?? [];
                        field.onChange(
                          checked
                            ? [...current, category]
                            : current.filter((c) => c !== category)
                        );
                      }}
                    />
                  ))}
                </div>
              )}
            />
          </div>

          <div>
            <Label>Gewenste samenwerkingen</Label>
            <Controller
              name="desiredCollaborations"
              control={control}
              render={({ field }) => (
                <div className="flex flex-wrap gap-2">
                  {Object.entries(COLLAB_TYPE_LABELS).map(([key, label]) => (
                    <ChipCheckbox
                      key={key}
                      label={label}
                      checked={field.value?.includes(key) ?? false}
                      onChange={(checked) => {
                        const current = field.value ?? [];
                        field.onChange(checked ? [...current, key] : current.filter((c) => c !== key));
                      }}
                    />
                  ))}
                </div>
              )}
            />
          </div>

          <div>
            <Label htmlFor="desiredBrands">Gewenste merken</Label>
            <Textarea
              id="desiredBrands"
              rows={2}
              placeholder="Met wat voor merken zou je graag samenwerken?"
              {...register("desiredBrands")}
            />
            <HelperText>Bijvoorbeeld: duurzame modemerken, Nederlandse foodbrands...</HelperText>
          </div>
        </div>
      </section>

      <Button type="submit" size="lg" className="w-full sm:w-auto" disabled={loading}>
        {loading ? "Opslaan..." : submitLabel}
      </Button>
    </form>
  );
}
