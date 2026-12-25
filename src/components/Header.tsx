"use client";

import { AnimatePresence, motion } from "framer-motion";
import { Menu, Search, X } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { useFollows } from "@/hooks/useFollows";
import { SearchDialog, type SearchEntry } from "./SearchDialog";
import { Wordmark } from "./Wordmark";

const NAV = [
  { href: "/", label: "Overview" },
  { href: "/people", label: "People" },
  { href: "/predictions", label: "Predictions" },
  { href: "/leaderboard", label: "Leaderboard" },
];

export function Header({ entries }: { entries: SearchEntry[] }) {
  const pathname = usePathname();
  const { slugs } = useFollows();
  const [searchOpen, setSearchOpen] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const typing = e.target instanceof HTMLElement && e.target.closest("input, textarea, select, [contenteditable]");
      if ((e.key.toLowerCase() === "k" && (e.metaKey || e.ctrlKey)) || (e.key === "/" && !typing)) {
        e.preventDefault();
        setMenuOpen(false);
        setSearchOpen(true);
      } else if (e.key === "Escape") {
        setMenuOpen(false);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  const isActive = (href: string) => (href === "/" ? pathname === "/" : pathname.startsWith(href));

  return (
    <>
      <a href="#main" className="sr-only z-50 rounded bg-ink px-4 py-2 text-paper focus:not-sr-only focus:fixed focus:left-4 focus:top-3">Skip to content</a>
      <header className="sticky top-0 z-30 border-b border-line bg-paper">
        <div className="shell flex h-16 items-center justify-between gap-6 md:grid md:grid-cols-[1fr_auto_1fr]">
          <Link href="/" aria-label="SIGHTEN home" className="justify-self-start">
            <Wordmark className="h-[21px]" />
          </Link>

          <nav aria-label="Main" className="hidden items-center gap-8 md:flex">
            {NAV.map(({ href, label }) => (
              <Link
                key={href}
                href={href}
                aria-current={isActive(href) ? "page" : undefined}
                className={`relative flex h-16 items-center text-sm transition-colors ${isActive(href) ? "text-ink" : "text-muted hover:text-ink"}`}
              >
                {label}
                {isActive(href) && <motion.span layoutId="nav-active" className="absolute inset-x-0 -bottom-px h-px bg-ink" transition={{ duration: 0.25, ease: [0.2, 0.7, 0.2, 1] }} />}
              </Link>
            ))}
          </nav>

          <div className="flex items-center gap-2 justify-self-end md:gap-5">
            <button type="button" onClick={() => setSearchOpen(true)} aria-label="Search" className="flex h-10 items-center gap-2 px-2 text-sm text-muted transition-colors hover:text-ink md:px-0">
              <Search size={17} strokeWidth={1.75} aria-hidden />
              <span className="hidden lg:inline">Search</span>
              <kbd className="hidden rounded-[3px] border border-line px-1.5 font-sans text-2xs leading-[18px] lg:inline">/</kbd>
            </button>
            <Link href="/following" aria-current={pathname === "/following" ? "page" : undefined} className={`hidden h-10 items-center gap-2 text-sm transition-colors hover:text-ink sm:flex ${pathname === "/following" ? "text-ink" : "text-muted"}`}>
              Following
              <span className="figure min-w-3 text-left text-ink">{slugs.length}</span>
            </Link>
            <button type="button" onClick={() => setMenuOpen((v) => !v)} aria-expanded={menuOpen} aria-controls="mobile-menu" aria-label={menuOpen ? "Close menu" : "Open menu"} className="-mr-2 flex size-10 items-center justify-center md:hidden">
              {menuOpen ? <X size={20} strokeWidth={1.75} /> : <Menu size={20} strokeWidth={1.75} />}
            </button>
          </div>
        </div>

        <AnimatePresence>
          {menuOpen && (
            <motion.nav
              id="mobile-menu"
              aria-label="Main"
              initial={{ opacity: 0, y: -6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.16 }}
              className="absolute inset-x-0 top-full border-b border-line bg-paper md:hidden"
            >
              <ul className="shell divide-y divide-line py-2">
                {[...NAV, { href: "/following", label: `Following (${slugs.length})` }].map(({ href, label }) => (
                  <li key={href}>
                    <Link href={href} onClick={() => setMenuOpen(false)} aria-current={isActive(href) ? "page" : undefined} className={`heading block py-4 text-2xl ${isActive(href) ? "text-ink" : "text-muted"}`}>
                      {label}
                    </Link>
                  </li>
                ))}
              </ul>
            </motion.nav>
          )}
        </AnimatePresence>
      </header>
      <AnimatePresence>{searchOpen && <SearchDialog entries={entries} onClose={() => setSearchOpen(false)} />}</AnimatePresence>
    </>
  );
}
