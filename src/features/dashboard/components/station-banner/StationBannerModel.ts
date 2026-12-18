import type { StationMetadata } from "@/features/dashboard/DashboardModel";

export interface StationBannerProps {
  station: StationMetadata;
  isSubmitted: boolean;
  isAiring?: boolean;
  broadcastDate?: string;
  isScheduleLive?: boolean;
  isRefreshingSchedule?: boolean;
  onRefreshSchedule?: () => void;
}
