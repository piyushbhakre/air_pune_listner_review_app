import type { NextRequest } from "next/server";
import { handleBffLogin } from "@/lib/server/bffHandlers";

export async function POST(request: NextRequest) {
  return handleBffLogin(request);
}
