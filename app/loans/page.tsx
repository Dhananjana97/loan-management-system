import { redirect } from "next/navigation"
import { createClient } from "@/lib/supabase/server"
import { LoanList } from "@/components/loan-list"
import { AddLoanDialog } from "@/components/add-loan-dialog"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { ArrowLeft, Plus } from "lucide-react"
import Link from "next/link"
import { ExportLoans } from "@/components/export-loans"

export default async function LoansPage() {
  const supabase = await createClient()
  const { data, error } = await supabase.auth.getUser()

  if (error || !data?.user) {
    redirect("/auth/login")
  }

  // Fetch loans with customer information using a join instead of relying on view
  const { data: loans, error: loansError } = await supabase
    .from("loans")
    .select(`
      id,
      customer_id,
      principal_amount,
      remaining_principal,
      interest_rate,
      loan_date,
      status,
      customers (
        name,
        phone,
        email
      )
    `)
    .order("loan_date", { ascending: false })

  const currentDate = new Date()
  const currentYear = currentDate.getFullYear()
  const currentMonth = currentDate.getMonth() + 1
  const startOfMonth = `${currentYear}-${currentMonth.toString().padStart(2, "0")}-01`
  const endOfMonth = new Date(currentYear, currentMonth, 0).toISOString().split("T")[0]

  const { data: currentMonthPayments, error: paymentsError } = await supabase
    .from("payments")
    .select("loan_id")
    .gte("payment_date", startOfMonth)
    .lte("payment_date", endOfMonth)
    .eq("payment_type", "interest")

  // Fetch customers for the add loan dialog
  const { data: customers, error: customersError } = await supabase
    .from("customers")
    .select("id, name")
    .order("name", { ascending: true })

  if (loansError) {
    console.error("Error fetching loans:", loansError)
  }

  if (customersError) {
    console.error("Error fetching customers:", customersError)
  }

  if (paymentsError) {
    console.error("Error fetching payments:", paymentsError)
  }

  const paidLoanIds = new Set(currentMonthPayments?.map((p) => p.loan_id) || [])

  const transformedLoans =
    loans?.map((loan) => ({
      loan_id: loan.id,
      customer_id: loan.customer_id,
      customer_name: loan.customers?.name || "Unknown",
      phone: loan.customers?.phone || null,
      email: loan.customers?.email || null,
      principal_amount: loan.principal_amount,
      remaining_principal: loan.remaining_principal,
      interest_rate: loan.interest_rate,
      loan_date: loan.loan_date,
      status: loan.status,
      monthly_interest_due: (loan.remaining_principal * loan.interest_rate) / 100,
      has_current_month_payment: paidLoanIds.has(loan.id), // Add flag for current month payment status
    })) || []

  return (
    <div className="min-h-screen bg-background">
      <header className="border-b bg-card">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <Link href="/">
                <Button variant="ghost" size="sm">
                  <ArrowLeft className="h-4 w-4 mr-2" />
                  Back to Dashboard
                </Button>
              </Link>
              <h1 className="text-2xl font-bold text-foreground">Loan Management</h1>
            </div>
            <div className="flex items-center gap-2">
              <ExportLoans loans={transformedLoans} />
              <AddLoanDialog customers={customers || []}>
                <Button>
                  <Plus className="h-4 w-4 mr-2" />
                  Create Loan
                </Button>
              </AddLoanDialog>
            </div>
          </div>
        </div>
      </header>

      <main className="container mx-auto px-4 py-8">
        <Card>
          <CardHeader>
            <CardTitle>All Loans</CardTitle>
            <CardDescription>Track and manage all your loans and their status</CardDescription>
          </CardHeader>
          <CardContent>
            <LoanList loans={transformedLoans} />
          </CardContent>
        </Card>
      </main>
    </div>
  )
}
