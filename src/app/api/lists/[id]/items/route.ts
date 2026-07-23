import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'

type Ctx = { params: Promise<{ id: string }> }

// POST /api/lists/[id]/items — add game to list
export async function POST(req: NextRequest, { params }: Ctx) {
  const { id } = await params
  const body = await req.json()
  if (!body.gameId) {
    return NextResponse.json({ error: 'gameId is required' }, { status: 400 })
  }

  // Determine next order
  const count = await db.listItem.count({ where: { listId: id } })

  try {
    const item = await db.listItem.create({
      data: { listId: id, gameId: body.gameId, order: count },
    })
    return NextResponse.json({ item })
  } catch (e: any) {
    // unique constraint → already in list
    return NextResponse.json({ error: 'already in list' }, { status: 409 })
  }
}

// DELETE /api/lists/[id]/items?gameId=...
export async function DELETE(req: NextRequest, { params }: Ctx) {
  const { id } = await params
  const gameId = req.nextUrl.searchParams.get('gameId')
  if (!gameId) return NextResponse.json({ error: 'gameId required' }, { status: 400 })

  await db.listItem.deleteMany({ where: { listId: id, gameId } })
  return NextResponse.json({ ok: true })
}
