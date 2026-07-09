"use client"

import contacts from "@/src/data/emergencyContacts.json"
import { Button } from "@/components/ui/button"

export default function EmergencyContacts() {
  return (
    <div className="space-y-2">
      <h3 className="text-sm font-semibold">Emergency Water Contacts</h3>
      {contacts.map((c: any) => (
        <div key={c.id} className="flex items-center justify-between rounded-xl border p-3">
          <div>
            <p className="font-medium">{c.name}</p>
            <p className="text-sm text-muted-foreground">{c.description}</p>
          </div>
          <Button asChild size="sm" variant="outline">
            <a href={`tel:${c.phone}`}>Call</a>
          </Button>
        </div>
      ))}
    </div>
  )
}
