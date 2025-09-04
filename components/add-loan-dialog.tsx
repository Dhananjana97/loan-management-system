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

interface Customer {
  id: string
  name: string
}

interface AddLoanDialogProps {
  customers: Customer[]
  children: React.ReactNode
}

export function AddLoanDialog({ customers, children }: AddLoanDialogProps) {
  const [open, setOpen] = useState(false)
  const [isLoading, setIsLoading] = useState(false)
  const [formData, setFormData] = useState({
    customer_id: "",
    principal_amount: "",
    interest_rate: "",
    loan_date: new Date().toISOString().split("T")[0],
  })

  const router = useRouter()
  const { toast } = useToast()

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

      const { error } = await supabase.from("loans").insert({
        customer_id: formData.customer_id,
        principal_amount: Number.parseFloat(formData.principal_amount),
        interest_rate: Number.parseFloat(formData.interest_rate),
        loan_date: formData.loan_date,
        user_id: user.id,
      })

      if (error) throw error

      toast({
        title: "Success",
        description: "Loan created successfully",
      })

      setFormData({
        customer_id: "",
        principal_amount: "",
        interest_rate: "",
        loan_date: new Date().toISOString().split("T")[0],
      })
      setOpen(false)
      router.refresh()
    } catch (error) {
      console.error("Error creating loan:", error)
      toast({
        title: "Error",
        description: "Failed to create loan. Please try again.",
        variant: "destructive",
      })
    } finally {
      setIsLoading(false)
    }
  }

  const calculateMonthlyInterest = () => {
    const principal = Number.parseFloat(formData.principal_amount) || 0
    const rate = Number.parseFloat(formData.interest_rate) || 0
    return (principal * rate) / 100
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>{children}</DialogTrigger>
      <DialogContent className="sm:max-w-[425px]">
        <DialogHeader>
          <DialogTitle>Create New Loan</DialogTitle>
          <DialogDescription>Enter the loan details to create a new loan for a customer.</DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSubmit}>
          <div className="grid gap-4 py-4">
            <div className="grid gap-2">
              <Label htmlFor="customer">Customer *</Label>
              <Select
                value={formData.customer_id}
                onValueChange={(value) => setFormData({ ...formData, customer_id: value })}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select a customer" />
                </SelectTrigger>
                <SelectContent>
                  {customers.map((customer) => (
                    <SelectItem key={customer.id} value={customer.id}>
                      {customer.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="grid gap-2">
              <Label htmlFor="principal_amount">Loan Amount *</Label>
              <Input
                id="principal_amount"
                type="number"
                step="0.01"
                min="0"
                value={formData.principal_amount}
                onChange={(e) => setFormData({ ...formData, principal_amount: e.target.value })}
                required
              />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="interest_rate">Monthly Interest Rate (%) *</Label>
              <Input
                id="interest_rate"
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
              <Label htmlFor="loan_date">Loan Date *</Label>
              <Input
                id="loan_date"
                type="date"
                value={formData.loan_date}
                onChange={(e) => setFormData({ ...formData, loan_date: e.target.value })}
                required
              />
            </div>
            {formData.principal_amount && formData.interest_rate && (
              <div className="rounded-md bg-muted p-3">
                <p className="text-sm font-medium">Monthly Interest Due:</p>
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
            <Button type="submit" disabled={isLoading || !formData.customer_id}>
              {isLoading ? "Creating..." : "Create Loan"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
