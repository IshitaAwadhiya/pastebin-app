import { NextResponse } from "next/server";
import { isPersistenceAvailable } from "@/lib/redis";

export async function GET() {
  const ok = isPersistenceAvailable();
  return NextResponse.json({ ok }, { status: 200 });
}
