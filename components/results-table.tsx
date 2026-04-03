'use client'

import { ExternalLink, Phone, MapPin, Clock } from 'lucide-react'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { StarRating, PriceLevel } from '@/components/shared'
import type { Business } from '@/lib/types'

interface ResultsTableProps {
  businesses: Business[]
}

export function ResultsTable({ businesses }: ResultsTableProps) {
  if (businesses.length === 0) {
    return null
  }

  return (
    <div className="rounded-lg border">
      <Table>
        <TableHeader>
          <TableRow className="bg-muted/50">
            <TableHead className="w-[250px]">Business Name</TableHead>
            <TableHead className="w-[300px]">Address</TableHead>
            <TableHead>Phone</TableHead>
            <TableHead>Rating</TableHead>
            <TableHead>Reviews</TableHead>
            <TableHead>Price</TableHead>
            <TableHead>Status</TableHead>
            <TableHead className="text-right">Website</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {businesses.map((business) => (
            <TableRow key={business.id}>
              <TableCell className="font-medium">
                <div className="flex flex-col gap-1">
                  <span className="line-clamp-1">{business.name}</span>
                  <div className="flex flex-wrap gap-1">
                    {business.types.slice(0, 2).map((type) => (
                      <Badge
                        key={type}
                        variant="secondary"
                        className="text-xs capitalize"
                      >
                        {type.replace(/_/g, ' ')}
                      </Badge>
                    ))}
                  </div>
                </div>
              </TableCell>
              <TableCell>
                <div className="flex items-start gap-1.5">
                  <MapPin className="text-muted-foreground mt-0.5 size-3.5 shrink-0" />
                  <span className="text-muted-foreground line-clamp-2 text-sm">
                    {business.address || 'Not available'}
                  </span>
                </div>
              </TableCell>
              <TableCell>
                {business.phone ? (
                  <a
                    href={`tel:${business.phone}`}
                    className="text-primary flex items-center gap-1.5 hover:underline"
                  >
                    <Phone className="size-3.5" />
                    <span className="text-sm">{business.phone}</span>
                  </a>
                ) : (
                  <span className="text-muted-foreground text-sm">-</span>
                )}
              </TableCell>
              <TableCell>
                <StarRating rating={business.rating} showCount={false} />
              </TableCell>
              <TableCell>
                <span className="text-muted-foreground text-sm">
                  {business.reviewCount.toLocaleString()}
                </span>
              </TableCell>
              <TableCell>
                <PriceLevel level={business.priceLevel} />
              </TableCell>
              <TableCell>
                {business.openNow !== undefined ? (
                  <Badge variant={business.openNow ? 'default' : 'secondary'}>
                    <Clock className="mr-1 size-3" />
                    {business.openNow ? 'Open' : 'Closed'}
                  </Badge>
                ) : (
                  <span className="text-muted-foreground text-sm">-</span>
                )}
              </TableCell>
              <TableCell className="text-right">
                {business.website ? (
                  <Button variant="ghost" size="sm" asChild>
                    <a
                      href={business.website}
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      <ExternalLink className="mr-1 size-3.5" />
                      Visit
                    </a>
                  </Button>
                ) : (
                  <span className="text-muted-foreground text-sm">-</span>
                )}
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  )
}
