"use client"

import type React from "react"

import { useState, useEffect } from "react"
import { useRouter } from "next/navigation"
import { createClient } from "@/lib/supabase/client"
import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Textarea } from "@/components/ui/textarea"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { useToast } from "@/hooks/use-toast"

interface Payment {
  id: string
  payment_type: string
  amount: number
  interest_amount: number
  principal_amount: number
  payment_date: string
  expected_interest: number | null
  notes: string | null
  loans: {
    id: string
    principal_amount: number
    remaining_principal: number
    interest_rate: number
    customers: {
      id: string
      name: string
    }
  }
}

interface EditPaymentDialogProps {
  payment: Payment
  children: React.ReactNode
}

export function EditPaymentDialog({ payment, children }: EditPaymentDialogProps) {
  const [open, setOpen] = useState(false)
  const [isLoading, setIsLoading] = useState(false)
  const [formData, setFormData] = useState({
    payment_type: payment.payment_type,
    interest_amount: payment.interest_amount.toString(),
    principal_amount: payment.principal_amount.toString(),
    payment_date: payment.payment_date,
    notes: payment.notes || "",
  })

  const router = useRouter()
  const { toast } = useToast()

  // Reset form data when payment changes
  useEffect(() => {
    setFormData({
      payment_type: payment.payment_type,
      interest_amount: payment.interest_amount.toString(),
      principal_amount: payment.principal_amount.toString(),
      payment_date: payment.payment_date,
      notes: payment.notes || "",
    })
  }, [payment])

  const calculateTotalAmount = () => {
    const interest = Number.parseFloat(formData.interest_amount) || 0
    const principal = Number.parseFloat(formData.principal_amount) || 0
    return interest + principal
  }

  const handlePaymentTypeChange = (type: string) => {
    setFormData({ ...formData, payment_type: type })

    // Auto-adjust amounts based on payment type
    if (type === "interest") {
      setFormData((prev) => ({
        ...prev,
        payment_type: type,
        principal_amount: "0",
      }))
    } else if (type === "principal") {
      setFormData((prev) => ({
        ...prev,
        payment_type: type,
        interest_amount: "0",
      }))
    }
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsLoading(true)

    try {
      const supabase = createClient()

      // Get current user
      const {
        data: { user },
        error: userError,
      } = await supabase.auth.getUser()
      if (userError || !user) {
        throw new Error("User not authenticated")
      }

      const interestAmount = Number.parseFloat(formData.interest_amount) || 0
      const principalAmount = Number.parseFloat(formData.principal_amount) || 0
      const totalAmount = interestAmount + principalAmount

      // Calculate the difference in principal amount for loan balance update
      const principalDifference = principalAmount - payment.principal_amount

      // Update payment record
      const { error: paymentError } = await supabase
        .from("payments")
        .update({
          payment_type: formData.payment_type,
          amount: totalAmount,
          interest_amount: interestAmount,
          principal_amount: principalAmount,
          payment_date: formData.payment_date,
          notes: formData.notes || null,
        })
        .eq("id", payment.id)
        .eq("user_id", user.id)

      if (paymentError) throw paymentError

      // If principal amount changed, update the loan's remaining principal
      if (principalDifference !== 0) {
        const { error: loanError } = await supabase
          .from("loans")
          .update({
            remaining_principal: payment.loans.remaining_principal - principalDifference,
          })
          .eq("id", payment.loans.id)
          .eq("user_id", user.id)

        if (loanError) throw loanError
      }

      toast({
        title: "Success",
        description: "Payment updated successfully",
      })

      setOpen(false)
      router.refresh()
    } catch (error) {
      console.error("Error updating payment:", error)
      toast({
        title: "Error",
        description: "Failed to update payment. Please try again.",
        variant: "destructive",
      })
    } finally {
      setIsLoading(false)
    }
  }

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: "LKR",
    }).format(amount)
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>{children}</DialogTrigger>
      <DialogContent className="sm:max-w-[600px]">
        <DialogHeader>
          <DialogTitle>Edit Payment</DialogTitle>
          <DialogDescription>Update payment details for this transaction.</DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSubmit}>
          <div className="grid gap-4 py-4">
            <Card>
              <CardHeader className="pb-3">
                <CardTitle className="text-sm">Loan Information</CardTitle>
              </CardHeader>
              <CardContent className="pt-0">
                <div className="grid grid-cols-2 gap-4 text-sm">
                  <div>
                    <span className="text-muted-foreground">Customer:</span>
                    <div className="font-medium">{payment.loans.customers.name}</div>
                  </div>
                  <div>
                    <span className="text-muted-foreground">Remaining:</span>
                    <div className="font-medium">{formatCurrency(payment.loans.remaining_principal)}</div>
                  </div>
                  <div>
                    <span className="text-muted-foreground">Interest Rate:</span>
                    <div className="font-medium">{payment.loans.interest_rate}%</div>
                  </div>
                  <div>
                    <span className="text-muted-foreground">Expected Interest:</span>
                    <div className="font-medium text-green-600">
                      {payment.expected_interest ? formatCurrency(payment.expected_interest) : "N/A"}
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>

            <div className="grid gap-2">
              <Label htmlFor="payment_type">Payment Type *</Label>
              <Select value={formData.payment_type} onValueChange={handlePaymentTypeChange}>
                <SelectTrigger>
                  <SelectValue placeholder="Select payment type" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="interest">Interest Only</SelectItem>
                  <SelectItem value="principal">Principal Only</SelectItem>
                  <SelectItem value="both">Interest + Principal</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="grid gap-2">
                <Label htmlFor="interest_amount">Interest Amount</Label>
                <Input
                  id="interest_amount"
                  type="number"
                  step="0.01"
                  min="0"
                  value={formData.interest_amount}
                  onChange={(e) => setFormData({ ...formData, interest_amount: e.target.value })}
                  disabled={formData.payment_type === "principal"}
                />
              </div>
              <div className="grid gap-2">
                <Label htmlFor="principal_amount">Principal Amount</Label>
                <Input
                  id="principal_amount"
                  type="number"
                  step="0.01"
                  min="0"
                  value={formData.principal_amount}
                  onChange={(e) => setFormData({ ...formData, principal_amount: e.target.value })}
                  disabled={formData.payment_type === "interest"}
                />
              </div>
            </div>

            <div className="grid gap-2">
              <Label htmlFor="payment_date">Payment Date *</Label>
              <Input
                id="payment_date"
                type="date"
                value={formData.payment_date}
                onChange={(e) => setFormData({ ...formData, payment_date: e.target.value })}
                required
              />
            </div>

            <div className="grid gap-2">
              <Label htmlFor="notes">Notes</Label>
              <Textarea
                id="notes"
                value={formData.notes}
                onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                rows={2}
                placeholder="Optional notes about this payment..."
              />
            </div>

            {(formData.interest_amount || formData.principal_amount) && (
              <div className="rounded-md bg-muted p-3">
                <p className="text-sm font-medium">Total Payment Amount:</p>
                <p className="text-lg font-bold">{formatCurrency(calculateTotalAmount())}</p>
                {calculateTotalAmount() !== payment.amount && (
                  <p className="text-sm text-muted-foreground">Original: {formatCurrency(payment.amount)}</p>
                )}
              </div>
            )}
          </div>
          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => setOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" disabled={isLoading || !formData.payment_type}>
              {isLoading ? "Updating..." : "Update Payment"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
