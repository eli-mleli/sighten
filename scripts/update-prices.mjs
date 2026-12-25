/**
 * Refreshes src/data/prices.json from the Coin Metrics community API.
 *
 *   npm run prices
 *
 * No key required. The site reads only the local snapshot, so it keeps working
 * without this script; every figure and status is recalculated from the file.
 */
import { writeFile } from "node:fs/promises";

const ASSETS = ["btc", "eth", "sol", "hype", "xrp"];
const ENDPOINT = "https://community-api.coinmetrics.io/v4/timeseries/asset-metrics";
const DAY = 86_400_000;

async function fetchAsset(asset) {
  let url = `${ENDPOINT}?assets=${asset}&metrics=PriceUSD&frequency=1d&page_size=10000&paging_from=start`;
  const rows = [];
  while (url) {
    const response = await fetch(url);
    if (!response.ok) throw new Error(`${asset}: HTTP ${response.status}`);
    const body = await response.json();
    rows.push(...body.data);
    url = body.next_page_url;
  }

  // Stored as a start date plus one value per day, so gaps must never pass silently.
  rows.forEach((row, i) => {
    if (i && Date.parse(row.time) - Date.parse(rows[i - 1].time) !== DAY) {
      throw new Error(`${asset}: missing day before ${row.time}`);
    }
  });

  return {
    start: rows[0].time.slice(0, 10),
    values: rows.map((row) => Number(Number(row.PriceUSD).toPrecision(6))),
  };
}

const assets = {};
for (const asset of ASSETS) {
  assets[asset.toUpperCase()] = await fetchAsset(asset);
  console.log(asset.toUpperCase(), assets[asset.toUpperCase()].values.length, "days");
}

const ends = Object.values(assets).map(({ start, values }) => Date.parse(start) + (values.length - 1) * DAY);
const asOf = new Date(Math.min(...ends)).toISOString().slice(0, 10);

await writeFile(
  new URL("../src/data/prices.json", import.meta.url),
  JSON.stringify({ source: "Coin Metrics community data", metric: "PriceUSD, daily", asOf, assets }),
);
console.log("Snapshot as of", asOf);
