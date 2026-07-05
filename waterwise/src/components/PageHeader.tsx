import WaterWiseLogo from "./WaterWiseLogo"
import { cn } from "@/lib/utils"

interface PageHeaderProps {
  title: string
  subtitle?: string
  showLogo?: boolean
  className?: string
}

export default function PageHeader({ title, subtitle, showLogo = true, className }: PageHeaderProps) {
  return (
    <header className={cn("page-header relative overflow-hidden", className)}>
      <div className="water-accent-bar" />
      <div className="relative z-10 flex items-start justify-between gap-3 p-5">
        <div className="min-w-0 flex-1">
          <h1 className="text-xl font-bold tracking-tight text-black">{title}</h1>
          {subtitle && (
            <p className="mt-0.5 text-sm font-medium text-sky-700">{subtitle}</p>
          )}
        </div>
        {showLogo && <WaterWiseLogo size="md" showText={false} />}
      </div>
      <div className="water-wave-decoration" aria-hidden />
    </header>
  )
}
