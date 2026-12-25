"use client";

import { Check, Plus } from "lucide-react";
import { useFollows } from "@/hooks/useFollows";

export function FollowButton({ slug, name, size = "sm" }: { slug: string; name: string; size?: "sm" | "md" }) {
  const { isFollowing, toggle } = useFollows();
  const on = isFollowing(slug);
  return (
    <button
      type="button"
      aria-pressed={on}
      aria-label={on ? `Unfollow ${name}` : `Follow ${name}`}
      onClick={() => toggle(slug)}
      className={`group/follow relative z-10 inline-flex shrink-0 items-center justify-center gap-1.5 rounded-[5px] border font-medium transition-colors duration-150 active:scale-[0.98] ${
        size === "md" ? "h-10 w-32 text-sm" : "h-8 w-[104px] text-xs"
      } ${on ? "border-accent bg-accent text-paper hover:bg-accent-deep" : "border-rule text-ink hover:border-ink"}`}
    >
      {on ? <Check size={13} strokeWidth={2.25} aria-hidden /> : <Plus size={13} strokeWidth={2.25} aria-hidden />}
      {on ? (
        <>
          <span className="group-hover/follow:hidden">Following</span>
          <span className="hidden group-hover/follow:inline">Unfollow</span>
        </>
      ) : (
        "Follow"
      )}
    </button>
  );
}
