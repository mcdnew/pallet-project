import { NextRequest, NextResponse } from 'next/server'
import { searchListingsSchema } from '@/lib/validation'
import { searchListings } from '@/server/services/search.service'
import { logger } from '@/lib/logger'

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url)

    const filters = {
      country: searchParams.get('country') || undefined,
      postcode: searchParams.get('postcode') || undefined,
      radiusKm: searchParams.get('radiusKm') ? parseInt(searchParams.get('radiusKm')!) : undefined,
      grade: searchParams.get('grade') || undefined,
      condition: searchParams.get('condition') || undefined,
      ispm15: searchParams.get('ispm15') || undefined,
      minQty: searchParams.get('minQty') ? parseInt(searchParams.get('minQty')!) : undefined,
      maxPrice: searchParams.get('maxPrice') ? parseFloat(searchParams.get('maxPrice')!) : undefined,
      deliveryOffered: searchParams.get('deliveryOffered') === 'true' ? true : undefined,
      page: searchParams.get('page') ? parseInt(searchParams.get('page')!) : 1,
      limit: searchParams.get('limit') ? parseInt(searchParams.get('limit')!) : 20,
    }

    const validated = searchListingsSchema.parse(filters)
    const results = await searchListings(validated)

    return NextResponse.json(results)
  } catch (error: any) {
    logger.error({ error }, 'Search failed')
    return NextResponse.json({ error: error.message || 'Search failed' }, { status: 500 })
  }
}
