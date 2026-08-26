"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { AlertCircle, CheckCircle2 } from "lucide-react";
import type { z } from "zod";
import { passwordChangeSchema } from "@/lib/validations";
import { Input } from "@/components/ui/input";
import { Label, FieldError } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { changePassword } from "./actions";

type FormValues = z.infer<typeof passwordChangeSchema>;

export function PasswordForm() {
  const [serverError, setServerError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);
  const [loading, setLoading] = useState(false);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<FormValues>({ resolver: zodResolver(passwordChangeSchema) });

  async function onSubmit(values: FormValues) {
    setServerError(null);
    setSuccess(false);
    setLoading(true);
    const result = await changePassword(values);
    setLoading(false);
    if (result?.error) {
      setServerError(result.error);
      return;
    }
    setSuccess(true);
    reset();
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-4">
      {serverError && (
        <div className="flex items-center gap-2 rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-sm text-rose-700">
          <AlertCircle className="h-4 w-4 flex-shrink-0" />
          {serverError}
        </div>
      )}
      {success && (
        <div className="flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-3.5 py-2.5 text-sm text-emerald-700">
          <CheckCircle2 className="h-4 w-4 flex-shrink-0" />
          Wachtwoord gewijzigd
        </div>
      )}
      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <Label htmlFor="currentPassword">Huidig wachtwoord</Label>
          <Input id="currentPassword" type="password" {...register("currentPassword")} />
          <FieldError>{errors.currentPassword?.message}</FieldError>
        </div>
        <div>
          <Label htmlFor="newPassword">Nieuw wachtwoord</Label>
          <Input id="newPassword" type="password" {...register("newPassword")} />
          <FieldError>{errors.newPassword?.message}</FieldError>
        </div>
      </div>
      <Button type="submit" disabled={loading}>
        {loading ? "Bezig..." : "Wachtwoord wijzigen"}
      </Button>
    </form>
  );
}
