"use client"

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { DollarSign, TrendingUp, Calendar, Users, Target, AlertCircle } from "lucide-react"

interface LoanSummary {
  total_loans: number
  total_amount_lent: number
  total_outstanding: number
  expected_monthly_interest: number
}

interface MonthlyAnalytics {
  month: string
  total_interest_received: number
  total_principal_received: number
  payment_count: number
}

interface AnalyticsOverviewProps {
  loanSummary: LoanSummary | null
  currentMonthIncome: number
  monthlyAnalytics: MonthlyAnalytics[]
}

export function AnalyticsOverview({ loanSummary, currentMonthIncome, monthlyAnalytics }: AnalyticsOverviewProps) {
  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: "LKR", // Changed from USD to LKR
    }).format(amount)
  }

  const getNextMonthExpected = () => {
    return loanSummary?.expected_monthly_interest || 0
  }

  const getLastMonthIncome = () => {
    if (monthlyAnalytics.length > 1) {
      return monthlyAnalytics[1].total_interest_received
    }
    return 0
  }

  const calculateGrowth = () => {
    const lastMonth = getLastMonthIncome()
    if (lastMonth === 0) return 0
    return ((currentMonthIncome - lastMonth) / lastMonth) * 100
  }

  const getCollectionRate = () => {
    const expected = loanSummary?.expected_monthly_interest || 0
    if (expected === 0) return 100
    return (currentMonthIncome / expected) * 100
  }

  return (
    <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
      <Card>
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-sm font-medium">Total Amount Lent</CardTitle>
          <DollarSign className="h-4 w-4 text-muted-foreground" />
        </CardHeader>
        <CardContent>
          <div className="text-2xl font-bold">{formatCurrency(loanSummary?.total_amount_lent || 0)}</div>
          <p className="text-xs text-muted-foreground">
            Outstanding: {formatCurrency(loanSummary?.total_outstanding || 0)}
          </p>
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-sm font-medium">Current Month Income</CardTitle>
          <TrendingUp className="h-4 w-4 text-muted-foreground" />
        </CardHeader>
        <CardContent>
          <div className="text-2xl font-bold">{formatCurrency(currentMonthIncome)}</div>
          <p className="text-xs text-muted-foreground">
            {calculateGrowth() >= 0 ? "+" : ""}
            {calculateGrowth().toFixed(1)}% from last month
          </p>
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-sm font-medium">Expected Next Month</CardTitle>
          <Calendar className="h-4 w-4 text-muted-foreground" />
        </CardHeader>
        <CardContent>
          <div className="text-2xl font-bold">{formatCurrency(getNextMonthExpected())}</div>
          <p className="text-xs text-muted-foreground">Based on active loans</p>
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-sm font-medium">Collection Rate</CardTitle>
          <Target className="h-4 w-4 text-muted-foreground" />
        </CardHeader>
        <CardContent>
          <div className="text-2xl font-bold">{getCollectionRate().toFixed(1)}%</div>
          <p className="text-xs text-muted-foreground">This month's performance</p>
        </CardContent>
      </Card>

      <Card className="md:col-span-2 lg:col-span-2">
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-sm font-medium">Portfolio Summary</CardTitle>
          <Users className="h-4 w-4 text-muted-foreground" />
        </CardHeader>
        <CardContent>
          <div className="space-y-2">
            <div className="flex justify-between">
              <span className="text-sm text-muted-foreground">Active Loans:</span>
              <span className="font-medium">{loanSummary?.total_loans || 0}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-sm text-muted-foreground">Total Payments This Month:</span>
              <span className="font-medium">{monthlyAnalytics[0]?.payment_count || 0}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-sm text-muted-foreground">Average Loan Size:</span>
              <span className="font-medium">
                {loanSummary?.total_loans
                  ? formatCurrency((loanSummary.total_amount_lent || 0) / loanSummary.total_loans)
                  : "LKR 0"}{" "}
                {/* Changed from $0 to LKR 0 */}
              </span>
            </div>
          </div>
        </CardContent>
      </Card>

      <Card className="md:col-span-2 lg:col-span-2">
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-sm font-medium">Performance Insights</CardTitle>
          <AlertCircle className="h-4 w-4 text-muted-foreground" />
        </CardHeader>
        <CardContent>
          <div className="space-y-2">
            <div className="flex justify-between">
              <span className="text-sm text-muted-foreground">Principal Recovered This Month:</span>
              <span className="font-medium">{formatCurrency(monthlyAnalytics[0]?.total_principal_received || 0)}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-sm text-muted-foreground">Portfolio Yield:</span>
              <span className="font-medium">
                {loanSummary?.total_outstanding
                  ? ((getNextMonthExpected() / loanSummary.total_outstanding) * 100).toFixed(2)
                  : "0.00"}
                %
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-sm text-muted-foreground">Recovery Rate:</span>
              <span className="font-medium">
                {loanSummary?.total_amount_lent
                  ? (
                      ((loanSummary.total_amount_lent - loanSummary.total_outstanding) /
                        loanSummary.total_amount_lent) *
                      100
                    ).toFixed(1)
                  : "0.0"}
                %
              </span>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
