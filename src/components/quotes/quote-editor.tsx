"use client";

import { useMemo, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import {
  Plus,
  Trash2,
  Loader2,
  CheckCircle2,
  Send,
  Trophy,
  ThumbsDown,
  Save,
  FileText,
  AlertTriangle,
  FlaskConical,
} from "lucide-react";
import { Button, LinkButton } from "@/components/ui/button";
import { Input, Label, Textarea } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { formatCurrency, formatDateTime } from "@/lib/utils";
import { calculateQuoteTotals, QUOTE_STATUS_LABELS, QUOTE_STATUS_TONES } from "@/lib/quotes";
import {
  approveQuoteAction,
  markQuoteOutcomeAction,
  saveQuoteAction,
  sendQuoteAction,
  type QuoteEditData,
} from "@/lib/quotes/actions";
import type { QuoteDraftItem } from "@/lib/ai/types";

export type QuoteEditorProps = {
  quoteId: string;
  status: "CONCEPT" | "GOEDGEKEURD" | "VERZONDEN" | "GEWONNEN" | "VERLOREN";
  quoteNumber: string;
  customerName: string;
  customerEmail: string | null;
  vatRate: number;
  generatedByAi: boolean;
  sentAt: string | null;
  approvedAt: string | null;
  emailConfigured: boolean;
  emailAttempts: number;
  emailError: string | null;
  lastEmailAttemptAt: string | null;
  followUps: { id: string; dayOffset: number; scheduledAt: string; status: string }[];
  initial: {
    title: string;
    introText: string;
    notes: string;
    items: QuoteDraftItem[];
  };
};

function emptyItem(): QuoteDraftItem {
  return { description: "", quantity: 1, unit: "stuk", unitPrice: 0 };
}

export function QuoteEditor({
  quoteId,
  status,
  quoteNumber,
  customerName,
  customerEmail,
  vatRate,
  generatedByAi,
  sentAt,
  approvedAt,
  emailConfigured,
  emailAttempts,
  emailError,
  lastEmailAttemptAt,
  followUps,
  initial,
}: QuoteEditorProps) {
  const router = useRouter();
  const [title, setTitle] = useState(initial.title);
  const [introText, setIntroText] = useState(initial.introText);
  const [notes, setNotes] = useState(initial.notes);
  const [items, setItems] = useState<QuoteDraftItem[]>(initial.items.length ? initial.items : [emptyItem()]);
  const [emailInput, setEmailInput] = useState(customerEmail ?? "");
  const [pending, startTransition] = useTransition();
  const [savedMessage, setSavedMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const editable = status === "CONCEPT" || status === "GOEDGEKEURD";
  const totals = useMemo(() => calculateQuoteTotals(items, vatRate), [items, vatRate]);

  // Een eerdere verzendpoging is alleen "mislukt" te tonen zolang de offerte
  // niet alsnog succesvol is verzonden.
  const lastAttemptFailed = status === "GOEDGEKEURD" && emailAttempts > 0 && Boolean(emailError);

  function currentData(): QuoteEditData {
    return { title, introText, notes, items };
  }

  function handleSend() {
    setError(null);
    if (!emailInput.trim()) {
      setError("Vul eerst een geldig e-mailadres voor de klant in.");
      return;
    }
    runAction(() => sendQuoteAction(quoteId, emailInput.trim()), "Offerte verstuurd naar de klant.");
  }

  function updateItem(index: number, patch: Partial<QuoteDraftItem>) {
    setItems((prev) => prev.map((item, i) => (i === index ? { ...item, ...patch } : item)));
  }

  function removeItem(index: number) {
    setItems((prev) => prev.filter((_, i) => i !== index));
  }

  function runAction(action: () => Promise<void>, successMessage?: string) {
    setError(null);
    startTransition(async () => {
      try {
        await action();
        if (successMessage) setSavedMessage(successMessage);
        router.refresh();
      } catch (err) {
        setError(err instanceof Error ? err.message : "Er ging iets mis.");
      }
    });
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-xl font-semibold tracking-tight text-slate-900">{quoteNumber}</h1>
            <Badge tone={QUOTE_STATUS_TONES[status]}>{QUOTE_STATUS_LABELS[status]}</Badge>
            {generatedByAi && <Badge tone="brand">AI-concept</Badge>}
          </div>
          <p className="mt-1 text-sm text-slate-500">Klant: {customerName}</p>
        </div>

        <div className="flex flex-wrap gap-2">
          {status !== "CONCEPT" && (
            <LinkButton href={`/offertes/${quoteId}/pdf`} target="_blank" variant="secondary">
              <FileText className="h-4 w-4" />
              PDF bekijken
            </LinkButton>
          )}
          {editable && (
            <Button
              variant="secondary"
              disabled={pending}
              onClick={() => runAction(() => saveQuoteAction(quoteId, currentData()), "Wijzigingen opgeslagen.")}
            >
              <Save className="h-4 w-4" />
              Opslaan
            </Button>
          )}
          {status === "CONCEPT" && (
            <Button
              disabled={pending}
              onClick={() =>
                runAction(() => approveQuoteAction(quoteId, currentData()), "Offerte goedgekeurd.")
              }
            >
              <CheckCircle2 className="h-4 w-4" />
              Goedkeuren
            </Button>
          )}
          {status === "GOEDGEKEURD" && (
            <Button disabled={pending} onClick={handleSend}>
              <Send className="h-4 w-4" />
              {emailAttempts > 0 ? "Opnieuw proberen" : "Versturen naar klant"}
            </Button>
          )}
          {status === "VERZONDEN" && (
            <>
              <Button
                variant="success"
                disabled={pending}
                onClick={() => runAction(() => markQuoteOutcomeAction(quoteId, "GEWONNEN"), "Gemarkeerd als gewonnen.")}
              >
                <Trophy className="h-4 w-4" />
                Gewonnen
              </Button>
              <Button
                variant="danger"
                disabled={pending}
                onClick={() => runAction(() => markQuoteOutcomeAction(quoteId, "VERLOREN"), "Gemarkeerd als verloren.")}
              >
                <ThumbsDown className="h-4 w-4" />
                Verloren
              </Button>
            </>
          )}
        </div>
      </div>

      {status === "CONCEPT" && (
        <p className="rounded-lg border border-brand-100 bg-brand-50 px-4 py-3 text-sm text-brand-800">
          Dit is een AI-concept. Controleer en pas de offerte aan voordat u deze goedkeurt. Pas na
          goedkeuring kan de offerte verstuurd worden — de AI verstuurt nooit zelfstandig.
        </p>
      )}
      {status === "GOEDGEKEURD" && !emailConfigured && (
        <p className="flex items-start gap-2 rounded-lg border border-warning-200 bg-warning-50 px-4 py-3 text-sm text-warning-800">
          <FlaskConical className="mt-0.5 h-4 w-4 shrink-0" />
          <span>
            E-mailverzending is nog niet geconfigureerd op de server (<code>RESEND_API_KEY</code>{" "}
            ontbreekt). U kunt de PDF wel bekijken, maar er kan nog geen echte e-mail naar de klant
            verstuurd worden. De offerte wordt nooit als &quot;verzonden&quot; gemarkeerd zonder dat
            er daadwerkelijk een e-mail is afgeleverd.
          </span>
        </p>
      )}
      {lastAttemptFailed && (
        <p className="flex items-start gap-2 rounded-lg border border-danger-200 bg-danger-50 px-4 py-3 text-sm text-danger-800">
          <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
          <span>
            Laatste verzendpoging{lastEmailAttemptAt ? ` op ${formatDateTime(lastEmailAttemptAt)}` : ""}{" "}
            is mislukt: {emailError}. De offerte staat nog op &quot;Goedgekeurd&quot; en is niet
            verzonden. Probeer het opnieuw via de knop hierboven ({emailAttempts}{" "}
            {emailAttempts === 1 ? "poging" : "pogingen"} tot nu toe).
          </span>
        </p>
      )}
      {pending && (
        <p className="flex items-center gap-1.5 text-sm text-slate-500">
          <Loader2 className="h-4 w-4 animate-spin" /> Bezig…
        </p>
      )}
      {savedMessage && !pending && (
        <p className="flex items-center gap-1.5 text-sm text-success-700">
          <CheckCircle2 className="h-4 w-4" /> {savedMessage}
        </p>
      )}
      {error && <p className="rounded-lg bg-danger-50 px-3 py-2 text-sm text-danger-700">{error}</p>}

      <Card>
        <CardHeader>
          <CardTitle>Verzendgegevens</CardTitle>
        </CardHeader>
        <CardContent>
          <Label htmlFor="customerEmail">E-mailadres klant</Label>
          <Input
            id="customerEmail"
            type="email"
            value={emailInput}
            disabled={!editable}
            placeholder="klant@voorbeeld.nl"
            onChange={(e) => setEmailInput(e.target.value)}
          />
          <p className="mt-1.5 text-xs text-slate-500">
            De offerte-PDF wordt naar dit adres gemaild zodra u op &quot;Versturen naar klant&quot;
            klikt.
          </p>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Offertedetails</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div>
            <Label htmlFor="title">Titel</Label>
            <Input
              id="title"
              value={title}
              disabled={!editable}
              onChange={(e) => setTitle(e.target.value)}
            />
          </div>
          <div>
            <Label htmlFor="introText">Introductietekst</Label>
            <Textarea
              id="introText"
              rows={5}
              value={introText}
              disabled={!editable}
              onChange={(e) => setIntroText(e.target.value)}
            />
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Offerteregels</CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          <div className="hidden grid-cols-12 gap-2 px-1 text-xs font-medium text-slate-500 sm:grid">
            <span className="col-span-5">Omschrijving</span>
            <span className="col-span-2">Aantal</span>
            <span className="col-span-2">Eenheid</span>
            <span className="col-span-2">Prijs per stuk</span>
          </div>
          {items.map((item, index) => (
            <div key={index} className="grid grid-cols-1 gap-2 border-b border-slate-100 pb-3 sm:grid-cols-12 sm:items-center sm:border-none sm:pb-0">
              <Input
                className="sm:col-span-5"
                value={item.description}
                disabled={!editable}
                placeholder="Omschrijving"
                onChange={(e) => updateItem(index, { description: e.target.value })}
              />
              <Input
                className="sm:col-span-2"
                type="number"
                min={0}
                step={0.5}
                value={item.quantity}
                disabled={!editable}
                onChange={(e) => updateItem(index, { quantity: Number(e.target.value) })}
              />
              <Input
                className="sm:col-span-2"
                value={item.unit}
                disabled={!editable}
                placeholder="stuk / uur"
                onChange={(e) => updateItem(index, { unit: e.target.value })}
              />
              <Input
                className="sm:col-span-2"
                type="number"
                min={0}
                step={0.01}
                value={item.unitPrice}
                disabled={!editable}
                onChange={(e) => updateItem(index, { unitPrice: Number(e.target.value) })}
              />
              {editable && (
                <button
                  type="button"
                  onClick={() => removeItem(index)}
                  className="flex h-9 w-9 items-center justify-center rounded-lg text-slate-400 hover:bg-danger-50 hover:text-danger-600 sm:col-span-1"
                  aria-label="Regel verwijderen"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              )}
            </div>
          ))}

          {editable && (
            <Button variant="secondary" size="sm" onClick={() => setItems((prev) => [...prev, emptyItem()])}>
              <Plus className="h-4 w-4" />
              Regel toevoegen
            </Button>
          )}

          <div className="mt-4 space-y-1.5 border-t border-slate-100 pt-4 text-sm">
            <div className="flex justify-between text-slate-600">
              <span>Subtotaal</span>
              <span>{formatCurrency(totals.subtotal)}</span>
            </div>
            <div className="flex justify-between text-slate-600">
              <span>Btw ({vatRate}%)</span>
              <span>{formatCurrency(totals.vatAmount)}</span>
            </div>
            <div className="flex justify-between text-base font-semibold text-slate-900">
              <span>Totaal</span>
              <span>{formatCurrency(totals.total)}</span>
            </div>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Interne notities</CardTitle>
        </CardHeader>
        <CardContent>
          <Textarea
            rows={3}
            value={notes}
            disabled={!editable}
            onChange={(e) => setNotes(e.target.value)}
            placeholder="Notities of voorwaarden (zichtbaar op de offerte)"
          />
        </CardContent>
      </Card>

      {(approvedAt || sentAt || followUps.length > 0) && (
        <Card>
          <CardHeader>
            <CardTitle>Tijdlijn &amp; follow-ups</CardTitle>
          </CardHeader>
          <CardContent className="space-y-2 text-sm text-slate-600">
            {approvedAt && <p>Goedgekeurd op {formatDateTime(approvedAt)}</p>}
            {sentAt && <p>E-mail met PDF-bijlage verzonden op {formatDateTime(sentAt)}</p>}
            {followUps.length > 0 && (
              <ul className="mt-2 space-y-1.5">
                {followUps.map((f) => (
                  <li key={f.id} className="flex items-center justify-between rounded-lg bg-slate-50 px-3 py-2">
                    <span>Follow-up dag {f.dayOffset}</span>
                    <span className="text-slate-500">{formatDateTime(f.scheduledAt)}</span>
                    <Badge tone={f.status === "GEPLAND" ? "warning" : "slate"}>{f.status.toLowerCase()}</Badge>
                  </li>
                ))}
              </ul>
            )}
          </CardContent>
        </Card>
      )}
    </div>
  );
}
