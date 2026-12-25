import type { Metadata } from "next";
import { PeopleDirectory } from "@/components/PeopleDirectory";
import { PageHead } from "@/components/Section";
import { getPeople } from "@/lib/repository";

export const metadata: Metadata = { title: "People", description: "Explore the people behind crypto’s most notable predictions." };

export default function PeoplePage() {
  return (
    <>
      <PageHead title="People" text="Explore the people behind crypto’s most notable predictions." />
      <PeopleDirectory people={getPeople()} />
    </>
  );
}
