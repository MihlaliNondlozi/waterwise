"use client"

import { useState } from "react"
import { Card } from "@/components/ui/card"

export default function Onboarding() {
  const [people, setPeople] = useState(1)
  const [pool, setPool] = useState(false)

  return (
    <div className="p-4 space-y-4">
      <h1 className="text-xl font-bold">🏠 Setup Your Home</h1>

      <Card className="p-4 space-y-2">
        <p>How many people live in your household?</p>
        <input
          type="number"
          value={people}
          onChange={(e) => setPeople(Number(e.target.value))}
          className="border p-2 w-full"
        />
      </Card>

      <Card className="p-4 space-y-2">
        <p>Do you have a pool?</p>
        <button onClick={() => setPool(!pool)}>
          {pool ? "Yes" : "No"}
        </button>
      </Card>

      <Card className="p-4">
        <p className="font-semibold">Summary:</p>
        <p>Household: {people} people</p>
        <p>Pool: {pool ? "Yes" : "No"}</p>
      </Card>
    </div>
  )
}