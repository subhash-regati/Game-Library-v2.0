import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'

type Ctx = { params: Promise<{ id: string }> }

// GET /api/lists/[id] — list with its games (ordered)
export async function GET(_req: NextRequest, { params }: Ctx) {
  const { id } = await params
  const list = await db.list.findUnique({
    where: { id },
    include: {
      items: {
        orderBy: { order: 'asc' },
        include: { game: true },
      },
    },
  })
  if (!list) return NextResponse.json({ error: 'not found' }, { status: 404 })
  return NextResponse.json({ list })
}

// PUT /api/lists/[id] — rename / update description
export async function PUT(req: NextRequest, { params }: Ctx) {
  const { id } = await params
  const body = await req.json()
  const list = await db.list.update({
    where: { id },
    data: {
      name: body.name?.trim() ?? undefined,
      description: body.description !== undefined ? (body.description?.trim() || null) : undefined,
    },
  })
  return NextResponse.json({ list })
}

// DELETE /api/lists/[id]
export async function DELETE(_req: NextRequest, { params }: Ctx) {
  const { id } = await params
  await db.list.delete({ where: { id } })
  return NextResponse.json({ ok: true })
}
