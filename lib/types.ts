export interface Business {
  id: string
  name: string
  address: string
  phone: string
  website: string
  rating: number
  reviewCount: number
  types: string[]
  location: {
    lat: number
    lng: number
  }
  openNow?: boolean
  priceLevel?: number
}

export interface SearchParams {
  query: string
  location: string
  radius: number
}

export interface SearchResponse {
  businesses: Business[]
  nextPageToken?: string
  error?: string
}
