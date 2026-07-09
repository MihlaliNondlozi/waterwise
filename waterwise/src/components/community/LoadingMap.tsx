"use client"

export default function LoadingMap() {
  return (
    <div className="h-[360px] w-full rounded-xl border bg-muted/10 flex items-center justify-center">
      <div className="animate-pulse space-y-2 text-center">
        <div className="h-6 w-48 rounded bg-gray-200 dark:bg-gray-700" />
        <div className="mx-auto mt-4 h-40 w-40 rounded bg-gray-200 dark:bg-gray-700" />
      </div>
    </div>
  )
}
