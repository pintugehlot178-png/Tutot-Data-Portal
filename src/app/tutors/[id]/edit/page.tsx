import { Suspense } from "react";
import { PortalHeader } from "@/components/PortalHeader";
import { EditTutorClient } from "@/components/EditTutorClient";

export default function EditTutorPage() {
  return (
    <div className="min-h-screen bg-slate-50">
      <PortalHeader />
      <main className="mx-auto max-w-6xl px-4 py-6 sm:px-6">
        <Suspense
          fallback={
            <div className="rounded-2xl border border-slate-200 bg-white p-10 text-center text-sm text-slate-500">
              Loading tutor profile...
            </div>
          }
        >
          <EditTutorClient />
        </Suspense>
      </main>
    </div>
  );
}
