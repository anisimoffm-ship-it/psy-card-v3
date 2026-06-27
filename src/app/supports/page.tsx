import { Suspense } from "react";
import { SupportsPageContent } from "@/components/supports/supports-page-content";

export default function SupportsPage() {
  return (
    <Suspense fallback={null}>
      <SupportsPageContent />
    </Suspense>
  );
}
