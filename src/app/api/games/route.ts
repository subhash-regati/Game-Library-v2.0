import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'

// GET /api/games — list all games (optionally filtered by status / favorite / search / genre / trophy)
export async function GET(req: NextRequest) {
  const url = req.nextUrl
  const status = url.searchParams.get('status') ?? ''
  const favorite = url.searchParams.get('favorite')
  const q = url.searchParams.get('q') ?? ''
  const listId = url.searchParams.get('listId') ?? ''
  const genre = url.searchParams.get('genre') ?? ''
  const trophy = url.searchParams.get('trophy') ?? ''

  const where: any = {}

  if (status && status !== 'all') {
    where.status = status
  }
  if (favorite === '1') {
    where.favorite = true
  }
  if (q.trim()) {
    where.title = { contains: q }
  }
  if (listId) {
    where.listItems = { some: { listId } }
  }
  // Trophy filter — used by the 100% Completion tab
  if (trophy && trophy !== 'all') {
    if (trophy === 'gold') where.trophy = 'gold'
    else if (trophy === 'silver') where.trophy = 'silver'
    else if (trophy === 'bronze') where.trophy = 'bronze'
    else if (trophy === 'any') where.trophy = { not: null }
  }
  // Genre filter: SQLite LIKE for comma-separated genres
  // Match the genre as a whole word bounded by commas or string edges
  if (genre && genre !== 'all') {
    // Match: starts with genre, or contains `,genre` (after another genre)
    // Use Prisma's contains with the genre string — then filter more precisely in JS to avoid partial-word matches (e.g., "Action" vs "Action-Adventure")
    const games = await db.game.findMany({
      where: {
        ...where,
        genres: { contains: genre },
      },
      orderBy: [{ favorite: 'desc' }, { updatedAt: 'desc' }],
    })
    // Filter in JS to ensure whole-genre match
    const filtered = games.filter((g) => {
      const genres = g.genres.split(',').map((s) => s.trim()).filter(Boolean)
      return genres.some((gg) => gg.toLowerCase() === genre.toLowerCase())
    })
    return NextResponse.json({ games: filtered })
  }

  const games = await db.game.findMany({
    where,
    orderBy: [{ favorite: 'desc' }, { updatedAt: 'desc' }],
  })

  return NextResponse.json({ games })
}

// POST /api/games — create a new game (manual entry)
// Duplicate prevention: rejects if a game with the same title (case-insensitive)
// or same rawgId already exists in the library.
export async function POST(req: NextRequest) {
  const body = await req.json()

  if (!body.title || typeof body.title !== 'string' || !body.title.trim()) {
    return NextResponse.json({ error: 'title is required' }, { status: 400 })
  }

  const titleTrimmed = body.title.trim()

  // Duplicate check 1: by title (case-insensitive)
  // SQLite's LOWER() function is used via Prisma's `mode: 'insensitive'`
  // Note: SQLite doesn't natively support insensitive mode in older Prisma versions,
  // so we fetch all and compare in JS as a reliable fallback.
  const existingByTitle = await db.game.findMany({
    where: { title: { contains: titleTrimmed } },
    select: { id: true, title: true, rawgId: true },
  })
  const titleMatch = existingByTitle.find(
    (g) => g.title.trim().toLowerCase() === titleTrimmed.toLowerCase()
  )
  if (titleMatch) {
    return NextResponse.json(
      { error: `"${titleTrimmed}" is already in your library`, duplicate: true, existingId: titleMatch.id },
      { status: 409 }
    )
  }

  // Duplicate check 2: by rawgId (if provided)
  if (body.rawgId != null) {
    const existingByRawg = await db.game.findFirst({
      where: { rawgId: Number(body.rawgId) },
      select: { id: true, title: true },
    })
    if (existingByRawg) {
      return NextResponse.json(
        { error: `"${existingByRawg.title}" is already in your library (same RAWG ID)`, duplicate: true, existingId: existingByRawg.id },
        { status: 409 }
      )
    }
  }

  const game = await db.game.create({
    data: {
      title: titleTrimmed,
      coverUrl: body.coverUrl?.trim() || null,
      description: body.description?.trim() || null,
      releaseYear: body.releaseYear ? Number(body.releaseYear) : null,
      developer: body.developer?.trim() || null,
      publisher: body.publisher?.trim() || null,
      genres: Array.isArray(body.genres) ? body.genres.join(',') : (body.genres ?? ''),
      platforms: Array.isArray(body.platforms) ? body.platforms.join(',') : (body.platforms ?? ''),
      status: body.status ?? '',
      rating: body.rating ?? null,
      hoursPlayed: body.hoursPlayed ?? null,
      favorite: !!body.favorite,
      trophy: body.trophy ?? null,
      backedUp: !!body.backedUp,
      rawgId: body.rawgId ?? null,
    },
  })

  return NextResponse.json({ game })
}
