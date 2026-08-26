"use client";

import { useEffect, useRef, useState } from "react";
import {
  MessageSquareText,
  Wand2,
  FileText,
  UserCheck,
  Send,
  CheckCircle2,
  Circle,
  Clock,
  MessageCircle,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { formatCurrency } from "@/lib/utils";
import { QUOTE_STATUS_LABELS, QUOTE_STATUS_TONES } from "@/lib/quotes";

// Dezelfde voorbeeldcijfers als op de rest van de marketingpagina — puur
// illustratief, geen echte klantgegevens.
const ITEMS = [
  { description: "CV-ketel vervangen", price: 1850 },
  { description: "Arbeid", price: 225 },
  { description: "Materiaal", price: 150 },
];
const SUBTOTAL = ITEMS.reduce((sum, item) => sum + item.price, 0);
const VAT_RATE = 21;
const VAT = SUBTOTAL * (VAT_RATE / 100);
const TOTAL = SUBTOTAL + VAT;

const TABS = [
  { icon: MessageSquareText, label: "Aanvraag" },
  { icon: Wand2, label: "AI-analyse" },
  { icon: FileText, label: "Offerte" },
  { icon: UserCheck, label: "Controle" },
  { icon: Send, label: "Verzonden" },
] as const;

const STEP_DURATION_MS = 4200;

function InboxPanel() {
  return (
    <div>
      <div className="flex items-center gap-2 text-xs font-medium text-slate-500">
        <MessageCircle className="h-3.5 w-3.5" />
        WhatsApp · zojuist binnengekomen
      </div>
      <div className="mt-3 rounded-lg border border-slate-200 bg-slate-50 px-4 py-3.5">
        <p className="text-sm text-slate-700">
          &quot;Hoi, onze cv-ketel doet het niet meer. Kunnen jullie een nieuwe installeren?&quot;
        </p>
      </div>
    </div>
  );
}

function AnalysisPanel() {
  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
      <div>
        <p className="text-xs font-medium text-slate-500">Herkende informatie</p>
        <ul className="mt-2 space-y-1.5">
          {["Type klus: CV-ketel vervangen", "Vakgebied: Loodgieter"].map((item) => (
            <li key={item} className="flex items-start gap-1.5 text-sm text-slate-700">
              <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-success-600" />
              {item}
            </li>
          ))}
        </ul>
      </div>
      <div>
        <p className="text-xs font-medium text-slate-500">Ontbrekende informatie</p>
        <ul className="mt-2 space-y-1.5">
          {["Adres van de klant", "Bouwjaar van de ketel"].map((item) => (
            <li key={item} className="flex items-start gap-1.5 text-sm text-slate-700">
              <Circle className="mt-0.5 h-3.5 w-3.5 shrink-0 fill-warning-500 text-warning-500" />
              {item}
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}

function QuoteLines() {
  return (
    <div className="space-y-1.5">
      {ITEMS.map((item) => (
        <div key={item.description} className="flex justify-between text-sm text-slate-700">
          <span>{item.description}</span>
          <span>{formatCurrency(item.price)}</span>
        </div>
      ))}
      <div className="my-2 border-t border-slate-100" />
      <div className="flex justify-between text-xs text-slate-500">
        <span>Subtotaal</span>
        <span>{formatCurrency(SUBTOTAL)}</span>
      </div>
      <div className="flex justify-between text-xs text-slate-500">
        <span>Btw ({VAT_RATE}%)</span>
        <span>{formatCurrency(VAT)}</span>
      </div>
      <div className="flex justify-between text-sm font-semibold text-brand-900">
        <span>Totaal</span>
        <span>{formatCurrency(TOTAL)}</span>
      </div>
    </div>
  );
}

function QuotePanel() {
  return (
    <div>
      <div className="mb-3 flex items-center justify-between">
        <p className="text-sm font-medium text-brand-900">Vervangen CV-ketel</p>
        <Badge tone={QUOTE_STATUS_TONES.CONCEPT}>{QUOTE_STATUS_LABELS.CONCEPT}</Badge>
      </div>
      <QuoteLines />
    </div>
  );
}

function ReviewPanel() {
  return (
    <div>
      <div className="mb-3 flex items-center justify-between">
        <p className="text-sm font-medium text-brand-900">Vervangen CV-ketel</p>
        <Badge tone={QUOTE_STATUS_TONES.GOEDGEKEURD}>{QUOTE_STATUS_LABELS.GOEDGEKEURD}</Badge>
      </div>
      <QuoteLines />
      <p className="mt-4 flex items-center gap-1.5 text-xs text-slate-500">
        <UserCheck className="h-3.5 w-3.5 text-brand-600" />
        AI stelt de offerte voor — de ondernemer controleert en keurt zelf goed.
      </p>
    </div>
  );
}

function SentPanel() {
  return (
    <div>
      <div className="mb-3 flex items-center justify-between">
        <p className="text-sm font-medium text-brand-900">Vervangen CV-ketel</p>
        <Badge tone={QUOTE_STATUS_TONES.VERZONDEN}>{QUOTE_STATUS_LABELS.VERZONDEN}</Badge>
      </div>
      <div className="rounded-lg border border-slate-200 bg-slate-50 px-4 py-3.5">
        <p className="flex items-center gap-1.5 text-sm text-slate-700">
          <CheckCircle2 className="h-4 w-4 shrink-0 text-success-600" />
          Offerte-PDF verzonden naar de klant
        </p>
        <p className="mt-2 flex items-center gap-1.5 text-xs text-slate-500">
          <Clock className="h-3.5 w-3.5 shrink-0" />
          Automatische follow-up gepland: dag 2, 5 en 10
        </p>
      </div>
    </div>
  );
}

const PANELS = [InboxPanel, AnalysisPanel, QuotePanel, ReviewPanel, SentPanel];

export function ProductPreview() {
  const [active, setActive] = useState(0);
  const [paused, setPaused] = useState(false);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);

  useEffect(() => {
    const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (prefersReducedMotion || paused) return;

    timerRef.current = setInterval(() => {
      setActive((prev) => (prev + 1) % TABS.length);
    }, STEP_DURATION_MS);

    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [paused]);

  const ActivePanel = PANELS[active];

  return (
    <div
      className="mx-auto w-full max-w-xl rounded-2xl border border-slate-200 bg-white shadow-lg shadow-slate-900/[0.06]"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocus={() => setPaused(true)}
      onBlur={() => setPaused(false)}
      aria-label="Voorbeeld van hoe Offerto een klantaanvraag verwerkt tot een verzonden offerte"
    >
      <div className="flex items-center gap-2 border-b border-slate-100 px-5 py-3.5">
        <span className="h-2 w-2 rounded-full bg-danger-500/70" aria-hidden="true" />
        <span className="h-2 w-2 rounded-full bg-warning-500/70" aria-hidden="true" />
        <span className="h-2 w-2 rounded-full bg-success-500/70" aria-hidden="true" />
        <span className="ml-2 text-xs font-medium text-slate-500">Offerto — offerte-assistent</span>
      </div>

      <div
        role="tablist"
        aria-label="Stappen in de Offerto-workflow"
        className="flex overflow-x-auto border-b border-slate-100 px-2 py-2"
      >
        {TABS.map((tab, index) => {
          const isActive = index === active;
          return (
            <button
              key={tab.label}
              type="button"
              role="tab"
              aria-selected={isActive}
              onClick={() => setActive(index)}
              className={`flex shrink-0 items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-medium transition-colors ${
                isActive ? "bg-brand-50 text-brand-700" : "text-slate-500 hover:text-slate-700"
              }`}
            >
              <tab.icon className="h-3.5 w-3.5" />
              {tab.label}
            </button>
          );
        })}
      </div>

      <div role="tabpanel" className="min-h-[220px] px-5 py-5">
        <div key={active} className="animate-preview-fade">
          <ActivePanel />
        </div>
      </div>
    </div>
  );
}
