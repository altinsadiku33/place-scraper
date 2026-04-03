'use client'

import { useState, useCallback } from 'react'
import { toast } from 'sonner'
import { Download, LayoutGrid, TableIcon, Building2, Search, ChevronDown } from 'lucide-react'
import { SearchForm } from '@/components/search-form'
import { ResultsTable } from '@/components/results-table'
import { BusinessCards } from '@/components/business-cards'
import { ErrorBoundary, ResultsSkeleton } from '@/components/shared'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Empty, EmptyDescription, EmptyMedia, EmptyTitle } from '@/components/ui/empty'
import type { Business } from '@/lib/types'

type ViewMode = 'table' | 'cards'

export default function HomePage() {
  const [businesses, setBusinesses] = useState<Business[]>([])
  const [isLoading, setIsLoading] = useState(false)
  const [searchHadError, setSearchHadError] = useState(false)
  const [viewMode, setViewMode] = useState<ViewMode>('table')
  const [hasSearched, setHasSearched] = useState(false)
  const [nextPageToken, setNextPageToken] = useState<string | undefined>()
  const [isLoadingMore, setIsLoadingMore] = useState(false)
  const [currentQuery, setCurrentQuery] = useState('')
  const [currentLocation, setCurrentLocation] = useState('')

  const handleSearch = useCallback(async (query: string, location: string) => {
    setIsLoading(true)
    setSearchHadError(false)
    setHasSearched(true)
    setBusinesses([])
    setNextPageToken(undefined)
    setCurrentQuery(query)
    setCurrentLocation(location)

    try {
      const response = await fetch('/api/search', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ query, location }),
      })

      const data = await response.json()

      if (data.error) {
        toast.error(data.error)
        setSearchHadError(true)
        setBusinesses([])
      } else {
        setBusinesses(data.businesses)
        setNextPageToken(data.nextPageToken)
      }
    } catch {
      toast.error('Failed to search. Please try again.')
      setSearchHadError(true)
      setBusinesses([])
    } finally {
      setIsLoading(false)
    }
  }, [])

  const handleLoadMore = useCallback(async () => {
    if (!nextPageToken || isLoadingMore) return

    setIsLoadingMore(true)

    try {
      const response = await fetch('/api/search', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          query: currentQuery,
          location: currentLocation,
          pageToken: nextPageToken,
        }),
      })

      const data = await response.json()

      if (data.error) {
        toast.error(data.error)
      } else {
        setBusinesses((prev) => [...prev, ...data.businesses])
        setNextPageToken(data.nextPageToken)
      }
    } catch {
      toast.error('Failed to load more results. Please try again.')
    } finally {
      setIsLoadingMore(false)
    }
  }, [nextPageToken, isLoadingMore, currentQuery, currentLocation])

  const exportToCSV = useCallback(() => {
    if (businesses.length === 0) return

    const headers = ['Name', 'Address', 'Phone', 'Website', 'Rating', 'Reviews', 'Types', 'Open Now']
    const rows = businesses.map((b) => [
      `"${b.name.replace(/"/g, '""')}"`,
      `"${b.address.replace(/"/g, '""')}"`,
      `"${b.phone}"`,
      `"${b.website}"`,
      b.rating.toString(),
      b.reviewCount.toString(),
      `"${b.types.join(', ')}"`,
      b.openNow !== undefined ? (b.openNow ? 'Yes' : 'No') : '',
    ])

    const csv = [headers.join(','), ...rows.map((r) => r.join(','))].join('\n')
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' })
    const url = URL.createObjectURL(blob)
    const link = document.createElement('a')
    link.href = url
    link.download = `businesses-${new Date().toISOString().split('T')[0]}.csv`
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)
    URL.revokeObjectURL(url)
  }, [businesses])

  const exportToJSON = useCallback(() => {
    if (businesses.length === 0) return

    const json = JSON.stringify(businesses, null, 2)
    const blob = new Blob([json], { type: 'application/json' })
    const url = URL.createObjectURL(blob)
    const link = document.createElement('a')
    link.href = url
    link.download = `businesses-${new Date().toISOString().split('T')[0]}.json`
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)
    URL.revokeObjectURL(url)
  }, [businesses])

  return (
    <ErrorBoundary>
      <main className="min-h-screen bg-background">
        <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
          <div className="mb-8 text-center">
            <div className="mb-4 flex items-center justify-center gap-3">
              <div className="bg-primary/10 flex size-12 items-center justify-center rounded-xl">
                <Building2 className="text-primary size-6" />
              </div>
              <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">
                Business Finder
              </h1>
            </div>
            <p className="text-muted-foreground mx-auto max-w-2xl text-balance">
              Search for businesses using Google Maps data. Find contact information, 
              ratings, and more. Export your results to CSV or JSON.
            </p>
          </div>

          <Card className="mb-8 overflow-visible">
            <CardHeader>
              <CardTitle className="text-lg">Search Parameters</CardTitle>
              <CardDescription>
                Pick or type a business niche and a location — suggestions appear as you type
              </CardDescription>
            </CardHeader>
            <CardContent>
              <SearchForm onSearch={handleSearch} isLoading={isLoading} />
            </CardContent>
          </Card>

          {isLoading && <ResultsSkeleton viewMode={viewMode} />}

        {hasSearched && !isLoading && !searchHadError && (
          <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-center gap-2">
              <Badge variant="secondary" className="text-sm">
                {businesses.length} {businesses.length === 1 ? 'result' : 'results'}
              </Badge>
            </div>

            {businesses.length > 0 && (
              <div className="flex flex-wrap items-center gap-2">
                <div className="bg-muted flex rounded-lg p-1">
                  <Button
                    variant={viewMode === 'table' ? 'default' : 'ghost'}
                    size="sm"
                    onClick={() => setViewMode('table')}
                    className="gap-1.5"
                  >
                    <TableIcon className="size-4" />
                    <span className="hidden sm:inline">Table</span>
                  </Button>
                  <Button
                    variant={viewMode === 'cards' ? 'default' : 'ghost'}
                    size="sm"
                    onClick={() => setViewMode('cards')}
                    className="gap-1.5"
                  >
                    <LayoutGrid className="size-4" />
                    <span className="hidden sm:inline">Cards</span>
                  </Button>
                </div>

                <div className="flex gap-2">
                  <Button variant="outline" size="sm" onClick={exportToCSV}>
                    <Download className="mr-1.5 size-4" />
                    CSV
                  </Button>
                  <Button variant="outline" size="sm" onClick={exportToJSON}>
                    <Download className="mr-1.5 size-4" />
                    JSON
                  </Button>
                </div>
              </div>
            )}
          </div>
        )}

        {hasSearched && !isLoading && businesses.length === 0 && !searchHadError && (
          <Empty className="py-16">
            <EmptyMedia variant="icon">
              <Search className="size-6" />
            </EmptyMedia>
            <EmptyTitle>No businesses found</EmptyTitle>
            <EmptyDescription>
              Try adjusting your search terms or using a different location.
            </EmptyDescription>
          </Empty>
        )}

        {businesses.length > 0 && (
          <>
            {viewMode === 'table' ? (
              <ResultsTable businesses={businesses} />
            ) : (
              <BusinessCards businesses={businesses} />
            )}
            
            {nextPageToken && (
              <div className="mt-6 flex justify-center">
                <Button
                  variant="outline"
                  size="lg"
                  onClick={handleLoadMore}
                  disabled={isLoadingMore}
                  className="gap-2"
                >
                  {isLoadingMore ? (
                    <>
                      <span className="size-4 animate-spin rounded-full border-2 border-current border-t-transparent" />
                      Loading...
                    </>
                  ) : (
                    <>
                      <ChevronDown className="size-4" />
                      Load More Results
                    </>
                  )}
                </Button>
              </div>
            )}
          </>
        )}
      </div>
    </main>
  </ErrorBoundary>
  )
}
