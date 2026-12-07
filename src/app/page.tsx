import { PortalHeader } from "@/components/PortalHeader";
import { TutorDashboard } from "@/components/TutorDashboard";

export default function HomePage() {
  return (
    <div className="min-h-screen bg-slate-50">
      <PortalHeader />
      <TutorDashboard />
    </div>
  );
}
