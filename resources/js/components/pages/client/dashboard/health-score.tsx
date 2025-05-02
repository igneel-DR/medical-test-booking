import { Heart, TrendingUp, Activity } from "lucide-react"

interface HealthMetric {
  name: string
  value: number
  unit: string
  status: "normal" | "warning" | "critical"
  change: number
  trend: "up" | "down" | "stable"
}

interface HealthScoreProps {
  healthScore: number
  healthMetrics: HealthMetric[]
}

export default function HealthScore({ healthScore = 0, healthMetrics = [] }: HealthScoreProps) {
  // Get trend icon for health metrics
  const getTrendIcon = (trend: string) => {
    switch (trend) {
      case "up":
        return <TrendingUp className="h-4 w-4 text-red-500" />
      case "down":
        return <TrendingUp className="h-4 w-4 text-green-500 transform rotate-180" />
      case "stable":
        return <Activity className="h-4 w-4 text-blue-500" />
      default:
        return null
    }
  }

  return (
    <div className="rounded-xl border bg-card shadow-sm overflow-hidden">
      <div className="bg-primary/10 p-6">
        <div className="flex items-center justify-between">
          <h3 className="font-semibold text-lg">Health Score</h3>
          <Heart className="h-5 w-5 text-primary" />
        </div>
        <div className="mt-4 flex items-center justify-center">
          <div className="relative h-36 w-36">
            <svg className="h-full w-full" viewBox="0 0 100 100">
              <circle
                className="text-primary/10 stroke-current"
                strokeWidth="10"
                cx="50"
                cy="50"
                r="40"
                fill="transparent"
              ></circle>
              <circle
                className="text-primary stroke-current"
                strokeWidth="10"
                strokeLinecap="round"
                cx="50"
                cy="50"
                r="40"
                fill="transparent"
                strokeDasharray={`${healthScore * 2.51} 251.2`}
                strokeDashoffset="0"
                transform="rotate(-90 50 50)"
              ></circle>
            </svg>
            <div className="absolute inset-0 flex items-center justify-center">
              <div className="text-center">
                <p className="text-3xl font-bold">{healthScore}</p>
                <p className="text-xs text-muted-foreground">out of 100</p>
              </div>
            </div>
          </div>
        </div>
      </div>
      <div className="p-6">
        <h4 className="font-medium mb-4">Key Health Metrics</h4>
        <div className="space-y-4">
          {healthMetrics.map((metric, index) => (
            <div key={index} className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <div
                  className={`h-2 w-2 rounded-full ${
                    metric.status === "normal"
                      ? "bg-green-500"
                      : metric.status === "warning"
                        ? "bg-amber-500"
                        : "bg-red-500"
                  }`}
                ></div>
                <span className="text-sm">{metric.name}</span>
              </div>
              <div className="flex items-center gap-2">
                <span className="text-sm font-medium">
                  {metric.value} {metric.unit}
                </span>
                <div className="flex items-center gap-1">
                  {getTrendIcon(metric.trend)}
                  <span className="text-xs">{Math.abs(metric.change)}%</span>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}

