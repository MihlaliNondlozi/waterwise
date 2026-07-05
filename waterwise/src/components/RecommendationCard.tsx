import { Card, CardContent } from "@/components/ui/card"
import { cn } from "@/lib/utils"
import type { Recommendation } from "@/src/lib/types"
import { Lightbulb, AlertTriangle, Info } from "lucide-react"

const icons = {
  high: AlertTriangle,
  medium: Lightbulb,
  low: Info,
}

const colors = {
  high: "border-l-red-500",
  medium: "border-l-sky-500",
  low: "border-l-sky-400",
}

export default function RecommendationCard({ recommendation }: { recommendation: Recommendation }) {
  const Icon = icons[recommendation.priority]

  return (
    <Card className={cn("border-l-4 animate-fade-in", colors[recommendation.priority])}>
      <CardContent className="flex gap-3 p-4">
        <Icon className="mt-0.5 size-5 shrink-0 text-sky-600" />
        <div>
          <p className="font-semibold text-sm">{recommendation.title}</p>
          <p className="mt-1 text-sm text-muted-foreground">{recommendation.description}</p>
        </div>
      </CardContent>
    </Card>
  )
}
