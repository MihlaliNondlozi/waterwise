"use client"

import { Button } from "@/components/ui/button"

export default function MapError({ message, onRetry, onUseDefault }: { message: string; onRetry: () => void; onUseDefault: () => void }) {
  return (
    <div className="space-y-3 rounded-xl border bg-yellow-50 p-4 dark:bg-yellow-900">
      <p className="font-semibold text-yellow-800 dark:text-yellow-200">Location permission is required to display nearby plumbers and water services.</p>
      <p className="text-sm text-yellow-700 dark:text-yellow-300">{message}</p>
      <div className="flex gap-2">
        <Button onClick={onRetry} variant="outline">Retry Location</Button>
        <Button onClick={onUseDefault}>Use Default Location</Button>
      </div>
    </div>
  )
}
