# SIGHTEN

An archive of crypto predictions, with the original date, the source, and what happened next.

## Run it

```bash
npm install
npm run dev
```

No API keys, accounts or backend are needed. `npm run build` prerenders every page.

| Script | What it does |
| --- | --- |
| `npm run dev` | Development server on port 3000 |
| `npm run build` | Production build |
| `npm run prices` | Refreshes `src/data/prices.json` from the Coin Metrics community API |
| `npm run verify` | Recalculates every status and metric separately and compares it with the site |
| `npm run typecheck`, `npm run lint` | Static checks |

## Add a record

1. Add the person to `src/data/people.ts` if they are new.
2. Add the prediction to `src/data/predictions.ts`. Give it the date it was published (UTC), a source link and its `terms`.
3. Run `npm run verify`.

Do not write a status, return or price by hand. They are calculated from `terms` and the price data. Leave `excerpt` as `null` unless you have the exact words. Mark sample entries `illustrative`: they are labelled and left out of every metric.

## Where things live

- `src/data`: people, predictions, assets and stored prices
- `src/lib/evaluate.ts`: the rules for statuses
- `src/lib/repository.ts`: the only place pages read data from, so a database can replace the files here
- `src/lib/prices.ts`: price lookups, so a live provider can replace the stored prices here
- `src/lib/follows.ts`: the `FollowStore` interface, currently backed by the browser's local storage

## Licences

Prices are Coin Metrics community data (CC BY-NC 4.0, non-commercial). Use a licensed price source before launching commercially. Portrait credits are on the methodology page. Seven people use their own X or event pictures, which are not freely licensed: get permission or replace them before a commercial launch.
