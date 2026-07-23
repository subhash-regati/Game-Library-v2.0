import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'

// GET /api/lists — list all lists with game counts
export async function GET() {
  const lists = await db.list.findMany({
    orderBy: { createdAt: 'desc' },
    include: {
      _count: { select: { items: true } },
    },
  })
  return NextResponse.json({ lists })
}

// POST /api/lists — create a new list
export async function POST(req: NextRequest) {
  const body = await req.json()
  if (!body.name || typeof body.name !== 'string' || !body.name.trim()) {
    return NextResponse.json({ error: 'name is required' }, { status: 400 })
  }
  const list = await db.list.create({
    data: {
      name: body.name.trim(),
      description: body.description?.trim() || null,
    },
  })
  return NextResponse.json({ list })
}
