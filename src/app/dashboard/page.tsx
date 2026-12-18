import RouteGuardView from "@/components/route-guard/RouteGuardView";
import DashboardView from "@/features/dashboard/DashboardView";

export default function DashboardPage() {
  return (
    <RouteGuardView>
      <DashboardView />
    </RouteGuardView>
  );
}
