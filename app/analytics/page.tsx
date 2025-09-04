import { redirect } from "next/navigation"
import { createClient } from "@/lib/supabase/server"
import { AnalyticsOverview } from "@/components/analytics-overview"
import { MonthlyIncomeChart } from "@/components/monthly-income-chart"
import { LoanPerformanceChart } from "@/components/loan-performance-chart"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { ArrowLeft } from "lucide-react"
import Link from "next/link"

export default async function AnalyticsPage() {
  const supabase = await createClient()
  const { data, error } = await supabase.auth.getUser()

  if (error || !data?.user) {
    redirect("/auth/login")
  }

  // Fetch analytics data
  const [{ data: loanSummary }, { data: monthlyAnalytics }, { data: currentMonthPayments }, { data: loansByStatus }] =
    await Promise.all([
      supabase.from("loan_summary").select("*").eq("user_id", data.user.id).single(),
      supabase.from("monthly_analytics").select("*").eq("user_id", data.user.id).order("month", { ascending: false }),
      supabase
        .from("payments")
        .select("interest_amount, principal_amount, payment_date")
        .gte("payment_date", new Date(new Date().getFullYear(), new Date().getMonth(), 1).toISOString().split("T")[0])
        .lt(
          "payment_date",
          new Date(new Date().getFullYear(), new Date().getMonth() + 1, 1).toISOString().split("T")[0],
        ),
      supabase
        .from("loans")
        .select("status")
        .eq("user_id", data.user.id)
        .then(({ data }) => {
          if (!data) return { data: [] }
          const statusCounts = data.reduce(
            (acc, loan) => {
              acc[loan.status] = (acc[loan.status] || 0) + 1
              return acc
            },
            {} as Record<string, number>,
          )
          return { data: Object.entries(statusCounts).map(([status, count]) => ({ status, count })) }
        }),
    ])

  // Calculate current month income
  const currentMonthIncome = currentMonthPayments?.reduce((sum, payment) => sum + payment.interest_amount, 0) || 0

  return (
    <div className="min-h-screen bg-background">
      <header className="border-b bg-card">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center gap-4">
            <Link href="/">
              <Button variant="ghost" size="sm">
                <ArrowLeft className="h-4 w-4 mr-2" />
                Back to Dashboard
              </Button>
            </Link>
            <h1 className="text-2xl font-bold text-foreground">Analytics Dashboard</h1>
          </div>
        </div>
      </header>

      <main className="container mx-auto px-4 py-8">
        <div className="space-y-8">
          {/* Overview Cards */}
          <AnalyticsOverview
            loanSummary={loanSummary}
            currentMonthIncome={currentMonthIncome}
            monthlyAnalytics={monthlyAnalytics || []}
          />

          {/* Charts */}
          <div className="grid gap-6 md:grid-cols-2">
            <Card>
              <CardHeader>
                <CardTitle>Monthly Income Trend</CardTitle>
                <CardDescription>Interest income over the past 6 months</CardDescription>
              </CardHeader>
              <CardContent>
                <MonthlyIncomeChart data={monthlyAnalytics?.slice(0, 6) || []} />
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Loan Status Distribution</CardTitle>
                <CardDescription>Current status of all loans</CardDescription>
              </CardHeader>
              <CardContent>
                <LoanPerformanceChart data={loansByStatus || []} />
              </CardContent>
            </Card>
          </div>
        </div>
      </main>
    </div>
  )
}
