import { Suspense } from "react";
import { PortalHeader } from "@/components/PortalHeader";
import { TutorDetailClient } from "@/components/TutorDetailClient";

export default function TutorDetailPage() {
  return (
    <div className="min-h-screen bg-slate-50">
      <PortalHeader />
      <main className="mx-auto max-w-7xl px-4 py-6 sm:px-6">
        <Suspense
          fallback={
            <div className="rounded-2xl border border-slate-200 bg-white p-12 text-center text-sm text-slate-500">
              Loading tutor profile...
            </div>
          }
        >
          <TutorDetailClient />
        </Suspense>
      </main>
    </div>
  );
}
