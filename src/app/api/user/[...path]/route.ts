import type { NextRequest } from "next/server";
import { handleBffUserProxy } from "@/lib/server/bffHandlers";

interface CatchAllRouteContext {
  params: Promise<{ path: string[] }>;
}

export async function GET(request: NextRequest, context: CatchAllRouteContext) {
  const { path } = await context.params;
  return handleBffUserProxy(request, path);
}

export async function POST(request: NextRequest, context: CatchAllRouteContext) {
  const { path } = await context.params;
  return handleBffUserProxy(request, path);
}

export async function PUT(request: NextRequest, context: CatchAllRouteContext) {
  const { path } = await context.params;
  return handleBffUserProxy(request, path);
}

export async function PATCH(request: NextRequest, context: CatchAllRouteContext) {
  const { path } = await context.params;
  return handleBffUserProxy(request, path);
}

export async function DELETE(request: NextRequest, context: CatchAllRouteContext) {
  const { path } = await context.params;
  return handleBffUserProxy(request, path);
}
