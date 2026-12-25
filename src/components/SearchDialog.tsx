"use client";

import { motion } from "framer-motion";
import { Search } from "lucide-react";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useRef, useState } from "react";
import { Avatar } from "./Avatar";

export interface SearchEntry {
  id: string;
  group: "People" | "Assets" | "Predictions";
  title: string;
  detail: string;
  href: string;
  /** Lowercase text matched against the query. */
  text: string;
  person?: { name: string; image: string | null };
  symbol?: string;
  /** Shown before anything is typed. */
  suggested?: boolean;
}

const GROUPS = ["People", "Assets", "Predictions"] as const;
const LIMIT = { People: 5, Assets: 5, Predictions: 7 };

function search(entries: SearchEntry[], query: string) {
  const words = query.toLowerCase().replace(/[@$]/g, " ").split(/\s+/).filter(Boolean);
  if (!words.length) return entries.filter((e) => e.suggested);
  const score = (e: SearchEntry) => {
    const title = e.title.toLowerCase();
    let total = 0;
    for (const w of words) {
      if (!e.text.includes(w)) return 0;
      total += title.startsWith(w) ? 4 : title.includes(` ${w}`) ? 3 : title.includes(w) ? 2 : 1;
    }
    return total;
  };
  const scored = entries.map((e) => ({ e, s: score(e) })).filter(({ s }) => s > 0).sort((a, b) => b.s - a.s);
  return GROUPS.flatMap((g) => scored.filter(({ e }) => e.group === g).slice(0, LIMIT[g]).map(({ e }) => e));
}

export function SearchDialog({ entries, onClose }: { entries: SearchEntry[]; onClose: () => void }) {
  const router = useRouter();
  const [query, setQuery] = useState("");
  const [index, setIndex] = useState(0);
  const input = useRef<HTMLInputElement>(null);
  const list = useRef<HTMLDivElement>(null);
  const results = useMemo(() => search(entries, query), [entries, query]);

  useEffect(() => {
    const previous = document.activeElement as HTMLElement | null;
    const gap = window.innerWidth - document.documentElement.clientWidth;
    document.body.style.overflow = "hidden";
    document.body.style.paddingRight = `${gap}px`;
    input.current?.focus();
    return () => {
      document.body.style.overflow = "";
      document.body.style.paddingRight = "";
      previous?.focus?.({ preventScroll: true });
    };
  }, []);

  useEffect(() => {
    list.current?.querySelector('[aria-selected="true"]')?.scrollIntoView({ block: "nearest" });
  }, [index]);

  const open = (entry: SearchEntry | undefined) => {
    if (!entry) return;
    onClose();
    router.push(entry.href);
  };

  const onKeyDown = (e: React.KeyboardEvent) => {
    const n = results.length;
    if (e.key === "ArrowDown" && n) { e.preventDefault(); setIndex((index + 1) % n); }
    else if (e.key === "ArrowUp" && n) { e.preventDefault(); setIndex((index - 1 + n) % n); }
    else if (e.key === "Enter" && !e.nativeEvent.isComposing) { e.preventDefault(); open(results[index]); }
    else if (e.key === "Escape") { e.preventDefault(); onClose(); }
    else if (e.key === "Tab") e.preventDefault(); // The input is the only focus stop.
  };

  return (
    <motion.div className="fixed inset-0 z-50 flex justify-center bg-black/65 px-3 pt-[10vh]" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.12 }} onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
      <motion.div
        role="dialog"
        aria-modal="true"
        aria-label="Search SIGHTEN"
        onKeyDown={onKeyDown}
        initial={{ y: 8 }}
        animate={{ y: 0 }}
        exit={{ y: 8 }}
        transition={{ duration: 0.16, ease: [0.2, 0.7, 0.2, 1] }}
        className="flex h-fit max-h-[72vh] w-full max-w-xl flex-col overflow-hidden rounded-[8px] border border-rule bg-paper"
      >
        <div className="flex items-center gap-3 border-b border-line px-5">
          <Search size={17} strokeWidth={1.75} className="shrink-0 text-muted" aria-hidden />
          <input
            ref={input}
            value={query}
            onChange={(e) => { setQuery(e.target.value); setIndex(0); }}
            placeholder="People, assets, predictions or @handles"
            aria-label="Search"
            role="combobox"
            aria-expanded
            aria-controls="search-results"
            aria-activedescendant={results[index] ? `search-${results[index].id}` : undefined}
            autoComplete="off"
            spellCheck={false}
            className="h-14 min-w-0 flex-1 bg-transparent text-base outline-none placeholder:text-muted"
          />
          <button type="button" tabIndex={-1} onClick={onClose} className="rounded-[3px] border border-line px-1.5 text-2xs leading-5 text-muted hover:text-ink">Esc</button>
        </div>

        <div ref={list} id="search-results" role="listbox" aria-label="Results" className="overflow-y-auto overscroll-contain p-2">
          {results.length === 0 && (
            <p className="px-3 py-8 text-center text-muted">Nothing in the archive matches “{query}”.</p>
          )}
          {GROUPS.map((group) => {
            const items = results.filter((r) => r.group === group);
            if (!items.length) return null;
            return (
              <div key={group} role="group" aria-label={group} className="pb-2">
                <div className="px-3 pb-1 pt-2 text-2xs text-muted">{group}</div>
                {items.map((entry) => {
                  const i = results.indexOf(entry);
                  const selected = i === index;
                  return (
                    <div
                      key={entry.id}
                      id={`search-${entry.id}`}
                      role="option"
                      aria-selected={selected}
                      onPointerMove={() => !selected && setIndex(i)}
                      onClick={() => open(entry)}
                      className={`flex cursor-pointer items-center gap-3 rounded-[5px] px-3 py-2 ${selected ? "bg-sunk" : ""}`}
                    >
                      {entry.person ? <Avatar {...entry.person} size={28} /> : <span className="w-7 shrink-0 font-mono text-2xs text-muted">{entry.symbol}</span>}
                      <span className="min-w-0 flex-1 truncate">{entry.title}</span>
                      <span className="figure shrink-0 text-xs text-muted">{entry.detail}</span>
                    </div>
                  );
                })}
              </div>
            );
          })}
        </div>
        <div className="hidden gap-5 border-t border-line px-5 py-2.5 text-2xs text-muted sm:flex">
          <span>↑↓ to move</span><span>Enter to open</span><span>Esc to close</span>
        </div>
      </motion.div>
    </motion.div>
  );
}
