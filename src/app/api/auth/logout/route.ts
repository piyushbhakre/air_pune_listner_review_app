import type { NextRequest } from "next/server";
import { handleBffLogout } from "@/lib/server/bffHandlers";

export async function POST(request: NextRequest) {
  return handleBffLogout(request);
}
