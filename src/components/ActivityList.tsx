import Link from "next/link";
import { formatDate } from "@/lib/format";
import type { ActivityItem, ActivityKind } from "@/lib/repository";
import { Avatar } from "./Avatar";

const KIND: Record<ActivityKind, string> = {
  historical: "Historical record",
  new: "New prediction",
  outcome: "Outcome",
  update: "Archive update",
};

export function ActivityList({ items, showPerson = true }: { items: ActivityItem[]; showPerson?: boolean }) {
  return (
    <ul className="divide-y divide-line border-y border-line">
      {items.map((item) => (
        <li key={item.id}>
          <Link href={item.href} className="group grid grid-cols-[auto_1fr] gap-x-4 py-4 sm:grid-cols-[6.5rem_auto_1fr_auto] sm:items-center">
            <time dateTime={item.date} className="figure hidden text-xs text-muted sm:block">{formatDate(item.date)}</time>
            {showPerson ? <Avatar name={item.person.name} image={item.person.image} size={32} /> : <span className="hidden sm:block" />}
            <span className="min-w-0">
              <span className="block transition-colors group-hover:text-accent">
                {showPerson && <span className="font-medium">{item.person.name}: </span>}
                {item.text}
              </span>
              <span className={`mt-0.5 block text-xs ${item.status === "successful" ? "text-gain" : item.status === "unsuccessful" ? "text-loss" : item.status === "expired" ? "text-late" : "text-muted"}`}>{item.detail}</span>
              <span className="figure mt-1 block text-xs text-muted sm:hidden">{formatDate(item.date)}, {KIND[item.kind].toLowerCase()}</span>
            </span>
            <span className="hidden text-xs text-muted sm:block">{KIND[item.kind]}</span>
          </Link>
        </li>
      ))}
    </ul>
  );
}
