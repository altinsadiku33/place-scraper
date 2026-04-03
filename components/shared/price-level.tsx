interface PriceLevelProps {
  level?: number
}

export function PriceLevel({ level }: PriceLevelProps) {
  if (!level) return <span className="text-muted-foreground">-</span>
  return (
    <span className="font-medium text-emerald-600">
      {'$'.repeat(level)}
    </span>
  )
}
