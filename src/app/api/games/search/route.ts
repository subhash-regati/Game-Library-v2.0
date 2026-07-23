import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'

// GET /api/games/search?q=...&apiKey=...
// Proxies a RAWG API search. If no API key is provided, falls back to local search by title.
export async function GET(req: NextRequest) {
  const url = req.nextUrl
  const q = (url.searchParams.get('q') ?? '').trim()
  const apiKeySetting = await db.setting.findUnique({ where: { id: 'rawg_api_key' } })
  const apiKey = apiKeySetting?.value?.trim() || ''

  if (!q) {
    return NextResponse.json({ results: [] })
  }

  if (!apiKey) {
    // Local fallback — search the user's existing library by title.
    const local = await db.game.findMany({
      where: { title: { contains: q } },
      take: 12,
    })
    return NextResponse.json({
      results: local.map((g) => ({
        id: g.id,
        rawgId: g.rawgId,
        name: g.title,
        background_image: g.coverUrl,
        released: g.releaseYear ? String(g.releaseYear) : null,
        _local: true,
      })),
      source: 'local',
    })
  }

  try {
    const r = await fetch(
      `https://api.rawg.io/api/games?key=${encodeURIComponent(apiKey)}&search=${encodeURIComponent(q)}&page_size=12`,
      { cache: 'no-store' },
    )
    if (!r.ok) {
      return NextResponse.json(
        { error: `RAWG responded with ${r.status}` },
        { status: 502 },
      )
    }
    const data = await r.json()
    return NextResponse.json({
      results: (data.results ?? []).map((g: any) => ({
        rawgId: g.id,
        name: g.name,
        background_image: g.background_image,
        released: g.released,
        rating: g.rating,
        genres: (g.genres ?? []).map((x: any) => x.name),
        platforms: (g.platforms ?? []).map((x: any) => x.platform?.name).filter(Boolean),
        _local: false,
      })),
      source: 'rawg',
    })
  } catch (e: any) {
    return NextResponse.json({ error: e?.message ?? 'fetch failed' }, { status: 500 })
  }
}
