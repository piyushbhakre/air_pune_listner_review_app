import type { LiveCuesheetProgram } from "@/features/dashboard/DashboardModel";

export interface UpcomingProgramsCardProps {
  nextPrograms: LiveCuesheetProgram[];
  nextRefreshAt?: string | null;
  formatTimeRange: (timeIn: string, timeOut: string) => string;
}
