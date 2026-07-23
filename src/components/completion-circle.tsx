'use client'

interface CompletionCircleProps {
  percent: number // 0-100
  size?: number // pixel size
  label?: string
}

// A circular progress indicator using SVG.
// Shows the % of games in a list that are marked as "played".
export function CompletionCircle({ percent, size = 44, label }: CompletionCircleProps) {
  const clamped = Math.max(0, Math.min(100, percent))
  const strokeWidth = 4
  const radius = (size - strokeWidth) / 2
  const circumference = 2 * Math.PI * radius
  const offset = circumference - (clamped / 100) * circumference

  // Color based on completion
  const color = clamped === 100 ? '#10b981' : clamped >= 50 ? '#0ea5e9' : clamped > 0 ? '#f59e0b' : '#94a3b8'

  return (
    <div className="inline-flex items-center gap-2">
      <div className="relative" style={{ width: size, height: size }}>
        <svg width={size} height={size} className="-rotate-90">
          {/* Background circle */}
          <circle
            cx={size / 2}
            cy={size / 2}
            r={radius}
            fill="none"
            stroke="currentColor"
            strokeWidth={strokeWidth}
            className="text-muted/30"
          />
          {/* Progress circle */}
          <circle
            cx={size / 2}
            cy={size / 2}
            r={radius}
            fill="none"
            stroke={color}
            strokeWidth={strokeWidth}
            strokeDasharray={circumference}
            strokeDashoffset={offset}
            strokeLinecap="round"
            style={{ transition: 'stroke-dashoffset 0.5s ease, stroke 0.3s ease' }}
          />
        </svg>
        <div className="absolute inset-0 flex items-center justify-center">
          <span className="text-[10px] font-bold tabular-nums" style={{ color }}>
            {Math.round(clamped)}%
          </span>
        </div>
      </div>
      {label && (
        <span className="text-xs text-muted-foreground">{label}</span>
      )}
    </div>
  )
}
