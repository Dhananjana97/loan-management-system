import { redirect } from "next/navigation"
import { createClient } from "@/lib/supabase/server"
import { PaymentList } from "@/components/payment-list"
import { AddPaymentDialog } from "@/components/add-payment-dialog"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { ArrowLeft, Plus } from "lucide-react"
import Link from "next/link"
import { ExportPayments } from "@/components/export-payments"

export default async function PaymentsPage() {
  const supabase = await createClient()
  const { data, error } = await supabase.auth.getUser()

  if (error || !data?.user) {
    redirect("/auth/login")
  }

  // Fetch payments with loan and customer information
  const { data: payments, error: paymentsError } = await supabase
    .from("payments")
    .select(`
      *,
      loans!inner(
        id,
        principal_amount,
        remaining_principal,
        interest_rate,
        customers!inner(
          id,
          name
        )
      )
    `)
    .order("payment_date", { ascending: false })

  // Fetch active loans for the add payment dialog
  const { data: activeLoans, error: loansError } = await supabase
    .from("customer_loan_details")
    .select("*")
    .eq("status", "active")
    .order("customer_name", { ascending: true })

  if (paymentsError) {
    console.error("Error fetching payments:", paymentsError)
  }

  if (loansError) {
    console.error("Error fetching loans:", loansError)
  }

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
              <h1 className="text-2xl font-bold text-foreground">Payment Management</h1>
            </div>
            <div className="flex items-center gap-2">
              <ExportPayments payments={payments || []} />
              <AddPaymentDialog loans={activeLoans || []}>
                <Button>
                  <Plus className="h-4 w-4 mr-2" />
                  Record Payment
                </Button>
              </AddPaymentDialog>
            </div>
          </div>
        </div>
      </header>

      <main className="container mx-auto px-4 py-8">
        <Card>
          <CardHeader>
            <CardTitle>All Payments</CardTitle>
            <CardDescription>Track and manage all payment records</CardDescription>
          </CardHeader>
          <CardContent>
            <PaymentList payments={payments || []} />
          </CardContent>
        </Card>
      </main>
    </div>
  )
}
