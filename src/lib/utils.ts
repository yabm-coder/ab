import { clsx, type ClassValue } from "clsx";

export function cn(...inputs: ClassValue[]) {
  return clsx(inputs);
}

// Standaardwaarden behouden het huidige gedrag exact wanneer een aanroeper
// nog geen locale/valuta doorgeeft. Toekomstig werk kan hier de locale/valuta
// van het ingelogde bedrijf (Company.locale / Company.currency) doorgeven.
const DEFAULT_LOCALE = "nl-NL";
const DEFAULT_CURRENCY = "EUR";

// Intl-instanties zijn niet gratis om te construeren en deze functies worden
// vaak in lijsten aangeroepen (bv. offerteregels, tabellen) — daarom cachen
// we per locale/valuta-combinatie in plaats van bij elke aanroep een nieuwe
// formatter te maken.
const currencyFormatters = new Map<string, Intl.NumberFormat>();

export function formatCurrency(
  amount: number,
  currency: string = DEFAULT_CURRENCY,
  locale: string = DEFAULT_LOCALE
): string {
  const key = `${locale}|${currency}`;
  let formatter = currencyFormatters.get(key);
  if (!formatter) {
    formatter = new Intl.NumberFormat(locale, { style: "currency", currency });
    currencyFormatters.set(key, formatter);
  }
  return formatter.format(amount);
}

const dateFormatters = new Map<string, Intl.DateTimeFormat>();

export function formatDate(date: Date | string, locale: string = DEFAULT_LOCALE): string {
  let formatter = dateFormatters.get(locale);
  if (!formatter) {
    formatter = new Intl.DateTimeFormat(locale, {
      day: "2-digit",
      month: "2-digit",
      year: "numeric",
    });
    dateFormatters.set(locale, formatter);
  }
  return formatter.format(typeof date === "string" ? new Date(date) : date);
}

const dateTimeFormatters = new Map<string, Intl.DateTimeFormat>();

export function formatDateTime(date: Date | string, locale: string = DEFAULT_LOCALE): string {
  let formatter = dateTimeFormatters.get(locale);
  if (!formatter) {
    formatter = new Intl.DateTimeFormat(locale, {
      day: "2-digit",
      month: "2-digit",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
    dateTimeFormatters.set(locale, formatter);
  }
  return formatter.format(typeof date === "string" ? new Date(date) : date);
}

const relativeFormatters = new Map<string, Intl.RelativeTimeFormat>();

export function formatRelativeDays(date: Date | string, locale: string = DEFAULT_LOCALE): string {
  let formatter = relativeFormatters.get(locale);
  if (!formatter) {
    formatter = new Intl.RelativeTimeFormat(locale, { numeric: "auto" });
    relativeFormatters.set(locale, formatter);
  }
  const target = typeof date === "string" ? new Date(date) : date;
  const diffMs = target.setHours(0, 0, 0, 0) - new Date().setHours(0, 0, 0, 0);
  const diffDays = Math.round(diffMs / (1000 * 60 * 60 * 24));
  return formatter.format(diffDays, "day");
}
