import type { NextRequest } from "next/server";
import { handleProxy } from "@/lib/server-proxy/handlers";

type RouteContext = { params: Promise<{ path: string[] }> };

const routeHandler = (request: NextRequest, context: RouteContext) =>
  handleProxy(request, context);

export const GET = routeHandler;
export const POST = routeHandler;
export const PUT = routeHandler;
export const PATCH = routeHandler;
export const DELETE = routeHandler;
export const OPTIONS = routeHandler;
