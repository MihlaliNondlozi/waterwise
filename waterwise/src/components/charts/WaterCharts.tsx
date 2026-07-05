/**
 * Water Usage Chart Component
 * Displays monthly water consumption as a bar chart
 */

"use client"

import {
  BarChart,
  Bar,
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
  Cell,
} from "recharts"
import type { ConsumptionRecord } from "@/src/types/models"

interface UsageChartProps {
  data: ConsumptionRecord[]
  title?: string
  height?: number
}

export function UsageChart({ data, title = "Monthly Water Usage", height = 300 }: UsageChartProps) {
  if (!data || data.length === 0) {
    return (
      <div className="flex h-[300px] items-center justify-center rounded-lg border-2 border-dashed border-gray-300 bg-gray-50 dark:border-gray-700 dark:bg-gray-900">
        <p className="text-sm text-gray-500 dark:text-gray-400">No data available</p>
      </div>
    )
  }

  const chartData = data
    .sort(
      (a, b) => new Date(a.recordedAt).getTime() - new Date(b.recordedAt).getTime()
    )
    .map((record) => ({
      month: record.month,
      usage: record.usage,
      cost: record.cost,
    }))

  // Determine color based on usage level
  const getBarColor = (usage: number): string => {
    const avg = chartData.reduce((sum, d) => sum + d.usage, 0) / chartData.length
    if (usage < avg * 0.8) return "#10b981" // Green - excellent
    if (usage < avg * 1.1) return "#3b82f6" // Blue - good
    if (usage < avg * 1.4) return "#f59e0b" // Amber - warning
    return "#ef4444" // Red - high
  }

  return (
    <div className="space-y-3">
      <h3 className="font-semibold text-gray-900 dark:text-white">{title}</h3>
      <div className="rounded-lg border border-gray-200 bg-white p-4 dark:border-gray-700 dark:bg-gray-800">
        <ResponsiveContainer width="100%" height={height}>
          <BarChart data={chartData}>
            <CartesianGrid strokeDasharray="3 3" stroke="rgba(0,0,0,0.1)" />
            <XAxis dataKey="month" stroke="rgba(0,0,0,0.5)" />
            <YAxis stroke="rgba(0,0,0,0.5)" />
            <Tooltip
              contentStyle={{
                backgroundColor: "rgba(0,0,0,0.8)",
                border: "none",
                borderRadius: "8px",
                color: "white",
              }}
              formatter={(value: number) => `${value.toLocaleString()} L`}
            />
            <Bar dataKey="usage" name="Usage (Litres)">
              {chartData.map((entry, index) => (
                <Cell key={`cell-${index}`} fill={getBarColor(entry.usage)} />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  )
}

/**
 * Cost Chart Component
 * Displays monthly water costs as a bar chart
 */
interface CostChartProps {
  data: ConsumptionRecord[]
  title?: string
  height?: number
}

export function CostChart({ data, title = "Monthly Water Costs", height = 300 }: CostChartProps) {
  if (!data || data.length === 0) {
    return (
      <div className="flex h-[300px] items-center justify-center rounded-lg border-2 border-dashed border-gray-300 bg-gray-50 dark:border-gray-700 dark:bg-gray-900">
        <p className="text-sm text-gray-500 dark:text-gray-400">No data available</p>
      </div>
    )
  }

  const chartData = data
    .sort(
      (a, b) => new Date(a.recordedAt).getTime() - new Date(b.recordedAt).getTime()
    )
    .map((record) => ({
      month: record.month,
      cost: record.cost,
    }))

  return (
    <div className="space-y-3">
      <h3 className="font-semibold text-gray-900 dark:text-white">{title}</h3>
      <div className="rounded-lg border border-gray-200 bg-white p-4 dark:border-gray-700 dark:bg-gray-800">
        <ResponsiveContainer width="100%" height={height}>
          <BarChart data={chartData}>
            <CartesianGrid strokeDasharray="3 3" stroke="rgba(0,0,0,0.1)" />
            <XAxis dataKey="month" stroke="rgba(0,0,0,0.5)" />
            <YAxis stroke="rgba(0,0,0,0.5)" />
            <Tooltip
              contentStyle={{
                backgroundColor: "rgba(0,0,0,0.8)",
                border: "none",
                borderRadius: "8px",
                color: "white",
              }}
              formatter={(value: number) => `R${value.toFixed(2)}`}
            />
            <Bar dataKey="cost" name="Cost (ZAR)" fill="#f59e0b" />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  )
}

/**
 * Trend Chart Component
 * Displays usage trend as a line chart
 */
interface TrendChartProps {
  data: ConsumptionRecord[]
  title?: string
  height?: number
}

export function TrendChart({
  data,
  title = "Usage Trend",
  height = 250,
}: TrendChartProps) {
  if (!data || data.length < 2) {
    return (
      <div className="flex h-[250px] items-center justify-center rounded-lg border-2 border-dashed border-gray-300 bg-gray-50 dark:border-gray-700 dark:bg-gray-900">
        <p className="text-sm text-gray-500 dark:text-gray-400">
          Need at least 2 months of data
        </p>
      </div>
    )
  }

  const chartData = data
    .sort(
      (a, b) => new Date(a.recordedAt).getTime() - new Date(b.recordedAt).getTime()
    )
    .map((record) => ({
      month: record.month,
      usage: record.usage,
      average: 0,
    }))

  // Calculate average
  const avgUsage =
    chartData.reduce((sum, d) => sum + d.usage, 0) / chartData.length
  chartData.forEach((d) => {
    d.average = avgUsage
  })

  return (
    <div className="space-y-3">
      <h3 className="font-semibold text-gray-900 dark:text-white">{title}</h3>
      <div className="rounded-lg border border-gray-200 bg-white p-4 dark:border-gray-700 dark:bg-gray-800">
        <ResponsiveContainer width="100%" height={height}>
          <LineChart data={chartData}>
            <CartesianGrid strokeDasharray="3 3" stroke="rgba(0,0,0,0.1)" />
            <XAxis dataKey="month" stroke="rgba(0,0,0,0.5)" />
            <YAxis stroke="rgba(0,0,0,0.5)" />
            <Tooltip
              contentStyle={{
                backgroundColor: "rgba(0,0,0,0.8)",
                border: "none",
                borderRadius: "8px",
                color: "white",
              }}
              formatter={(value: number) => `${value.toLocaleString()} L`}
            />
            <Legend />
            <Line
              type="monotone"
              dataKey="usage"
              stroke="#3b82f6"
              name="Monthly Usage"
              strokeWidth={2}
              dot={{ fill: "#3b82f6", r: 5 }}
              activeDot={{ r: 7 }}
            />
            <Line
              type="monotone"
              dataKey="average"
              stroke="#ef4444"
              name="Average"
              strokeDasharray="5 5"
              strokeWidth={2}
            />
          </LineChart>
        </ResponsiveContainer>
      </div>
    </div>
  )
}

/**
 * Comparison Chart Component
 * Compares current vs. previous month
 */
interface ComparisonChartProps {
  current: ConsumptionRecord
  previous?: ConsumptionRecord
}

export function ComparisonChart({ current, previous }: ComparisonChartProps) {
  const data = []

  if (previous) {
    data.push({
      period: previous.month,
      usage: previous.usage,
      cost: previous.cost,
    })
  }

  data.push({
    period: current.month,
    usage: current.usage,
    cost: current.cost,
  })

  const change = previous
    ? current.usage - previous.usage
    : 0
  const percentChange = previous
    ? Math.round((change / previous.usage) * 100 * 10) / 10
    : 0

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <h3 className="font-semibold text-gray-900 dark:text-white">
          Month-on-Month Comparison
        </h3>
        {previous && (
          <div className={`text-sm font-medium ${change > 0 ? "text-red-600" : "text-green-600"}`}>
            {change > 0 ? "+" : ""}{Math.abs(change).toLocaleString()}L ({percentChange > 0 ? "+" : ""}{percentChange}%)
          </div>
        )}
      </div>

      <div className="rounded-lg border border-gray-200 bg-white p-4 dark:border-gray-700 dark:bg-gray-800">
        <ResponsiveContainer width="100%" height={250}>
          <BarChart data={data}>
            <CartesianGrid strokeDasharray="3 3" stroke="rgba(0,0,0,0.1)" />
            <XAxis dataKey="period" stroke="rgba(0,0,0,0.5)" />
            <YAxis stroke="rgba(0,0,0,0.5)" />
            <Tooltip
              contentStyle={{
                backgroundColor: "rgba(0,0,0,0.8)",
                border: "none",
                borderRadius: "8px",
                color: "white",
              }}
              formatter={(value: number) => `${value.toLocaleString()} L`}
            />
            <Bar dataKey="usage" name="Usage (Litres)" fill="#3b82f6" />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  )
}
