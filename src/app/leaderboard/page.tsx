import type { Metadata } from "next";
import { Leaderboard } from "@/components/Leaderboard";
import { PageHead } from "@/components/Section";
import { getPeople } from "@/lib/repository";

export const metadata: Metadata = { title: "Leaderboard", description: "People ranked by what their documented predictions actually did." };

export default function LeaderboardPage() {
  return (
    <>
      <PageHead title="Who actually saw it coming?" text="Ranked by what the documented calls did, with every method and exclusion shown." />
      <Leaderboard people={getPeople()} />
    </>
  );
}
