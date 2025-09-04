"use client"

import type React from "react"

import { useState } from "react"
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
import { useToast } from "@/hooks/use-toast"

interface Loan {
  loan_id: string
  customer_name: string
  principal_amount: number
  remaining_principal: number
  interest_rate: number
  loan_date: string
  status: string
}

interface EditLoanDialogProps {
  loan: Loan
  children: React.ReactNode
}

export function EditLoanDialog({ loan, children }: EditLoanDialogProps) {
  const [open, setOpen] = useState(false)
  const [isLoading, setIsLoading] = useState(false)
  const [formData, setFormData] = useState({
    interest_rate: loan.interest_rate.toString(),
    status: loan.status,
  })

  const router = useRouter()
  const { toast } = useToast()

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsLoading(true)

    try {
      const supabase = createClient()

      const {
        data: { user },
        error: authError,
      } = await supabase.auth.getUser()

      if (authError || !user) {
        throw new Error("Authentication required")
      }

      console.log("[v0] Updating loan:", { loan_id: loan.loan_id, formData })

      const { error } = await supabase
        .from("loans")
        .update({
          interest_rate: Number.parseFloat(formData.interest_rate),
          status: formData.status,
        })
        .eq("id", loan.loan_id)

      if (error) {
        console.log("[v0] Supabase error:", error)
        throw error
      }

      console.log("[v0] Loan updated successfully")

      toast({
        title: "Success",
        description: "Loan updated successfully",
      })

      setOpen(false)
      router.refresh()
    } catch (error) {
      console.error("Error updating loan:", error)
      toast({
        title: "Error",
        description: error instanceof Error ? error.message : "Failed to update loan. Please try again.",
        variant: "destructive",
      })
    } finally {
      setIsLoading(false)
    }
  }

  const calculateMonthlyInterest = () => {
    const rate = Number.parseFloat(formData.interest_rate) || 0
    return (loan.remaining_principal * rate) / 100
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>{children}</DialogTrigger>
      <DialogContent className="sm:max-w-[425px]">
        <DialogHeader>
          <DialogTitle>Edit Loan</DialogTitle>
          <DialogDescription>Update the loan details for {loan.customer_name}.</DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSubmit}>
          <div className="grid gap-4 py-4">
            <div className="grid gap-2">
              <Label>Customer</Label>
              <Input value={loan.customer_name} disabled />
            </div>
            <div className="grid gap-2">
              <Label>Principal Amount</Label>
              <Input
                value={new Intl.NumberFormat("en-US", {
                  style: "currency",
                  currency: "LKR",
                }).format(loan.principal_amount)}
                disabled
              />
            </div>
            <div className="grid gap-2">
              <Label>Remaining Principal</Label>
              <Input
                value={new Intl.NumberFormat("en-US", {
                  style: "currency",
                  currency: "LKR",
                }).format(loan.remaining_principal)}
                disabled
              />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="edit-interest_rate">Monthly Interest Rate (%) *</Label>
              <Input
                id="edit-interest_rate"
                type="number"
                step="0.01"
                min="0"
                max="100"
                value={formData.interest_rate}
                onChange={(e) => setFormData({ ...formData, interest_rate: e.target.value })}
                required
              />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="edit-status">Status *</Label>
              <Select value={formData.status} onValueChange={(value) => setFormData({ ...formData, status: value })}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="active">Active</SelectItem>
                  <SelectItem value="completed">Completed</SelectItem>
                  <SelectItem value="defaulted">Defaulted</SelectItem>
                </SelectContent>
              </Select>
            </div>
            {formData.interest_rate && (
              <div className="rounded-md bg-muted p-3">
                <p className="text-sm font-medium">New Monthly Interest Due:</p>
                <p className="text-lg font-bold">
                  {new Intl.NumberFormat("en-US", {
                    style: "currency",
                    currency: "LKR",
                  }).format(calculateMonthlyInterest())}
                </p>
              </div>
            )}
          </div>
          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => setOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" disabled={isLoading}>
              {isLoading ? "Updating..." : "Update Loan"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
