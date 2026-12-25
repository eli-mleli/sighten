import type { Metadata } from "next";
import { PredictionArchive } from "@/components/PredictionArchive";
import { PageHead } from "@/components/Section";
import { getViews } from "@/lib/repository";

export const metadata: Metadata = { title: "Predictions", description: "Every call has a date. Every result has a record." };

export default function PredictionsPage() {
  return (
    <>
      <PageHead title="Predictions" text="Every call has a date. Every result has a record." />
      <PredictionArchive rows={getViews()} />
    </>
  );
}
