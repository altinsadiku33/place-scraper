'use client'

import { ExternalLink, Phone, MapPin, Clock } from 'lucide-react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { StarRating, PriceLevel } from '@/components/shared'
import type { Business } from '@/lib/types'

interface BusinessCardsProps {
  businesses: Business[]
}

export function BusinessCards({ businesses }: BusinessCardsProps) {
  if (businesses.length === 0) {
    return null
  }

  return (
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
      {businesses.map((business) => (
        <Card key={business.id} className="flex flex-col">
          <CardHeader className="pb-2">
            <div className="flex items-start justify-between gap-2">
              <CardTitle className="line-clamp-2 text-lg leading-tight">
                {business.name}
              </CardTitle>
              <div className="flex shrink-0 items-center gap-2">
                <PriceLevel level={business.priceLevel} />
                {business.openNow !== undefined && (
                  <Badge
                    variant={business.openNow ? 'default' : 'secondary'}
                    className="shrink-0"
                  >
                    <Clock className="mr-1 size-3" />
                    {business.openNow ? 'Open' : 'Closed'}
                  </Badge>
                )}
              </div>
            </div>
            <StarRating rating={business.rating} reviewCount={business.reviewCount} showCount />
          </CardHeader>
          <CardContent className="flex flex-1 flex-col gap-3">
            <div className="flex flex-wrap gap-1.5">
              {business.types.slice(0, 3).map((type) => (
                <Badge
                  key={type}
                  variant="outline"
                  className="text-xs capitalize"
                >
                  {type.replace(/_/g, ' ')}
                </Badge>
              ))}
            </div>

            <div className="space-y-2 text-sm">
              {business.address && (
                <div className="flex items-start gap-2">
                  <MapPin className="text-muted-foreground mt-0.5 size-4 shrink-0" />
                  <span className="text-muted-foreground line-clamp-2">
                    {business.address}
                  </span>
                </div>
              )}
              {business.phone && (
                <a
                  href={`tel:${business.phone}`}
                  className="text-primary flex items-center gap-2 hover:underline"
                >
                  <Phone className="size-4 shrink-0" />
                  <span>{business.phone}</span>
                </a>
              )}
            </div>

            <div className="mt-auto pt-2">
              {business.website ? (
                <Button variant="outline" size="sm" className="w-full" asChild>
                  <a
                    href={business.website}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    <ExternalLink className="mr-2 size-4" />
                    Visit Website
                  </a>
                </Button>
              ) : (
                <Button variant="outline" size="sm" className="w-full" disabled>
                  No Website Available
                </Button>
              )}
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  )
}
