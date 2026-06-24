"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import { Home, Camera, BarChart3, History, Users, Settings } from "lucide-react"
import { cn } from "@/lib/utils"

const navItems = [
  { href: "/dashboard", label: "Dashboard", icon: Home },
  { href: "/capture", label: "Capture", icon: Camera },
  { href: "/insights", label: "Insights", icon: BarChart3 },
  { href: "/history", label: "History", icon: History },
  { href: "/community", label: "Community", icon: Users },
  { href: "/settings", label: "Settings", icon: Settings },
]

export default function BottomNav() {
  const pathname = usePathname()

  return (
    <nav className="fixed bottom-0 left-0 right-0 z-50 border-t-2 border-sky-200/80 bg-card/95 backdrop-blur-md dark:border-sky-900/50">
      <div className="mx-auto h-0.5 max-w-md bg-gradient-to-r from-sky-600 via-sky-400 to-sky-600" />
      <div className="mx-auto flex max-w-md justify-around px-1 py-2">
        {navItems.map(({ href, label, icon: Icon }) => {
          const active = pathname === href || pathname.startsWith(href + "/")
          return (
            <Link
              key={href}
              href={href}
              className={cn(
                "flex flex-col items-center gap-0.5 rounded-lg px-2 py-1 text-[10px] transition-colors",
                active
                  ? "text-sky-600 font-semibold dark:text-sky-400"
                  : "text-muted-foreground hover:text-sky-600"
              )}
            >
              <Icon size={20} strokeWidth={active ? 2.5 : 2} />
              <span>{label}</span>
              {active && (
                <span className="h-0.5 w-4 rounded-full bg-sky-500" />
              )}
            </Link>
          )
        })}
      </div>
    </nav>
  )
}
