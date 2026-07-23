import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'

type Ctx = { params: Promise<{ id: string }> }

// GET /api/games/[id]
export async function GET(_req: NextRequest, { params }: Ctx) {
  const { id } = await params
  const game = await db.game.findUnique({ where: { id } })
  if (!game) return NextResponse.json({ error: 'not found' }, { status: 404 })
  return NextResponse.json({ game })
}

// PUT /api/games/[id] — update tracking fields
export async function PUT(req: NextRequest, { params }: Ctx) {
  const { id } = await params
  const body = await req.json()

  const data: any = {}
  if (body.title !== undefined) data.title = String(body.title).trim()
  if (body.coverUrl !== undefined) data.coverUrl = body.coverUrl?.trim() || null
  if (body.description !== undefined) data.description = body.description?.trim() || null
  if (body.releaseYear !== undefined) data.releaseYear = body.releaseYear ? Number(body.releaseYear) : null
  if (body.developer !== undefined) data.developer = body.developer?.trim() || null
  if (body.publisher !== undefined) data.publisher = body.publisher?.trim() || null
  if (body.genres !== undefined) {
    data.genres = Array.isArray(body.genres) ? body.genres.join(',') : (body.genres ?? '')
  }
  if (body.platforms !== undefined) {
    data.platforms = Array.isArray(body.platforms) ? body.platforms.join(',') : (body.platforms ?? '')
  }
  if (body.status !== undefined) data.status = body.status
  if (body.rating !== undefined) data.rating = body.rating === null ? null : Number(body.rating)
  if (body.review !== undefined) data.review = body.review?.trim() || null
  if (body.hoursPlayed !== undefined) data.hoursPlayed = body.hoursPlayed === null ? null : Number(body.hoursPlayed)
  if (body.favorite !== undefined) data.favorite = !!body.favorite
  if (body.backedUp !== undefined) data.backedUp = !!body.backedUp
  if (body.trophy !== undefined) {
    // Only allow trophy for played games; auto-clear if status is changing away from played
    const valid = ['bronze', 'silver', 'gold', null]
    const t = body.trophy
    if (t === null || (typeof t === 'string' && valid.includes(t))) {
      // If status is also in this update and isn't 'played', force trophy null
      const effectiveStatus = body.status !== undefined ? body.status : (await db.game.findUnique({ where: { id }, select: { status: true } }))?.status
      data.trophy = effectiveStatus === 'played' ? t : null
    }
  }

  const game = await db.game.update({ where: { id }, data })
  return NextResponse.json({ game })
}

// DELETE /api/games/[id]
export async function DELETE(_req: NextRequest, { params }: Ctx) {
  const { id } = await params
  await db.game.delete({ where: { id } })
  return NextResponse.json({ ok: true })
}
