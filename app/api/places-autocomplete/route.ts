import { NextRequest, NextResponse } from 'next/server'
import { getAutocompletePredictions, geocodeFallback } from '@/lib/google-api'

const GOOGLE_PLACES_API_KEY = process.env.GOOGLE_PLACES_API_KEY

export async function GET(request: NextRequest) {
  const q = request.nextUrl.searchParams.get('q')?.trim() ?? ''
  if (q.length < 2) {
    return NextResponse.json({ predictions: [] as { description: string }[] })
  }

  if (!GOOGLE_PLACES_API_KEY) {
    return NextResponse.json(
      { predictions: [] as { description: string }[], error: 'API key not configured' },
      { status: 500 }
    )
  }

  try {
    let predictions = await getAutocompletePredictions(q)

    if (predictions.length === 0) {
      const formatted = await geocodeFallback(q)
      if (formatted) {
        predictions = [{ description: formatted }]
      }
    }

    return NextResponse.json({ predictions })
  } catch (error) {
    console.error('Autocomplete error:', error)
    return NextResponse.json({
      predictions: [] as { description: string }[],
      error: 'Failed to fetch predictions',
    })
  }
}
