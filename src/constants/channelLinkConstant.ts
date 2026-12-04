import type { StationChannelId } from "@/components/channel-switcher/ChannelSwitcherModel";

export const PUNE_PRIMARY_STREAM_URL =
  "https://d1cvqgmbcpg5yn.cloudfront.net/39d650ca0476a1fe/39d650ca0476a1fe.m3u8";

export const PUNE_VBS_STREAM_URL =
  "https://radio.wavespb.com/live/7b3a089ab67dcf3c/7b3a089ab67dcf3c.m3u8";

export const CHANNEL_STREAM_LINKS: Record<StationChannelId, string> = {
  "pune-primary": PUNE_PRIMARY_STREAM_URL,
  "pune-vbs": PUNE_VBS_STREAM_URL,
};

export const CHANNEL_DISPLAY_NAMES: Record<StationChannelId, string> = {
  "pune-primary": "Pune Primary",
  "pune-vbs": "Pune VBS",
};
