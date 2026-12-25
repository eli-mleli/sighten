import type { Metadata } from "next";
import { FollowingView } from "@/components/FollowingView";
import { PageHead } from "@/components/Section";
import { getActivity, getPeople, getViews } from "@/lib/repository";

export const metadata: Metadata = { title: "Following", description: "Calls and outcomes from the people you follow." };

export default function FollowingPage() {
  return (
    <>
      <PageHead title="Following" text="Calls and outcomes from the people you follow." />
      <FollowingView people={getPeople()} activity={getActivity()} predictions={getViews()} />
    </>
  );
}
