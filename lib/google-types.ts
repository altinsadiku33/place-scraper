export interface GoogleGeocodeResponse {
  status: 'OK' | 'ZERO_RESULTS' | 'OVER_QUERY_LIMIT' | 'REQUEST_DENIED' | 'INVALID_REQUEST'
  results?: Array<{
    geometry: {
      location: {
        lat: number
        lng: number
      }
    }
    formatted_address?: string
  }>
  error_message?: string
}

export interface GooglePlaceDetailsResult {
  formatted_phone_number?: string
  website?: string
  formatted_address?: string
}

export interface GooglePlaceDetailsResponse {
  status: 'OK' | 'ZERO_RESULTS' | 'INVALID_REQUEST' | 'OVER_QUERY_LIMIT' | 'REQUEST_DENIED' | 'NOT_FOUND'
  result?: GooglePlaceDetailsResult
  error_message?: string
}

export interface GooglePlaceResult {
  place_id: string
  name: string
  vicinity?: string
  formatted_address?: string
  formatted_phone_number?: string
  website?: string
  rating?: number
  user_ratings_total?: number
  types?: string[]
  geometry: {
    location: {
      lat: number
      lng: number
    }
  }
  opening_hours?: {
    open_now?: boolean
  }
  price_level?: number
}

export interface GoogleNearbySearchResponse {
  status: 'OK' | 'ZERO_RESULTS' | 'OVER_QUERY_LIMIT' | 'REQUEST_DENIED' | 'INVALID_REQUEST' | 'UNKNOWN_ERROR'
  results?: GooglePlaceResult[]
  next_page_token?: string
  error_message?: string
}

export interface GoogleAutocompleteResponse {
  status: 'OK' | 'ZERO_RESULTS' | 'OVER_QUERY_LIMIT' | 'REQUEST_DENIED' | 'INVALID_REQUEST'
  predictions?: Array<{
    description: string
    place_id: string
  }>
  error_message?: string
}
