import type {
  GoogleGeocodeResponse,
  GoogleNearbySearchResponse,
  GoogleAutocompleteResponse,
  GooglePlaceResult,
} from './google-types'

const GOOGLE_PLACES_API_KEY = process.env.GOOGLE_PLACES_API_KEY

const API_BASE_URL = 'https://maps.googleapis.com/maps/api'

async function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms))
}

async function fetchWithRetry<T>(
  url: string,
  maxRetries: number = 3,
  retryDelayMs: number = 1000
): Promise<T> {
  let lastError: Error | null = null

  for (let attempt = 0; attempt < maxRetries; attempt++) {
    try {
      const response = await fetch(url)
      if (!response.ok) {
        throw new Error(`HTTP error: ${response.status}`)
      }
      return await response.json()
    } catch (error) {
      lastError = error instanceof Error ? error : new Error('Unknown error')
      if (attempt < maxRetries - 1) {
        await sleep(retryDelayMs * Math.pow(2, attempt))
      }
    }
  }

  throw lastError || new Error('Max retries exceeded')
}

const cache = new Map<string, { data: unknown; timestamp: number }>()
const CACHE_TTL_MS = 5 * 60 * 1000

function getCacheKey(endpoint: string, params: Record<string, string>): string {
  const sortedParams = Object.entries(params)
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([k, v]) => `${k}=${v}`)
    .join('&')
  return `${endpoint}?${sortedParams}`
}

function getFromCache<T>(key: string): T | null {
  const cached = cache.get(key)
  if (!cached) return null
  if (Date.now() - cached.timestamp > CACHE_TTL_MS) {
    cache.delete(key)
    return null
  }
  return cached.data as T
}

function setCache(key: string, data: unknown): void {
  cache.set(key, { data, timestamp: Date.now() })
  if (cache.size > 100) {
    const oldestKey = cache.keys().next().value
    if (oldestKey) cache.delete(oldestKey)
  }
}

export type GeocodeOutcome =
  | { ok: true; coords: { lat: number; lng: number } }
  | { ok: false; reason: 'not_found' }
  | { ok: false; reason: 'api_error'; message: string }

export async function geocodeLocation(location: string): Promise<GeocodeOutcome> {
  const params = {
    address: location,
    key: GOOGLE_PLACES_API_KEY || '',
  }
  const cacheKey = getCacheKey('geocode', params)

  const cached = getFromCache<GoogleGeocodeResponse>(cacheKey)
  if (cached) {
    if (cached.status === 'OK' && cached.results && cached.results.length > 0) {
      return { ok: true, coords: cached.results[0].geometry.location }
    }
    if (cached.status === 'ZERO_RESULTS') {
      return { ok: false, reason: 'not_found' }
    }
  }

  const url = `${API_BASE_URL}/geocode/json?${new URLSearchParams(params).toString()}`
  const data = await fetchWithRetry<GoogleGeocodeResponse>(url)

  setCache(cacheKey, data)

  if (data.status === 'OK' && data.results && data.results.length > 0) {
    return { ok: true, coords: data.results[0].geometry.location }
  }

  if (data.status === 'ZERO_RESULTS') {
    return { ok: false, reason: 'not_found' }
  }

  const detail =
    data.error_message ||
    (data.status ? `Geocoding API returned ${data.status}` : 'Geocoding failed')
  return { ok: false, reason: 'api_error', message: detail }
}

export async function searchPlaces(
  query: string,
  location: { lat: number; lng: number },
  radius: number,
  pageToken?: string
): Promise<{ results: GooglePlaceResult[]; nextPageToken?: string }> {
  const fields = [
    'place_id',
    'name',
    'vicinity',
    'formatted_address',
    'formatted_phone_number',
    'website',
    'rating',
    'user_ratings_total',
    'types',
    'geometry',
    'opening_hours',
    'price_level',
  ].join(',')

  let url: string

  if (pageToken) {
    url = `${API_BASE_URL}/place/nearbysearch/json?pagetoken=${pageToken}&key=${GOOGLE_PLACES_API_KEY}`
  } else {
    const params = new URLSearchParams({
      location: `${location.lat},${location.lng}`,
      radius: radius.toString(),
      keyword: query,
      fields,
      key: GOOGLE_PLACES_API_KEY || '',
    })
    url = `${API_BASE_URL}/place/nearbysearch/json?${params.toString()}`
  }

  const data = await fetchWithRetry<GoogleNearbySearchResponse>(url)

  if (data.status !== 'OK' && data.status !== 'ZERO_RESULTS') {
    throw new Error(data.error_message || `API Error: ${data.status}`)
  }

  return {
    results: data.results || [],
    nextPageToken: data.next_page_token,
  }
}

export async function getAutocompletePredictions(
  query: string
): Promise<{ description: string }[]> {
  const params = {
    input: query,
    key: GOOGLE_PLACES_API_KEY || '',
  }
  const cacheKey = getCacheKey('autocomplete', params)

  const cached = getFromCache<GoogleAutocompleteResponse>(cacheKey)
  if (cached && cached.status === 'OK' && cached.predictions) {
    return cached.predictions.map((p) => ({ description: p.description }))
  }

  const url = `${API_BASE_URL}/place/autocomplete/json?${new URLSearchParams(params).toString()}`
  const data = await fetchWithRetry<GoogleAutocompleteResponse>(url)

  if (data.status === 'OK' && data.predictions) {
    setCache(cacheKey, data)
    return data.predictions.map((p) => ({ description: p.description }))
  }

  return []
}

export async function geocodeFallback(query: string): Promise<string | null> {
  const params = {
    address: query,
    key: GOOGLE_PLACES_API_KEY || '',
  }

  const url = `${API_BASE_URL}/geocode/json?${new URLSearchParams(params).toString()}`
  const data = await fetchWithRetry<GoogleGeocodeResponse>(url)

  if (data.status === 'OK' && data.results && data.results.length > 0) {
    return data.results[0].formatted_address || null
  }

  return null
}
