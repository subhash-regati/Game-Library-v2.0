import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'

// GET /api/settings — return settings (includes rawgApiKey value for local use)
export async function GET() {
  const apiKey = await db.setting.findUnique({ where: { id: 'rawg_api_key' } })
  return NextResponse.json({
    rawgApiKey: apiKey?.value ?? '',
    rawgApiKeySet: !!apiKey?.value?.trim(),
  })
}

// PUT /api/settings — update settings
export async function PUT(req: NextRequest) {
  const body = await req.json()
  if (typeof body.rawgApiKey !== 'string') {
    return NextResponse.json({ error: 'rawgApiKey (string) required' }, { status: 400 })
  }
  const value = body.rawgApiKey.trim()
  await db.setting.upsert({
    where: { id: 'rawg_api_key' },
    create: { id: 'rawg_api_key', value },
    update: { value },
  })
  return NextResponse.json({ ok: true })
}