"use client";

import { useActionState, useState, useTransition } from "react";
import { Sparkles, Loader2, CheckCircle2, AlertCircle, ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input, Label, FieldError, Select, Textarea } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  analyzeInquiryAction,
  generateQuoteFromInquiryAction,
  type AnalyzeInquiryState,
} from "@/lib/inquiries/actions";

const initialState: AnalyzeInquiryState = {};

const EXAMPLE_TEXT =
  'Hoi, onze cv-ketel doet het niet meer. Kunnen jullie een nieuwe installeren? We wonen op de Kerkstraat 12 in Utrecht. Graag zo snel mogelijk, het is nogal koud in huis.';

export function NewInquiryForm() {
  const [state, formAction, isAnalyzing] = useActionState(analyzeInquiryAction, initialState);
  const [rawText, setRawText] = useState("");
  const [isGenerating, startGenerating] = useTransition();

  const analysis = state.result?.analysis;
  const inquiryId = state.result?.inquiryId;

  if (analysis && inquiryId) {
    return (
      <div className="space-y-6">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Sparkles className="h-4 w-4 text-brand-600" />
              AI-analyse van de aanvraag
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-5">
            <p className="text-sm text-slate-700">{analysis.summary}</p>

            <div>
              <h3 className="mb-2 text-sm font-medium text-slate-900">Herkende informatie</h3>
              <dl className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                {Object.entries(analysis.detectedInfo).map(([label, value]) => (
                  <div key={label} className="rounded-lg bg-slate-50 px-3 py-2">
                    <dt className="text-xs text-slate-500">{label}</dt>
                    <dd className="text-sm font-medium text-slate-900">{value}</dd>
                  </div>
                ))}
              </dl>
            </div>

            {analysis.missingInfo.length > 0 && (
              <div>
                <h3 className="mb-2 flex items-center gap-1.5 text-sm font-medium text-slate-900">
                  <AlertCircle className="h-4 w-4 text-warning-600" />
                  Ontbrekende informatie
                </h3>
                <ul className="space-y-1.5">
                  {analysis.missingInfo.map((item) => (
                    <li key={item} className="flex items-start gap-2 text-sm text-slate-600">
                      <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-warning-400" />
                      {item}
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {analysis.suggestedQuestions.length > 0 && (
              <div>
                <h3 className="mb-2 text-sm font-medium text-slate-900">
                  Voorgestelde vervolgvragen aan de klant
                </h3>
                <ul className="space-y-1.5">
                  {analysis.suggestedQuestions.map((question) => (
                    <li
                      key={question}
                      className="rounded-lg border border-slate-200 px-3 py-2 text-sm text-slate-700"
                    >
                      {question}
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </CardContent>
        </Card>

        <div className="flex flex-col items-start gap-3 rounded-xl border border-brand-100 bg-brand-50 p-5 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="text-sm font-medium text-slate-900">Klaar om een offerte te genereren?</p>
            <p className="text-sm text-slate-600">
              De AI stelt een offerte-concept op. U controleert en past deze daarna zelf aan
              voordat er iets verstuurd wordt.
            </p>
          </div>
          <Button
            size="lg"
            disabled={isGenerating}
            onClick={() => startGenerating(() => generateQuoteFromInquiryAction(inquiryId))}
          >
            {isGenerating ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                Offerte wordt opgesteld…
              </>
            ) : (
              <>
                Offerte genereren
                <ArrowRight className="h-4 w-4" />
              </>
            )}
          </Button>
        </div>
      </div>
    );
  }

  return (
    <form action={formAction} className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle>Klantgegevens</CardTitle>
        </CardHeader>
        <CardContent className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <Label htmlFor="customerName">Naam klant</Label>
            <Input id="customerName" name="customerName" required placeholder="Fam. Jansen" />
            <FieldError>{state.fieldErrors?.customerName}</FieldError>
          </div>
          <div>
            <Label htmlFor="channel">Binnengekomen via</Label>
            <Select id="channel" name="channel" defaultValue="HANDMATIG">
              <option value="HANDMATIG">Handmatig ingevoerd</option>
              <option value="EMAIL">E-mail</option>
              <option value="WHATSAPP">WhatsApp</option>
              <option value="TELEFOON">Telefoon</option>
              <option value="FORMULIER">Contactformulier</option>
            </Select>
          </div>
          <div>
            <Label htmlFor="customerEmail">E-mailadres (optioneel)</Label>
            <Input id="customerEmail" name="customerEmail" type="email" placeholder="klant@voorbeeld.nl" />
            <FieldError>{state.fieldErrors?.customerEmail}</FieldError>
          </div>
          <div>
            <Label htmlFor="customerPhone">Telefoonnummer (optioneel)</Label>
            <Input id="customerPhone" name="customerPhone" placeholder="06 12345678" />
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Aanvraag</CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          <div>
            <Label htmlFor="rawText">Plak of typ het bericht van de klant</Label>
            <Textarea
              id="rawText"
              name="rawText"
              rows={7}
              required
              value={rawText}
              onChange={(e) => setRawText(e.target.value)}
              placeholder={EXAMPLE_TEXT}
            />
            <FieldError>{state.fieldErrors?.rawText}</FieldError>
          </div>
          {!rawText && (
            <button
              type="button"
              onClick={() => setRawText(EXAMPLE_TEXT)}
              className="text-sm font-medium text-brand-600 hover:text-brand-700"
            >
              Voorbeeldaanvraag invullen
            </button>
          )}
        </CardContent>
      </Card>

      {state.error && (
        <p className="rounded-lg bg-danger-50 px-3 py-2 text-sm text-danger-700">{state.error}</p>
      )}

      <Button type="submit" size="lg" disabled={isAnalyzing}>
        {isAnalyzing ? (
          <>
            <Loader2 className="h-4 w-4 animate-spin" />
            AI analyseert de aanvraag…
          </>
        ) : (
          <>
            <Sparkles className="h-4 w-4" />
            Analyseer met AI
          </>
        )}
      </Button>
      {state.result && (
        <p className="flex items-center gap-1.5 text-sm text-success-700">
          <CheckCircle2 className="h-4 w-4" />
          Analyse voltooid
        </p>
      )}
    </form>
  );
}
