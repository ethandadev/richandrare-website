import { revalidateTag } from "next/cache"
import { timingSafeEqual } from "node:crypto"
import { NextResponse, type NextRequest } from "next/server"

const ALLOWED = new Set(["products", "categories", "collections", "content", "regions"])

function same(a: string, b: string) {
  const x = Buffer.from(a)
  const y = Buffer.from(b)
  return x.length === y.length && timingSafeEqual(x, y)
}

/** The backend calls this after staff save something, so the shop shows it within seconds. */
export async function POST(req: NextRequest) {
  const secret = process.env.REVALIDATE_SECRET || ""
  const given = req.headers.get("x-revalidate-secret") || ""
  if (!secret || !same(given, secret)) return NextResponse.json({ ok: false }, { status: 401 })
  const body = await req.json().catch(() => ({}))
  const tags: string[] = Array.isArray(body?.tags) ? body.tags.filter((t: unknown) => typeof t === "string" && ALLOWED.has(t)) : []
  for (const t of tags) revalidateTag(t, "max")
  return NextResponse.json({ ok: true, tags })
}
