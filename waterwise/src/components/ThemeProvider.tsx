"use client"

import { createContext, useContext, useEffect, useState } from "react"
import { getSettings, saveSettings } from "@/src/lib/storage"

type Theme = "light" | "dark"

const ThemeContext = createContext<{ theme: Theme; toggleTheme: () => void; setTheme: (t: Theme) => void }>({
  theme: "light",
  toggleTheme: () => {},
  setTheme: () => {},
})

export function ThemeProvider({ children }: { children: React.ReactNode }) {
  const [theme, setThemeState] = useState<Theme>("light")
  const [mounted, setMounted] = useState(false)

  useEffect(() => {
    const settings = getSettings()
    setThemeState(settings.theme)
    document.documentElement.classList.toggle("dark", settings.theme === "dark")
    setMounted(true)
  }, [])

  const setTheme = (t: Theme) => {
    setThemeState(t)
    document.documentElement.classList.toggle("dark", t === "dark")
    saveSettings({ theme: t })
  }

  const toggleTheme = () => setTheme(theme === "light" ? "dark" : "light")

  if (!mounted) return <div className="min-h-screen bg-background">{children}</div>

  return (
    <ThemeContext.Provider value={{ theme, toggleTheme, setTheme }}>
      {children}
    </ThemeContext.Provider>
  )
}

export const useTheme = () => useContext(ThemeContext)
