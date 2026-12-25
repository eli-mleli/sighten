"use client";

import { useSyncExternalStore } from "react";
import { EMPTY, localFollows } from "@/lib/follows";

const noop = () => () => {};

export function useFollows() {
  const follows = useSyncExternalStore(localFollows.subscribe, localFollows.read, () => EMPTY);
  /** False during server render and hydration, so an empty list is not mistaken for "following nobody". */
  const ready = useSyncExternalStore(noop, () => true, () => false);
  return {
    ready,
    slugs: Object.keys(follows),
    isFollowing: (slug: string) => slug in follows,
    toggle: (slug: string) => (slug in follows ? localFollows.unfollow(slug) : localFollows.follow(slug)),
  };
}
