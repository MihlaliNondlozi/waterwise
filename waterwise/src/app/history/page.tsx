"use client"

import { useEffect, useMemo, useState } from "react"
import { Card, CardContent } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { useWaterWise } from "@/src/contexts/WaterWiseContext"
import { formatCurrency, formatLitres } from "@/src/lib/water-utils"
import type { MeterReading } from "@/src/lib/types"
import PageHeader from "@/src/components/PageHeader"
import { Search, ArrowUpDown } from "lucide-react"
import { Button } from "@/components/ui/button"

export default function HistoryPage() {
  const [readings, setReadings] = useState<MeterReading[]>([])
  const [search, setSearch] = useState("")
  const [sortAsc, setSortAsc] = useState(false)
  const [filterMonth, setFilterMonth] = useState("")
  // Call hook at top-level
  const { consumptionRecords } = useWaterWise()

  useEffect(() => {
    const mapped = consumptionRecords.map((r) => ({
      id: r.id,
      month: r.month,
      year: r.year,
      meterReading: r.currentReading,
      usage: r.usage,
      cost: r.cost,
      capturedAt: r.recordedAt,
    }))
    setReadings(mapped)
  }, [consumptionRecords])

  // Always show all 12 months in the UI; filter will select available data
  const months = useMemo(() => ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"], [])

  const filtered = useMemo(() => {
    let result = [...readings]
    if (search) {
      const q = search.toLowerCase()
      result = result.filter(
        (r) =>
          r.month.toLowerCase().includes(q) ||
          String(r.meterReading).includes(q) ||
          String(r.usage).includes(q)
      )
    }
    if (filterMonth) result = result.filter((r) => r.month === filterMonth)
    const monthOrder = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"]
    result.sort((a, b) => {
      const diff = monthOrder.indexOf(a.month) - monthOrder.indexOf(b.month)
      return sortAsc ? diff : -diff
    })
    return result
  }, [readings, search, filterMonth, sortAsc])

  return (
    <div className="animate-fade-in">
      <PageHeader title="History" subtitle="All your meter readings" />

      <div className="space-y-4 p-4">
      <div className="relative">
        <Search className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
        <Input
          placeholder="Search readings..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="pl-9"
        />
      </div>

      <div className="flex gap-2 overflow-x-auto pb-1">
        <Button
          size="sm"
          variant={filterMonth === "" ? "default" : "outline"}
          onClick={() => setFilterMonth("")}
        >
          All
        </Button>
        {months.map((m) => (
          <Button
            key={m}
            size="sm"
            variant={filterMonth === m ? "default" : "outline"}
            onClick={() => setFilterMonth(m)}
          >
            {m}
          </Button>
        ))}
        <Button size="sm" variant="outline" onClick={() => setSortAsc(!sortAsc)}>
          <ArrowUpDown className="size-3.5" />
          {sortAsc ? "Oldest" : "Newest"}
        </Button>
      </div>

      {filtered.length === 0 ? (
        <Card className="border-dashed">
          <CardContent className="py-10 text-center text-muted-foreground">
            No readings found
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-2">
          {filtered.map((r) => (
            <Card key={r.id} className="glass">
              <CardContent className="grid grid-cols-4 gap-2 p-4 text-sm">
                <div>
                  <p className="text-xs text-muted-foreground">Month</p>
                  <p className="font-semibold">{r.month} {r.year}</p>
                </div>
                <div>
                  <p className="text-xs text-muted-foreground">Reading</p>
                  <p className="font-medium">{formatLitres(r.meterReading).replace(" L", "")}</p>
                </div>
                <div>
                  <p className="text-xs text-muted-foreground">Usage</p>
                  <p className="font-medium">{formatLitres(r.usage)}</p>
                </div>
                <div>
                  <p className="text-xs text-muted-foreground">Cost</p>
                  <p className="font-medium text-primary">{formatCurrency(r.cost)}</p>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
      </div>
    </div>
  )
}
