import { notFound } from "next/navigation";
import { PracticeEntryForm } from "@/components/practices/practice-entry-form";
import { ALL_PRACTICES, getUnifiedPractice } from "@/lib/practice-library";

export function generateStaticParams() {
  return ALL_PRACTICES.map((practice) => ({
    id: practice.id,
  }));
}

export default async function PracticePage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const practice = getUnifiedPractice(id);
  if (!practice) notFound();
  return <PracticeEntryForm exercise={practice} />;
}
