import Link from "next/link";
import { Logo } from "@/components/logo";

const COLUMNS = [
  {
    title: "Product",
    links: [
      { href: "/#hoe-het-werkt", label: "Hoe het werkt" },
      { href: "/pricing", label: "Prijzen" },
      { href: "/register", label: "Start gratis" },
    ],
  },
  {
    title: "Account",
    links: [
      { href: "/login", label: "Inloggen" },
      { href: "/register", label: "Registreren" },
    ],
  },
  {
    title: "Juridisch",
    links: [
      { href: "/privacy", label: "Privacybeleid" },
      { href: "/terms", label: "Algemene voorwaarden" },
    ],
  },
];

export function Footer() {
  return (
    <footer className="border-t border-slate-200 bg-white">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid grid-cols-2 gap-8 md:grid-cols-5">
          <div className="col-span-2">
            <Logo />
            <p className="mt-3 max-w-xs text-sm text-slate-500">
              CollabMatch helpt Nederlandse creators om geschikte merken te ontdekken en hun
              samenwerkingen overzichtelijk te beheren.
            </p>
          </div>
          {COLUMNS.map((col) => (
            <div key={col.title}>
              <h4 className="text-sm font-semibold text-slate-900">{col.title}</h4>
              <ul className="mt-3 space-y-2.5">
                {col.links.map((link) => (
                  <li key={link.href}>
                    <Link
                      href={link.href}
                      className="text-sm text-slate-500 transition-colors hover:text-slate-900"
                    >
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
        <div className="mt-10 flex flex-col items-center justify-between gap-3 border-t border-slate-100 pt-6 sm:flex-row">
          <p className="text-xs text-slate-400">
            &copy; {new Date().getFullYear()} CollabMatch. Alle rechten voorbehouden.
          </p>
          <p className="text-xs text-slate-400">Gemaakt voor Nederlandse content creators.</p>
        </div>
      </div>
    </footer>
  );
}
