import { Card, CardContent } from "@/components/ui/card"
import { Phone, MapPin } from "lucide-react"
import type { Plumber } from "@/src/lib/types"

export default function PlumberCard({ plumber }: { plumber: Plumber }) {
  return (
    <Card className="animate-fade-in">
      <CardContent className="flex items-center justify-between p-4">
        <div>
          <p className="font-semibold">{plumber.name}</p>
          <p className="mt-0.5 flex items-center gap-1 text-sm text-muted-foreground">
            <MapPin className="size-3.5" />
            {plumber.distance} away
          </p>
        </div>
        <a
          href={`tel:${plumber.phone.replace(/\s/g, "")}`}
          className="flex items-center gap-1.5 rounded-lg bg-primary px-3 py-2 text-sm font-medium text-primary-foreground transition-opacity hover:opacity-90"
        >
          <Phone className="size-4" />
          Call
        </a>
      </CardContent>
    </Card>
  )
}
