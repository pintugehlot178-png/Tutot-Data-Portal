import { PortalHeader } from "@/components/PortalHeader";
import { TutorForm } from "@/components/TutorForm";

export default function NewTutorPage() {
  return (
    <div className="min-h-screen bg-slate-50">
      <PortalHeader />
      <main className="mx-auto max-w-6xl px-4 py-6 sm:px-6">
        <TutorForm mode="create" />
      </main>
    </div>
  );
}
