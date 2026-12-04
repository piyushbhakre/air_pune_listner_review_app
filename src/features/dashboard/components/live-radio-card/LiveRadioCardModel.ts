export type RadioPlaybackStatus = "idle" | "loading" | "playing" | "paused" | "error";

export interface LiveRadioCardProps {
  channelName: string;
  stationTitle: string;
  frequency: string;
  streamUrl: string;
  onAiringChange?: (isAiring: boolean) => void;
}
