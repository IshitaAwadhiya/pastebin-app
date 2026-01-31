import { notFound } from "next/navigation";
import { headers } from "next/headers";
import {
  getPaste,
  incrementViews,
  isExpired,
} from "@/lib/paste";
import { getNowMsFromHeaders } from "@/lib/test-time";
import { isPersistenceAvailable } from "@/lib/redis";

interface PageProps {
  params: Promise<{ id: string }>;
}

export default async function PastePage({ params }: PageProps) {
  const { id } = await params;
  if (!id) notFound();

  if (!isPersistenceAvailable()) notFound();

  const headersList = await headers();
  const nowMs = getNowMsFromHeaders(headersList.get("x-test-now-ms"));

  const viewCount = await incrementViews(id);
  const record = await getPaste(id);
  if (!record) notFound();
  if (isExpired(record, nowMs)) notFound();
  if (record.maxViews != null && viewCount > record.maxViews) notFound();

  return (
    <main className="min-h-screen bg-zinc-950 text-zinc-100 p-6">
      <pre className="whitespace-pre-wrap break-words font-mono text-sm max-w-3xl mx-auto bg-zinc-900 rounded-lg p-4 border border-zinc-800">
        {record.content}
      </pre>
    </main>
  );
}
