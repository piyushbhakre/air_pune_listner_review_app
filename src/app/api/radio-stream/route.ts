import type { NextRequest } from "next/server";
import { handleRadioStreamProxy } from "@/lib/radioStreamProxy";

export async function GET(request: NextRequest) {
  return handleRadioStreamProxy(request);
}
