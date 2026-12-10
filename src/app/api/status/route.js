import { NextResponse } from "next/server";
import { getStatus } from "@/lib/status";

// What the open page polls. It goes through this server, so the browser never calls the OrmiTech API, and the CDN and this server's
// own cache answer almost every poll: the API sees about one request per 15 seconds, however many people have the page open.
export async function GET() {
  const { status, error } = await getStatus();
  if (error) return NextResponse.json({ error: true }, { status: 503, headers: { "Cache-Control": "no-store" } });
  return NextResponse.json(status, { headers: { "Cache-Control": "public, max-age=30, s-maxage=60, stale-while-revalidate=60" } });
}
