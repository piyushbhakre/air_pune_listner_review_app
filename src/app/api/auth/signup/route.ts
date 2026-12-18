import type { NextRequest } from "next/server";
import { handleBffSignup } from "@/lib/server/bffHandlers";

export async function POST(request: NextRequest) {
  return handleBffSignup(request);
}
