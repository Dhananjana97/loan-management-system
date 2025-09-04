"use client"

import { Bar, BarChart, ResponsiveContainer, XAxis, YAxis, Tooltip, Legend } from "recharts"

interface MonthlyAnalytics {
  month: string
  total_interest_received: number
  total_principal_received: number
  payment_count: number
}

interface MonthlyIncomeChartProps {
  data: MonthlyAnalytics[]
}

export function MonthlyIncomeChart({ data }: MonthlyIncomeChartProps) {
  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: "LKR", // Changed from USD to LKR
    }).format(value)
  }

  const formatMonth = (dateString: string) => {
    return new Date(dateString).toLocaleDateString("en-US", {
      month: "short",
      year: "2-digit",
    })
  }

  const chartData = data
    .map((item) => ({
      month: formatMonth(item.month),
      interest: item.total_interest_received,
      principal: item.total_principal_received,
    }))
    .reverse() // Show oldest to newest

  if (data.length === 0) {
    return (
      <div className="flex items-center justify-center h-[300px] text-muted-foreground">
        No data available for the chart
      </div>
    )
  }

  return (
    <ResponsiveContainer width="100%" height={300}>
      <BarChart data={chartData}>
        <XAxis dataKey="month" />
        <YAxis tickFormatter={formatCurrency} />
        <Tooltip
          formatter={(value: number, name: string) => [
            formatCurrency(value),
            name === "interest" ? "Interest Income" : "Principal Recovered",
          ]}
        />
        <Legend />
        <Bar dataKey="interest" fill="#3b82f6" name="Interest Income" />
        <Bar dataKey="principal" fill="#10b981" name="Principal Recovered" />
      </BarChart>
    </ResponsiveContainer>
  )
}
