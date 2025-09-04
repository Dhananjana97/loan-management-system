"use client"

import type React from "react"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { createBrowserClient } from "@supabase/ssr"
import { DollarSign, Calendar, Percent, User, CreditCard } from "lucide-react"

interface Loan {
  loan_id: string
  customer_id: string
  customer_name: string
  phone: string | null
  email: string | null
  principal_amount: number
  remaining_principal: number
  interest_rate: number
  loan_date: string
  status: string
  monthly_interest_due: number
}

interface QuickPaymentDialogProps {
  loan: Loan
  children: React.ReactNode
}

export function QuickPaymentDialog({ loan, children }: QuickPaymentDialogProps) {
  const [open, setOpen] = useState(false)
  const [paymentType, setPaymentType] = useState<"interest" | "principal">("interest")
  const [amount, setAmount] = useState("")
  const [paymentDate, setPaymentDate] = useState(new Date().toISOString().split("T")[0])
  const [isSubmitting, setIsSubmitting] = useState(false)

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

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsSubmitting(true)

    try {
      const {
        data: { user },
      } = await supabase.auth.getUser()
      if (!user) {
        alert("Please log in to record payments")
        return
      }

      const paymentAmount = Number.parseFloat(amount)
      if (isNaN(paymentAmount) || paymentAmount <= 0) {
        alert("Please enter a valid payment amount")
        return
      }

      const { error } = await supabase.from("payments").insert({
        loan_id: loan.loan_id,
        payment_type: paymentType,
        amount: paymentAmount,
        payment_date: paymentDate,
        user_id: user.id,
      })

      if (error) {
        console.error("Error recording payment:", error)
        alert("Failed to record payment. Please try again.")
        return
      }

      alert("Payment recorded successfully!")
      setOpen(false)
      setAmount("")
      setPaymentType("interest")
      setPaymentDate(new Date().toISOString().split("T")[0])

      // Refresh the page to update the loan list
      window.location.reload()
    } catch (error) {
      console.error("Error:", error)
      alert("An error occurred. Please try again.")
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>{children}</DialogTrigger>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <CreditCard className="h-5 w-5" />
            Quick Payment - {loan.customer_name}
          </DialogTitle>
        </DialogHeader>

        <div className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="text-lg flex items-center gap-2">
                <User className="h-4 w-4" />
                Loan Information
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <div className="grid grid-cols-2 gap-4">
                <div className="flex items-center gap-2">
                  <DollarSign className="h-4 w-4 text-muted-foreground" />
                  <div>
                    <p className="text-sm text-muted-foreground">Principal Amount</p>
                    <p className="font-medium">{formatCurrency(loan.principal_amount)}</p>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <DollarSign className="h-4 w-4 text-muted-foreground" />
                  <div>
                    <p className="text-sm text-muted-foreground">Remaining</p>
                    <p className="font-medium">{formatCurrency(loan.remaining_principal)}</p>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <Percent className="h-4 w-4 text-muted-foreground" />
                  <div>
                    <p className="text-sm text-muted-foreground">Interest Rate</p>
                    <p className="font-medium">{loan.interest_rate}% per month</p>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <Calendar className="h-4 w-4 text-muted-foreground" />
                  <div>
                    <p className="text-sm text-muted-foreground">Monthly Interest Due</p>
                    <p className="font-medium">{formatCurrency(loan.monthly_interest_due)}</p>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="payment-type">Payment Type</Label>
                <Select value={paymentType} onValueChange={(value: "interest" | "principal") => setPaymentType(value)}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="interest">Interest Payment</SelectItem>
                    <SelectItem value="principal">Principal Payment</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label htmlFor="payment-date">Payment Date</Label>
                <Input
                  id="payment-date"
                  type="date"
                  value={paymentDate}
                  onChange={(e) => setPaymentDate(e.target.value)}
                  required
                />
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="amount">Payment Amount (LKR)</Label>
              <Input
                id="amount"
                type="number"
                step="0.01"
                min="0"
                placeholder={paymentType === "interest" ? `Expected: ${loan.monthly_interest_due}` : "Enter amount"}
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                required
              />
              {paymentType === "interest" && (
                <p className="text-sm text-muted-foreground">
                  Expected monthly interest: {formatCurrency(loan.monthly_interest_due)}
                </p>
              )}
            </div>

            <div className="flex justify-end gap-2 pt-4">
              <Button type="button" variant="outline" onClick={() => setOpen(false)}>
                Cancel
              </Button>
              <Button type="submit" disabled={isSubmitting}>
                {isSubmitting ? "Recording..." : "Record Payment"}
              </Button>
            </div>
          </form>
        </div>
      </DialogContent>
    </Dialog>
  )
}
