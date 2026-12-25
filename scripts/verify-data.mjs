/**
 * Recomputes every displayed metric from the raw files, independently of the
 * application code, and prints it. Run with `npm run verify`.
 */
import { readFileSync } from "node:fs";
import { readFile } from "node:fs/promises";
import { registerHooks } from "node:module";

registerHooks({
  resolve(specifier, context, next) {
    if (specifier.startsWith("@/")) {
      const path = specifier.slice(2);
      return next(new URL(`../src/${path}${/\.\w+$/.test(path) ? "" : ".ts"}`, import.meta.url).href, context);
    }
    if (specifier.startsWith("./") && context.parentURL?.includes("/src/")) return next(`${specifier}.ts`, context);
    return next(specifier, context);
  },
  load(url, context, next) {
    if (!url.endsWith(".json")) return next(url, context);
    return { format: "module", shortCircuit: true, source: `export default ${readFileSync(new URL(url), "utf8")}` };
  },
});

const prices = JSON.parse(await readFile(new URL("../src/data/prices.json", import.meta.url)));
const { PREDICTIONS } = await import("../src/data/predictions.ts");
const repo = await import("../src/lib/repository.ts");

const day = (a, d) => prices.assets[a].values[(Date.parse(d) - Date.parse(prices.assets[a].start)) / 864e5];
const dates = (a) => prices.assets[a].values.map((v, i) => [new Date(Date.parse(prices.assets[a].start) + i * 864e5).toISOString().slice(0, 10), v]);
const today = prices.asOf;

function independentStatus(p) {
  const t = p.terms;
  if (t.type === "open") return "unresolved";
  if (t.type === "settled") return t.status;
  if (t.type === "on-date") return t.on > today ? "active" : Math.abs(day(p.asset, t.on) / t.price - 1) <= t.tolerance ? "successful" : "unsuccessful";
  const hits = dates(p.asset).filter(([d, v]) => d > p.publishedAt && d <= today && (p.direction === "bullish" ? v >= t.price : v <= t.price));
  if (hits.length && hits[0][0] <= t.by) return "successful";
  if (t.by > today) return "active";
  return hits.length ? "expired" : "unsuccessful";
}

let failures = 0;
const check = (label, a, b) => {
  const same = a === b || (typeof a === "number" && typeof b === "number" && Math.abs(a - b) < 1e-9);
  if (!same) { failures++; console.error("MISMATCH", label, a, b); }
};

const rows = PREDICTIONS.map((p) => {
  const view = repo.getRecord(p.id).view;
  const at = day(p.asset, p.publishedAt) ?? null;
  const multiple = at === null ? null : day(p.asset, today) / at;
  const status = independentStatus(p);
  check(`${p.id} status`, view.status, status);
  check(`${p.id} price`, view.priceAtCall, at);
  check(`${p.id} multiple`, view.multiple, multiple);
  return { id: p.id, slug: p.personSlug, published: p.publishedAt, at, multiple: multiple && +multiple.toFixed(2), status, resolved: view.resolvedOn, favour: multiple && (p.direction === "bullish" ? multiple : 1 / multiple) };
});
console.table(rows, ["id", "published", "at", "multiple", "status", "resolved"]);

console.table(repo.getPeople().map((person) => {
  const own = rows.filter((r) => r.slug === person.slug);
  const n = (s) => own.filter((r) => r.status === s).length;
  const scored = n("successful") + n("unsuccessful") + n("expired");
  const f = own.map((r) => r.favour).filter((v) => v !== null).sort((a, b) => a - b);
  const median = f.length ? (f[Math.floor((f.length - 1) / 2)] + f[Math.ceil((f.length - 1) / 2)]) / 2 : null;
  check(`${person.slug} total`, person.stats.total, own.length);
  check(`${person.slug} hit rate`, person.stats.hitRate, scored ? n("successful") / scored : null);
  check(`${person.slug} median`, person.stats.medianReturn, median);
  check(`${person.slug} consistency`, person.stats.consistency, f.length ? f.filter((v) => v > 1).length / f.length : null);
  return { person: person.name, total: own.length, hit: `${n("successful")}/${scored}`, median: median && +median.toFixed(2), best: person.best?.id, early: person.earlyBest?.id };
}));

for (const p of PREDICTIONS) {
  if (p.excerpt && p.excerpt.split(/\s+/).length > 14) { failures++; console.error("EXCERPT TOO LONG", p.id); }
}
check("unique ids", new Set(PREDICTIONS.map((p) => p.id)).size, PREDICTIONS.length);
const sol = dates("SOL").filter(([d]) => d >= "2021-02-01");
console.log("SOL low since Feb 2021:", sol.reduce((a, b) => (b[1] < a[1] ? b : a)));
console.log(failures ? `${failures} problem(s)` : "All displayed metrics match an independent recalculation.");
process.exit(failures ? 1 : 0);
