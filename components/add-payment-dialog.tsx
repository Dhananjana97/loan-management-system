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

interface Loan {
  loan_id: string
  customer_id: string
  customer_name: string
  principal_amount: number
  remaining_principal: number
  interest_rate: number
  monthly_interest_due: number
}

interface AddPaymentDialogProps {
  loans: Loan[]
  children: React.ReactNode
}

export function AddPaymentDialog({ loans, children }: AddPaymentDialogProps) {
  const [open, setOpen] = useState(false)
  const [isLoading, setIsLoading] = useState(false)
  const [selectedLoan, setSelectedLoan] = useState<Loan | null>(null)
  const [formData, setFormData] = useState({
    loan_id: "",
    payment_type: "",
    interest_amount: "",
    principal_amount: "",
    payment_date: new Date().toISOString().split("T")[0],
    notes: "",
  })

  const router = useRouter()
  const { toast } = useToast()

  useEffect(() => {
    if (formData.loan_id) {
      const loan = loans.find((l) => l.loan_id === formData.loan_id)
      setSelectedLoan(loan || null)
    } else {
      setSelectedLoan(null)
    }
  }, [formData.loan_id, loans])

  const calculateTotalAmount = () => {
    const interest = Number.parseFloat(formData.interest_amount) || 0
    const principal = Number.parseFloat(formData.principal_amount) || 0
    return interest + principal
  }

  const handlePaymentTypeChange = (type: string) => {
    setFormData({ ...formData, payment_type: type })

    // Auto-fill expected interest for interest payments
    if (type === "interest" && selectedLoan) {
      setFormData((prev) => ({
        ...prev,
        payment_type: type,
        interest_amount: selectedLoan.monthly_interest_due.toString(),
        principal_amount: "0",
      }))
    } else if (type === "principal") {
      setFormData((prev) => ({
        ...prev,
        payment_type: type,
        interest_amount: "0",
      }))
    } else if (type === "both" && selectedLoan) {
      setFormData((prev) => ({
        ...prev,
        payment_type: type,
        interest_amount: selectedLoan.monthly_interest_due.toString(),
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

      const { error } = await supabase.from("payments").insert({
        loan_id: formData.loan_id,
        payment_type: formData.payment_type,
        amount: totalAmount,
        interest_amount: interestAmount,
        principal_amount: principalAmount,
        payment_date: formData.payment_date,
        expected_interest: selectedLoan?.monthly_interest_due || null,
        notes: formData.notes || null,
        user_id: user.id,
      })

      if (error) throw error

      toast({
        title: "Success",
        description: "Payment recorded successfully",
      })

      setFormData({
        loan_id: "",
        payment_type: "",
        interest_amount: "",
        principal_amount: "",
        payment_date: new Date().toISOString().split("T")[0],
        notes: "",
      })
      setSelectedLoan(null)
      setOpen(false)
      router.refresh()
    } catch (error) {
      console.error("Error recording payment:", error)
      toast({
        title: "Error",
        description: "Failed to record payment. Please try again.",
        variant: "destructive",
      })
    } finally {
      setIsLoading(false)
    }
  }

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: "LKR", // Changed from USD to LKR
    }).format(amount)
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>{children}</DialogTrigger>
      <DialogContent className="sm:max-w-[600px] max-h-[90vh] flex flex-col">
        <DialogHeader className="flex-shrink-0">
          <DialogTitle>Record Payment</DialogTitle>
          <DialogDescription>Record a new payment for an active loan.</DialogDescription>
        </DialogHeader>
        <div className="flex-1 overflow-y-auto">
          <form onSubmit={handleSubmit}>
            <div className="grid gap-4 py-4">
              <div className="grid gap-2">
                <Label htmlFor="loan">Loan *</Label>
                <Select
                  value={formData.loan_id}
                  onValueChange={(value) => setFormData({ ...formData, loan_id: value })}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Select a loan" />
                  </SelectTrigger>
                  <SelectContent>
                    {loans.map((loan) => (
                      <SelectItem key={loan.loan_id} value={loan.loan_id}>
                        {loan.customer_name} - {formatCurrency(loan.remaining_principal)} remaining
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              {selectedLoan && (
                <Card>
                  <CardHeader className="pb-3">
                    <CardTitle className="text-sm">Loan Information</CardTitle>
                  </CardHeader>
                  <CardContent className="pt-0">
                    <div className="grid grid-cols-2 gap-4 text-sm">
                      <div>
                        <span className="text-muted-foreground">Customer:</span>
                        <div className="font-medium">{selectedLoan.customer_name}</div>
                      </div>
                      <div>
                        <span className="text-muted-foreground">Remaining:</span>
                        <div className="font-medium">{formatCurrency(selectedLoan.remaining_principal)}</div>
                      </div>
                      <div>
                        <span className="text-muted-foreground">Interest Rate:</span>
                        <div className="font-medium">{selectedLoan.interest_rate}%</div>
                      </div>
                      <div>
                        <span className="text-muted-foreground">Monthly Interest Due:</span>
                        <div className="font-medium text-green-600">
                          {formatCurrency(selectedLoan.monthly_interest_due)}
                        </div>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              )}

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
                </div>
              )}
            </div>
            <DialogFooter className="sticky bottom-0 bg-background pt-4 border-t">
              <Button type="button" variant="outline" onClick={() => setOpen(false)}>
                Cancel
              </Button>
              <Button type="submit" disabled={isLoading || !formData.loan_id || !formData.payment_type}>
                {isLoading ? "Recording..." : "Record Payment"}
              </Button>
            </DialogFooter>
          </form>
        </div>
      </DialogContent>
    </Dialog>
  )
}
