"use client"

import notices from "@/src/data/waterNotices.mock.json"
import type { Notice } from "@/src/types/Notice"

export default function WaterNotices() {
  return (
    <div className="space-y-3">
      <h3 className="text-sm font-semibold">Water Notices</h3>
      {notices.map((n: Notice) => (
        <div key={n.id} className={`rounded-lg border p-3 ${n.severity === "critical" ? "border-red-300 bg-red-50" : n.severity === "warning" ? "border-yellow-300 bg-yellow-50" : "border-blue-300 bg-blue-50"}`}>
          <p className="font-semibold">{n.title}</p>
          <p className="text-sm text-muted-foreground">{n.area} • {new Date(n.date).toLocaleDateString()}</p>
          <p className="mt-2 text-sm">{n.description}</p>
        </div>
      ))}
    </div>
  )
}
