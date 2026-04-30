import { NextRequest, NextResponse } from "next/server";
import { FieldValue, Timestamp } from "firebase-admin/firestore";
import { db } from "@/lib/firebase";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const RATE_LIMIT_SECONDS = 60;

function getIp(req: NextRequest): string {
  const fwd = req.headers.get("x-forwarded-for");
  if (fwd) return fwd.split(",")[0]!.trim();
  const real = req.headers.get("x-real-ip");
  if (real) return real;
  return "unknown";
}

function clean(value: unknown, max: number): string | null {
  if (typeof value !== "string") return null;
  const trimmed = value.trim();
  if (!trimmed) return null;
  return trimmed.slice(0, max);
}

function ipKey(ip: string): string {
  return encodeURIComponent(ip);
}

export async function POST(req: NextRequest) {
  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }
  const data = body as { song?: unknown; name?: unknown; note?: unknown };
  const song = clean(data.song, 200);
  if (!song) return NextResponse.json({ error: "Song is required" }, { status: 400 });
  const name = clean(data.name, 80);
  const note = clean(data.note, 500);

  const ip = getIp(req);
  const firestore = db();
  const rateRef = firestore.collection("rate_limit").doc(ipKey(ip));
  const rateSnap = await rateRef.get();
  const last = rateSnap.exists
    ? (rateSnap.data()?.last_submitted_at as Timestamp | undefined)
    : undefined;
  if (last) {
    const elapsed = (Date.now() - last.toMillis()) / 1000;
    if (elapsed < RATE_LIMIT_SECONDS) {
      const wait = Math.ceil(RATE_LIMIT_SECONDS - elapsed);
      return NextResponse.json(
        { error: `Slow down — try again in ${wait}s.` },
        { status: 429 },
      );
    }
  }

  const ref = await firestore.collection("requests").add({
    song,
    name,
    note,
    status: "pending",
    created_at: FieldValue.serverTimestamp(),
    ip,
  });

  await rateRef.set({ last_submitted_at: FieldValue.serverTimestamp() });

  return NextResponse.json({ ok: true, id: ref.id });
}
