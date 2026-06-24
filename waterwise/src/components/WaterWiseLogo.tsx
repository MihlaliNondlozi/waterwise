import { cn } from "@/lib/utils"

interface WaterWiseLogoProps {
  size?: "sm" | "md" | "lg"
  showText?: boolean
  className?: string
}

const sizes = { sm: 28, md: 36, lg: 44 }

export default function WaterWiseLogo({ size = "md", showText = true, className }: WaterWiseLogoProps) {
  const px = sizes[size]

  return (
    <div className={cn("flex items-center gap-2.5", className)}>
      <svg
        width={px}
        height={px}
        viewBox="0 0 48 48"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden
        className="shrink-0 drop-shadow-sm"
      >
        <defs>
          <linearGradient id="ww-drop" x1="24" y1="4" x2="24" y2="44" gradientUnits="userSpaceOnUse">
            <stop stopColor="#0ea5e9" />
            <stop offset="1" stopColor="#0369a1" />
          </linearGradient>
          <linearGradient id="ww-wave" x1="8" y1="32" x2="40" y2="32" gradientUnits="userSpaceOnUse">
            <stop stopColor="#38bdf8" />
            <stop offset="1" stopColor="#0284c7" />
          </linearGradient>
        </defs>
        <path
          d="M24 4C24 4 10 20 10 30a14 14 0 1 0 28 0C38 20 24 4 24 4Z"
          fill="url(#ww-drop)"
        />
        <path
          d="M12 34c3-2 6-3 12-3s9 1 12 3"
          stroke="url(#ww-wave)"
          strokeWidth="2.5"
          strokeLinecap="round"
          fill="none"
          opacity="0.9"
        />
        <path
          d="M14 38c2.5-1.5 5.5-2 10-2s7.5.5 10 2"
          stroke="#7dd3fc"
          strokeWidth="2"
          strokeLinecap="round"
          fill="none"
          opacity="0.7"
        />
        <ellipse cx="20" cy="22" rx="3" ry="4" fill="white" opacity="0.35" />
      </svg>
      {showText && (
        <div className="leading-tight">
          <span className="block text-base font-bold tracking-tight text-black">WaterWise</span>
          <span className="block text-[10px] font-semibold uppercase tracking-widest text-sky-600">SA</span>
        </div>
      )}
    </div>
  )
}
