"use client"

export default function CategoryFilter({ value, onChange }: { value: string; onChange: (v: string) => void }) {
  const options = [
    { key: "all", label: "All" },
    { key: "plumber", label: "Plumbers" },
    { key: "plumbing-supplier", label: "Suppliers" },
    { key: "hardware-store", label: "Hardware" },
    { key: "municipal-office", label: "Municipal" },
    { key: "water-utility", label: "Water Utilities" },
  ]
  return (
    <div className="flex flex-wrap gap-2">
      {options.map((o) => (
        <button
          key={o.key}
          onClick={() => onChange(o.key)}
          className={`rounded-full px-3 py-1 text-xs font-medium ${value === o.key ? "bg-blue-600 text-white" : "bg-gray-200 text-gray-700 dark:bg-gray-700 dark:text-gray-300"}`}
        >
          {o.label}
        </button>
      ))}
    </div>
  )
}
