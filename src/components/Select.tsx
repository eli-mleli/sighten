"use client";

import { ChevronDown } from "lucide-react";

export function Select<T extends string>({ label, value, options, onChange, className = "" }: { className?: string; label: string; value: T; options: readonly (readonly [T, string])[]; onChange: (value: T) => void }) {
  const changed = value !== options[0][0];
  return (
    <label className={`relative inline-flex h-9 items-center rounded-[5px] border text-xs transition-colors hover:border-ink ${changed ? "border-ink" : "border-rule"} ${className}`}>
      <span className="pointer-events-none pl-3 text-muted">{label}</span>
      <select value={value} onChange={(e) => onChange(e.target.value as T)} className="h-full min-w-0 flex-1 appearance-none truncate rounded-[5px] bg-transparent pl-2 pr-8 outline-offset-0">
        {options.map(([v, text]) => <option key={v} value={v}>{text}</option>)}
      </select>
      <ChevronDown size={14} className="pointer-events-none absolute right-2.5 text-muted" aria-hidden />
    </label>
  );
}

export function Tabs<T extends string>({ label, value, options, onChange }: { label: string; value: T; options: readonly (readonly [T, string])[]; onChange: (value: T) => void }) {
  return (
    <div role="group" aria-label={label} className="-mb-px flex gap-6 overflow-x-auto [scrollbar-width:none]">
      {options.map(([v, text]) => (
        <button key={v} type="button" aria-pressed={v === value} onClick={() => onChange(v)} className={`shrink-0 whitespace-nowrap border-b pb-3 pt-2 -outline-offset-2 transition-colors ${v === value ? "border-ink text-ink" : "border-transparent text-muted hover:text-ink"}`}>
          {text}
        </button>
      ))}
    </div>
  );
}
