'use client'

import { useState } from 'react'
import { Search, MapPin } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Field, FieldGroup, FieldLabel } from '@/components/ui/field'
import { Spinner } from '@/components/ui/spinner'
import { AutocompleteField } from '@/components/autocomplete-field'
import { BUSINESS_NICHES } from '@/lib/business-niches'

interface SearchFormProps {
  onSearch: (query: string, location: string) => void
  isLoading: boolean
}

async function fetchPlacePredictions(query: string): Promise<string[]> {
  try {
    const res = await fetch(`/api/places-autocomplete?q=${encodeURIComponent(query)}`)
    const data = (await res.json()) as {
      predictions?: { description: string }[]
      error?: string
    }
    if (!res.ok || data.error) return []
    return (data.predictions ?? []).map((p) => p.description)
  } catch {
    return []
  }
}

export function SearchForm({ onSearch, isLoading }: SearchFormProps) {
  const [query, setQuery] = useState('')
  const [location, setLocation] = useState('')

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (query.trim() && location.trim()) {
      onSearch(query.trim(), location.trim())
    }
  }

  return (
    <form onSubmit={handleSubmit} className="w-full">
      <FieldGroup className="gap-4">
        <div className="grid gap-4 sm:grid-cols-3">
          <AutocompleteField
            id="business-niche"
            label="Business type"
            icon={<Search className="size-4" />}
            placeholder="Type or pick a niche (e.g. restaurant, dentist)…"
            value={query}
            onChange={setQuery}
            mode="static"
            staticOptions={BUSINESS_NICHES}
            showAllOnEmpty
          />

          <AutocompleteField
            id="location"
            label="Location"
            icon={<MapPin className="size-4" />}
            placeholder="Type or pick a city, region, or country…"
            value={location}
            onChange={setLocation}
            mode="async"
            fetchSuggestions={fetchPlacePredictions}
            maxSuggestions={12}
          />

          <Field className="flex h-full flex-col justify-end">
            <FieldLabel className="sr-only">Run search</FieldLabel>
            <Button
              type="submit"
              disabled={isLoading || !query.trim() || !location.trim()}
              className="w-full"
            >
              {isLoading ? (
                <>
                  <Spinner className="mr-2" />
                  Searching...
                </>
              ) : (
                <>
                  <Search className="mr-2 size-4" />
                  Search
                </>
              )}
            </Button>
          </Field>
        </div>
      </FieldGroup>
    </form>
  )
}
