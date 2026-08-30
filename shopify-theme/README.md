# Maison de Rose — Shopify theme

Een Shopify Online Store 2.0-thema voor Maison de Rose, gebouwd op [Shopify Dawn](https://github.com/Shopify/dawn)
en aangepast met een eigen hero-sectie, merkkleuren/typografie, en een merkvideo-sectie.

## Structuur

Standaard Shopify OS 2.0-opbouw: `layout/`, `templates/`, `sections/`, `snippets/`, `assets/`, `config/`, `locales/`.

Eigen toevoegingen bovenop Dawn:

- `sections/maison-hero.liquid` + `assets/section-maison-hero.css` — de homepage-hero (twee productfoto's, titel, CTA's).
- `sections/video.liquid` — uitgebreid met een eyebrow/subtitel en een fallback die de meegeleverde
  `assets/maison-de-rose-video.mp4` direct afspeelt (autoplay/muted/loop) als er geen Shopify-video of
  video-URL is gekozen in de Theme Editor.
- `sections/image-with-text.liquid` — fallback-afbeelding toegevoegd voor de "Ons verhaal"-sectie.
- `sections/header.liquid` — toont het meegeleverde `assets/maison-de-rose-logo.png` als er geen logo is
  ingesteld via **Theme settings → Logo**.
- `assets/maison-de-rose.css` — merklaag bovenop Dawns `base.css` (typografie, knoppen, productkaarten,
  waarden-nummering, videosectie-styling). Wordt na `base.css` geladen in `layout/theme.liquid`.
- `config/settings_data.json` — kleurenschema's, cart-type (`drawer`), logo-breedte ingesteld op het
  Maison de Rose-palet.
- `locales/en.default.json` — de zichtbare winkelwagen-, product- en algemene teksten zijn vertaald naar
  het Nederlands (overige, minder zichtbare Dawn-teksten staan nog in het Engels).

## Lokaal testen met Shopify CLI

```
npm install -g @shopify/cli
cd shopify-theme
shopify theme check          # statische validatie, geen store nodig
shopify auth login           # eenmalig inloggen bij jouw Shopify-account
shopify theme dev --store=jouw-winkel.myshopify.com
```

`theme dev` start een live preview die meekijkt met je échte winkel-data (producten, prijzen, navigatie).

## Als losse/unpublished preview naar je winkel pushen

```
shopify theme push --unpublished --store=jouw-winkel.myshopify.com
```

Dit maakt een nieuw, **niet-live** thema aan in je Shopify Admin (Online Store → Thema's), dat je
via "Preview" kunt bekijken en pas publiceert wanneer je zelf klaar bent.

## Wat je in Shopify Admin nog moet instellen

1. **Producten aanmaken** (Producten → Product toevoegen):
   - *Pure Rozen Huidolie* — prijs €39,99, upload de rozenolie-productfoto.
   - *Pure Rozenwater Spray* — prijs €24,99, upload de rozenwaterspray-productfoto.
   - Beide producten worden automatisch getoond in de "Onze collectie"-sectie (die toont de collectie *Alle producten*).
2. **Navigatie** (Content → Menu's):
   - *Main menu*: voeg "Shop" (→ /collections/all) en "Ons verhaal" toe.
   - *Footer*: voeg links naar beide producten, Contact en Verzending & retourneren toe.
3. **Logo**: optioneel eigen logo uploaden via Theme Editor → Theme settings → Logo (anders wordt het
   meegeleverde logo getoond).
4. **Video**: optioneel een eigen video uploaden via Content → Bestanden en selecteren in de videosectie
   voor Shopify's native adaptieve videostreaming (anders speelt de meegeleverde video direct af).
5. **Beleid/policies**: Instellingen → Beleid (Privacybeleid, Algemene voorwaarden, Verzendbeleid) — deze
   worden automatisch getoond in de footer zodra ze zijn ingevuld.
