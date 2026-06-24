import "./globals.css"
import BottomNav from "../components/Navbar"
import { ThemeProvider } from "../components/ThemeProvider"
import { WaterWiseProvider } from "../contexts/WaterWiseContext"

export const metadata = {
  title: "WaterWise SA",
  description: "Track water usage, save money, and reduce environmental impact",
  icons: { icon: "/waterwise-logo.svg" },
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className="bg-background text-foreground antialiased">
        <ThemeProvider>
          <WaterWiseProvider>
            <div className="app-shell mx-auto min-h-screen max-w-md pb-24 shadow-xl">
              {children}
            </div>
            <BottomNav />
          </WaterWiseProvider>
        </ThemeProvider>
      </body>
    </html>
  )
}
