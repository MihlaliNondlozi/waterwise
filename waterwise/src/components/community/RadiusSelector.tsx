"use client"

import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"

export default function RadiusSelector({ value, onChange }: { value: number; onChange: (v: number) => void }) {
  const options = [1, 5, 10, 20, 50]
  return (
    <Select value={String(value)} onValueChange={(v) => onChange(Number(v))}>
      <SelectTrigger className="w-[120px]">
        <SelectValue placeholder="Radius" />
      </SelectTrigger>
      <SelectContent>
        {options.map((o) => (
          <SelectItem key={o} value={String(o)}>{o} km</SelectItem>
        ))}
      </SelectContent>
    </Select>
  )
}
