import { Card, CardContent } from "@/components/ui/card"
import { cn } from "@/lib/utils"
import type { CommunityAlert } from "@/src/lib/types"
import { AlertTriangle, Info, Wrench, Droplets } from "lucide-react"

const typeConfig = {
  maintenance: { icon: Wrench, color: "text-amber-600 dark:text-amber-400", bg: "bg-amber-500/10" },
  outage: { icon: AlertTriangle, color: "text-red-600 dark:text-red-400", bg: "bg-red-500/10" },
  restriction: { icon: Droplets, color: "text-blue-600 dark:text-blue-400", bg: "bg-blue-500/10" },
  info: { icon: Info, color: "text-emerald-600 dark:text-emerald-400", bg: "bg-emerald-500/10" },
}

export default function AlertCard({ alert }: { alert: CommunityAlert }) {
  const config = typeConfig[alert.type]
  const Icon = config.icon

  return (
    <Card className="animate-fade-in overflow-hidden">
      <CardContent className="p-4">
        <div className="flex gap-3">
          <div className={cn("flex size-10 shrink-0 items-center justify-center rounded-xl", config.bg)}>
            <Icon className={cn("size-5", config.color)} />
          </div>
          <div className="min-w-0 flex-1">
            <p className="text-xs font-medium text-muted-foreground">{alert.municipality}</p>
            <p className="font-semibold">{alert.title}</p>
            <p className="mt-1 text-sm text-muted-foreground">{alert.message}</p>
            <p className="mt-2 text-xs text-muted-foreground">
              {new Date(alert.date).toLocaleDateString("en-ZA", { day: "numeric", month: "long", year: "numeric" })}
            </p>
          </div>
        </div>
      </CardContent>
    </Card>
  )
}
