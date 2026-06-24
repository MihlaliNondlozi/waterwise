import { Card, CardContent } from "@/components/ui/card"
import { cn } from "@/lib/utils"

interface MetricCardProps {
  title: string
  value: string
  subtitle?: string
  className?: string
  accent?: "blue" | "green" | "default"
}

export default function MetricCard({ title, value, subtitle, className, accent = "default" }: MetricCardProps) {
  const accents = {
    blue: "border-l-4 border-l-sky-500 water-card",
    green: "border-l-4 border-l-emerald-500",
    default: "water-card",
  }

  return (
    <Card className={cn("animate-fade-in glass", accents[accent], className)}>
      <CardContent className="p-4">
        <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">{title}</p>
        <p className="mt-1 text-2xl font-bold">{value}</p>
        {subtitle && <p className="mt-0.5 text-xs text-muted-foreground">{subtitle}</p>}
      </CardContent>
    </Card>
  )
}
