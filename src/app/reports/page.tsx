import { PortalHeader } from "@/components/PortalHeader";
import { CustomReportBuilder } from "@/components/CustomReportBuilder";

export default function ReportsPage() {
  return (
    <div className="min-h-screen bg-slate-50">
      <PortalHeader />
      <CustomReportBuilder />
    </div>
  );
}
