"use client"

import type React from "react"
import { useState, useEffect } from "react"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Badge } from "@/components/ui/badge"
import { createBrowserClient } from "@supabase/ssr"
import { History, Calendar, Banknote } from "lucide-react"

interface Loan {
  loan_id: string
  customer_name: string
  principal_amount: number
  remaining_principal: number
  interest_rate: number
}

interface Payment {
  id: string
  payment_type: string
  amount: number
  payment_date: string
  created_at: string
}

interface RepaymentHistoryDialogProps {
  loan: Loan
  children: React.ReactNode
}

export function RepaymentHistoryDialog({ loan, children }: RepaymentHistoryDialogProps) {
  const [open, setOpen] = useState(false)
  const [payments, setPayments] = useState<Payment[]>([])
  const [loading, setLoading] = useState(false)

  const supabase = createBrowserClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
  )

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: "LKR",
    }).format(amount)
  }

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString()
  }

  const fetchPayments = async () => {
    setLoading(true)
    try {
      const { data, error } = await supabase
        .from("payments")
        .select("*")
        .eq("loan_id", loan.loan_id)
        .order("payment_date", { ascending: false })

      if (error) {
        console.error("Error fetching payments:", error)
        return
      }

      setPayments(data || [])
    } catch (error) {
      console.error("Error:", error)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    if (open) {
      fetchPayments()
    }
  }, [open])

  const totalInterestPaid = payments.filter((p) => p.payment_type === "interest").reduce((sum, p) => sum + p.amount, 0)

  const totalPrincipalPaid = payments
    .filter((p) => p.payment_type === "principal")
    .reduce((sum, p) => sum + p.amount, 0)

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>{children}</DialogTrigger>
      <DialogContent className="max-w-3xl max-h-[85vh] overflow-hidden flex flex-col">
        <DialogHeader className="flex-shrink-0">
          <DialogTitle className="flex items-center gap-2 text-lg">
            <History className="h-5 w-5 text-blue-600" />
            Payment History
          </DialogTitle>
          <p className="text-sm text-muted-foreground mt-1">
            {loan.customer_name} • Loan ID: {loan.loan_id.slice(0, 8)}...
          </p>
        </DialogHeader>

        <div className="flex-shrink-0 grid grid-cols-3 gap-3 py-4 border-b">
          <div className="text-center">
            <div className="text-xs text-muted-foreground uppercase tracking-wide mb-1">Interest Paid</div>
            <div className="text-lg font-semibold text-blue-600">{formatCurrency(totalInterestPaid)}</div>
          </div>
          <div className="text-center">
            <div className="text-xs text-muted-foreground uppercase tracking-wide mb-1">Principal Paid</div>
            <div className="text-lg font-semibold text-green-600">{formatCurrency(totalPrincipalPaid)}</div>
          </div>
          <div className="text-center">
            <div className="text-xs text-muted-foreground uppercase tracking-wide mb-1">Remaining</div>
            <div className="text-lg font-semibold text-orange-600">{formatCurrency(loan.remaining_principal)}</div>
          </div>
        </div>

        <div className="flex-1 overflow-y-auto">
          <div className="py-4">
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-medium">Payment Records</h3>
              <span className="text-sm text-muted-foreground">{payments.length} payments</span>
            </div>

            {loading ? (
              <div className="text-center py-12">
                <div className="animate-pulse text-muted-foreground">Loading payments...</div>
              </div>
            ) : payments.length === 0 ? (
              <div className="text-center py-12">
                <Banknote className="h-12 w-12 text-muted-foreground/50 mx-auto mb-3" />
                <p className="text-muted-foreground">No payments recorded yet</p>
              </div>
            ) : (
              <div className="border rounded-lg overflow-hidden">
                <Table>
                  <TableHeader>
                    <TableRow className="bg-muted/50">
                      <TableHead className="font-medium">Date</TableHead>
                      <TableHead className="font-medium">Type</TableHead>
                      <TableHead className="font-medium text-right">Amount</TableHead>
                      <TableHead className="font-medium">Recorded</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {payments.map((payment) => (
                      <TableRow key={payment.id} className="hover:bg-muted/30">
                        <TableCell>
                          <div className="flex items-center gap-2">
                            <Calendar className="h-3 w-3 text-muted-foreground" />
                            <span className="font-medium">{formatDate(payment.payment_date)}</span>
                          </div>
                        </TableCell>
                        <TableCell>
                          <Badge
                            variant={payment.payment_type === "interest" ? "secondary" : "default"}
                            className={
                              payment.payment_type === "interest"
                                ? "bg-blue-100 text-blue-700 hover:bg-blue-200"
                                : "bg-green-100 text-green-700 hover:bg-green-200"
                            }
                          >
                            {payment.payment_type === "interest" ? "Interest" : "Principal"}
                          </Badge>
                        </TableCell>
                        <TableCell className="text-right">
                          <span className="font-semibold">{formatCurrency(payment.amount)}</span>
                        </TableCell>
                        <TableCell>
                          <span className="text-sm text-muted-foreground">{formatDate(payment.created_at)}</span>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            )}
          </div>
        </div>
      </DialogContent>
    </Dialog>
  )
}
