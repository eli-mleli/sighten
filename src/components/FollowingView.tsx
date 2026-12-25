"use client";

import Link from "next/link";
import { useState } from "react";
import { useFollows } from "@/hooks/useFollows";
import { plural } from "@/lib/format";
import type { ActivityItem, PersonView, PredictionView } from "@/lib/repository";
import { ActivityList } from "./ActivityList";
import { Avatar } from "./Avatar";
import { FollowButton } from "./FollowButton";
import { RecordList } from "./RecordList";

const PAGE = 8;

export function FollowingView({ people, activity, predictions }: { people: PersonView[]; activity: ActivityItem[]; predictions: PredictionView[] }) {
  const { ready, isFollowing } = useFollows();
  const [visible, setVisible] = useState(PAGE);
  if (!ready) return <div className="shell min-h-[50vh]" aria-busy />;

  const followed = people.filter((p) => isFollowing(p.slug));
  const mine = followed.length ? followed : [];
  const events = activity.filter((a) => isFollowing(a.person.slug));
  const calls = predictions.filter((p) => isFollowing(p.person.slug));

  const row = (p: PersonView) => (
    <li key={p.slug} className="flex items-center gap-3 border-b border-line py-3.5">
      <Avatar name={p.name} image={p.image} size={40} />
      <Link href={`/people/${p.slug}`} className="min-w-0 flex-1 hover:text-accent">
        <span className="block truncate">{p.name}</span>
        <span className="block truncate text-xs text-muted">{p.handle ? `@${p.handle}` : p.identity}</span>
      </Link>
      <FollowButton slug={p.slug} name={p.name} />
    </li>
  );

  if (!mine.length) {
    return (
      <div className="shell">
        <div className="grid gap-12 border-t border-line pt-10 lg:grid-cols-[1fr_1.2fr]">
          <div>
            <h2 className="heading text-2xl">You’re not following anyone yet</h2>
            <p className="mt-3 max-w-sm text-base text-muted">Follow a person to see their new calls and outcomes here. Your list is kept in this browser.</p>
          </div>
          <div>
            <h3 className="text-xs text-muted">Most documented</h3>
            <ul className="mt-2 border-t border-line">{[...people].sort((a, b) => b.stats.total - a.stats.total).slice(0, 5).map(row)}</ul>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="shell grid gap-x-16 gap-y-14 lg:grid-cols-[1fr_20rem]">
      <section aria-labelledby="activity" className="min-w-0">
        <h2 id="activity" className="heading mb-5 text-2xl">Recent activity</h2>
        <ActivityList items={events.slice(0, visible)} />
        {events.length > visible && <button type="button" onClick={() => setVisible(visible + PAGE)} className="link mt-5">Show older activity</button>}
      </section>
      <aside className="max-lg:order-first">
        <h2 className="heading mb-5 text-2xl">{plural(mine.length, "person", "people")}</h2>
        <ul className="border-t border-line">{mine.map(row)}</ul>
      </aside>
      <section aria-labelledby="calls" className="min-w-0 lg:col-span-2">
        <h2 id="calls" className="heading mb-5 text-2xl">Latest predictions</h2>
        <RecordList items={calls.slice(0, 6)} showPerson />
      </section>
    </div>
  );
}
