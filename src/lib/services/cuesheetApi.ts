import { apiClient } from "@/lib/apiClient";

export interface LiveCuesheetProgram {
  programId: string;
  programName: string;
  announcerId: string;
  announcerName: string;
  timeIn: string;
  timeOut: string;
}

export interface LiveCuesheetData {
  live: boolean;
  cuesheetId: string | null;
  broadcastDate?: string;
  currentTime?: string;
  nextRefreshAt?: string | null;
  currentProgram: LiveCuesheetProgram | null;
  nextPrograms: LiveCuesheetProgram[];
}

export interface LiveCuesheetResponse {
  data: LiveCuesheetData;
}

export interface LiveCuesheetQueryParams {
  time?: string;
  date?: string;
}

export async function fetchLiveCuesheet(
  params?: LiveCuesheetQueryParams,
  signal?: AbortSignal
): Promise<LiveCuesheetData> {
  const searchParams = new URLSearchParams();
  if (params?.time) searchParams.set("time", params.time);
  if (params?.date) searchParams.set("date", params.date);

  const query = searchParams.toString();
  const path = query ? `/user/cuesheet/live?${query}` : "/user/cuesheet/live";

  const response = await apiClient.get<LiveCuesheetResponse>(path, { signal });
  return response.data;
}
