import { FlaskConical, Sparkles } from "lucide-react";
import { requireCurrentUser } from "@/lib/auth/current-user";
import { getAIProvider } from "@/lib/ai";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { CompanySettingsForm } from "@/components/settings/company-settings-form";

export const metadata = { title: "Instellingen" };

const PROVIDER_LABELS: Record<string, string> = {
  mock: "Demo-modus (mock AI)",
  anthropic: "Live — Anthropic Claude",
  openai: "Live — OpenAI",
};

export default async function SettingsPage() {
  const user = await requireCurrentUser();
  const provider = await getAIProvider();

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight text-slate-900">Instellingen</h1>
        <p className="mt-1 text-sm text-slate-500">Beheer uw bedrijfsgegevens en voorkeuren.</p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>AI-configuratie</CardTitle>
        </CardHeader>
        <CardContent className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            {provider.id === "mock" ? (
              <FlaskConical className="h-4 w-4 text-warning-600" />
            ) : (
              <Sparkles className="h-4 w-4 text-brand-600" />
            )}
            <span className="text-sm text-slate-700">{PROVIDER_LABELS[provider.id]}</span>
          </div>
          <Badge tone={provider.id === "mock" ? "warning" : "success"}>
            {provider.id === "mock" ? "Demo" : "Actief"}
          </Badge>
        </CardContent>
        <CardContent className="pt-0 text-xs text-slate-400">
          De AI-provider wordt ingesteld via de environment variable <code>AI_PROVIDER</code> en de
          bijbehorende API-key op de server. API-keys zijn nooit zichtbaar in de browser.
        </CardContent>
      </Card>

      <CompanySettingsForm company={user.company} />
    </div>
  );
}
