import { NextRequest, NextResponse } from 'next/server'
import type { Business, SearchResponse } from '@/lib/types'
import { searchRateLimit } from '@/lib/rate-limit'
import { geocodeLocation, searchPlaces } from '@/lib/google-api'
import type { GooglePlaceResult } from '@/lib/google-types'

const GOOGLE_PLACES_API_KEY = process.env.GOOGLE_PLACES_API_KEY

function mapPlaceToBusiness(place: GooglePlaceResult): Business {
  return {
    id: place.place_id,
    name: place.name,
    address: place.formatted_address || place.vicinity || '',
    phone: place.formatted_phone_number || '',
    website: place.website || '',
    rating: place.rating || 0,
    reviewCount: place.user_ratings_total || 0,
    types: place.types || [],
    location: {
      lat: place.geometry.location.lat,
      lng: place.geometry.location.lng,
    },
    openNow: place.opening_hours?.open_now,
    priceLevel: place.price_level,
  }
}

export async function POST(request: NextRequest) {
  const rateLimitResult = searchRateLimit(request)
  if (rateLimitResult instanceof NextResponse) {
    return rateLimitResult
  }

  if (!GOOGLE_PLACES_API_KEY) {
    return NextResponse.json<SearchResponse>(
      {
        businesses: [],
        error: 'Google Places API key not configured. Please add GOOGLE_PLACES_API_KEY to your environment variables.',
      },
      { status: 500 }
    )
  }

  try {
    const body = await request.json()
    const { query, location, radius, pageToken } = body

    if (!query || !location) {
      return NextResponse.json<SearchResponse>(
        { businesses: [], error: 'Query and location are required' },
        { status: 400 }
      )
    }

    const geocoded = await geocodeLocation(location)
    if (!geocoded.ok) {
      if (geocoded.reason === 'not_found') {
        return NextResponse.json<SearchResponse>(
          { businesses: [], error: 'Could not find the specified location' },
          { status: 400 }
        )
      }
      return NextResponse.json<SearchResponse>(
        { businesses: [], error: geocoded.message },
        { status: 502 }
      )
    }

    const { results, nextPageToken } = await searchPlaces(
      query,
      geocoded.coords,
      radius || 5000,
      pageToken
    )

    const businesses: Business[] = results.map(mapPlaceToBusiness)

    return NextResponse.json<SearchResponse>({
      businesses,
      nextPageToken,
    })
  } catch (error) {
    console.error('Search error:', error)
    return NextResponse.json<SearchResponse>(
      {
        businesses: [],
        error: error instanceof Error ? error.message : 'An error occurred',
      },
      { status: 500 }
    )
  }
}
