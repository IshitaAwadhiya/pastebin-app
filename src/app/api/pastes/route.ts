import { NextRequest, NextResponse } from "next/server";
import { createPaste } from "@/lib/paste";
import { isPersistenceAvailable } from "@/lib/redis";

function getBaseUrl(request: NextRequest): string {
  const host = request.headers.get("host") ?? "";
  const proto = request.headers.get("x-forwarded-proto") ?? "http";
  return `${proto}://${host}`;
}

export async function POST(request: NextRequest) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json(
      { error: "Invalid JSON" },
      { status: 400 }
    );
  }

  if (body == null || typeof body !== "object") {
    return NextResponse.json(
      { error: "Invalid request body" },
      { status: 400 }
    );
  }

  const { content, ttl_seconds: ttlSeconds, max_views: maxViews } = body as Record<string, unknown>;

  if (typeof content !== "string" || content.trim() === "") {
    return NextResponse.json(
      { error: "content is required and must be a non-empty string" },
      { status: 400 }
    );
  }

  if (ttlSeconds !== undefined) {
    if (typeof ttlSeconds !== "number" || !Number.isInteger(ttlSeconds) || ttlSeconds < 1) {
      return NextResponse.json(
        { error: "ttl_seconds must be an integer >= 1" },
        { status: 400 }
      );
    }
  }

  if (maxViews !== undefined) {
    if (typeof maxViews !== "number" || !Number.isInteger(maxViews) || maxViews < 1) {
      return NextResponse.json(
        { error: "max_views must be an integer >= 1" },
        { status: 400 }
      );
    }
  }

  if (!isPersistenceAvailable()) {
    return NextResponse.json(
      { error: "Persistence unavailable" },
      { status: 503 }
    );
  }

  try {
    const { id } = await createPaste(
      content.trim(),
      ttlSeconds as number | undefined,
      maxViews as number | undefined
    );
    const baseUrl = getBaseUrl(request);
    const url = `${baseUrl}/p/${id}`;
    return NextResponse.json({ id, url }, { status: 201 });
  } catch {
    return NextResponse.json(
      { error: "Failed to create paste" },
      { status: 503 }
    );
  }
}
