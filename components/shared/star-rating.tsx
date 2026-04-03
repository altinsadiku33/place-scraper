import { Star } from 'lucide-react'

interface StarRatingProps {
  rating: number
  reviewCount?: number
  showCount?: boolean
}

export function StarRating({ rating, reviewCount, showCount = false }: StarRatingProps) {
  return (
    <div className="flex items-center gap-2">
      <div className="flex items-center gap-1">
        <Star className="size-4 fill-amber-400 text-amber-400" />
        <span className={showCount ? 'font-semibold' : 'font-medium'}>
          {rating.toFixed(1)}
        </span>
      </div>
      {showCount && reviewCount !== undefined && (
        <span className="text-muted-foreground text-sm">
          ({reviewCount.toLocaleString()} reviews)
        </span>
      )}
    </div>
  )
}
