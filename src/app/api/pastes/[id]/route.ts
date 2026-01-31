import { NextRequest, NextResponse } from "next/server";
import {
  getPaste,
  incrementViews,
  isExpired,
  getExpiresAt,
} from "@/lib/paste";
import { getNowMs } from "@/lib/test-time";
import { isPersistenceAvailable } from "@/lib/redis";

async function pasteUnavailable(): Promise<NextResponse> {
  return NextResponse.json(
    { error: "Paste not found or no longer available" },
    { status: 404 }
  );
}

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  if (!id) return pasteUnavailable();

  if (!isPersistenceAvailable()) {
    return NextResponse.json(
      { error: "Persistence unavailable" },
      { status: 503 }
    );
  }

  const nowMs = getNowMs(request);

  const viewCount = await incrementViews(id);
  const record = await getPaste(id);
  if (!record) return pasteUnavailable();
  if (isExpired(record, nowMs)) return pasteUnavailable();
  const maxViews = record.maxViews;
  if (maxViews != null && viewCount > maxViews) return pasteUnavailable();

  const remainingViews =
    maxViews != null ? Math.max(0, maxViews - viewCount) : null;
  const expiresAt = getExpiresAt(record);

  return NextResponse.json(
    {
      content: record.content,
      remaining_views: remainingViews,
      expires_at: expiresAt,
    },
    { status: 200 }
  );
}
