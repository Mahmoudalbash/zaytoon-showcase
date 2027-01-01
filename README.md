# Zaytoon

Bestelplatform voor restaurants, plus de website van Zaytoon zelf. Gasten scannen een QR-code, bekijken het menu in hun eigen taal en bestellen vanaf hun telefoon. De kassa en de eigenaar werken met dezelfde bestellingen, live.

Deze repository is de frontend (Next.js). De API (Laravel 11, MySQL) staat in een aparte repository.

Live: [zaytoon.site](https://zaytoon.site)

## Wat zit erin

| Adres | Voor wie | Code |
| :-- | :-- | :-- |
| `/menu/[slug]` | Gasten: menu, winkelwagen, bestelling volgen | `src/zaytoon/menu` |
| `/cashier` | Kassa: bestellingen aannemen, bereiden en afronden | `src/zaytoon/cashier` |
| `/dashboard` | Eigenaar: menu, prijzen, vestigingen, statistieken | `src/zaytoon/dashboard` |
| `/admin` | Zaytoon-team: restaurants, betalingen, aanvragen | `src/zaytoon/admin`, `src/app/admin` |
| `/ar`, `/nl`, `/en` | Bezoekers: de website van Zaytoon | `src/app`, `src/components/site` |

## Techniek

- Next.js 16 (App Router), React 19, TypeScript en JavaScript
- Tailwind CSS voor de website, eigen CSS voor het platform
- NextAuth voor het inloggen van beheerders, met tokens van de Laravel-API
- Zod voor het controleren van formulieren

```
src/
  app/          routes, server actions en API-routes
  components/   onderdelen van de website en het beheer
  context/      gekozen taal en leesrichting
  hooks/        gedeelde React-hooks
  lib/          API-client, beveiliging, mail en teksten
  zaytoon/      het bestelplatform: menu, kassa, dashboard en team
tests/          unittests
```

## Lokaal draaien

Nodig: Node.js 22.18 of nieuwer, en een draaiende Laravel-API.

```bash
npm install
cp .env.example .env.local   # vul de waarden in
npm run dev
```

| Commando | Doet |
| :-- | :-- |
| `npm run lint` | Codestijl controleren |
| `npm run typecheck` | Types controleren |
| `npm test` | Unittests draaien |
| `npm run build` | Productieversie bouwen |

## Beveiliging

- Geheimen komen alleen uit omgevingsvariabelen. Ontbreekt er een, dan stopt de actie met een duidelijke fout.
- Elke server action in het beheer controleert zelf of de gebruiker een beheerder is, naast de controle in `src/proxy.ts`.
- Publieke formulieren worden gevalideerd, begrensd per bezoeker en ge-escaped voordat ze in een mail komen.
- De API berekent prijzen opnieuw bij het afrekenen; prijzen uit de browser worden niet vertrouwd.

## Over deze repository

Dit is een opgeschoonde kopie, gemaakt om te laten zien hoe het project in elkaar zit. De werkende versie staat in een aparte privérepository. Daarom ontbreken hier de oude commits en het deploy-bestand. De live versie draait op een eigen VPS met nginx en pm2.

## Licentie

Alle rechten voorbehouden. Zie [LICENSE](LICENSE).
