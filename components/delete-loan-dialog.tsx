"use client"

import type React from "react"

import { useState } from "react"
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
import { createBrowserClient } from "@supabase/ssr"
import { useRouter } from "next/navigation"
import { AlertTriangle } from "lucide-react"

interface Loan {
  loan_id: string
  customer_name: string
  principal_amount: number
  remaining_principal: number
  status: string
}

interface DeleteLoanDialogProps {
  loan: Loan
  children: React.ReactNode
}

export function DeleteLoanDialog({ loan, children }: DeleteLoanDialogProps) {
  const [open, setOpen] = useState(false)
  const [isDeleting, setIsDeleting] = useState(false)
  const router = useRouter()

  const supabase = createBrowserClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
  )

  const handleDelete = async () => {
    try {
      setIsDeleting(true)
      console.log("[v0] Starting loan deletion for loan:", loan.loan_id)

      // First delete all payments associated with this loan
      const { error: paymentsError } = await supabase.from("payments").delete().eq("loan_id", loan.loan_id)

      if (paymentsError) {
        console.error("[v0] Error deleting payments:", paymentsError)
        throw paymentsError
      }

      // Then delete the loan
      const { error: loanError } = await supabase.from("loans").delete().eq("id", loan.loan_id)

      if (loanError) {
        console.error("[v0] Error deleting loan:", loanError)
        throw loanError
      }

      console.log("[v0] Loan deleted successfully")
      setOpen(false)
      router.refresh()
    } catch (error) {
      console.error("[v0] Error deleting loan:", error)
      alert("Failed to delete loan. Please try again.")
    } finally {
      setIsDeleting(false)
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
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <AlertTriangle className="h-5 w-5 text-red-500" />
            Delete Loan
          </DialogTitle>
          <DialogDescription>
            This action cannot be undone. This will permanently delete the loan and all associated payment records.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4">
          <div className="rounded-lg border p-4 bg-muted/50">
            <h4 className="font-medium mb-2">Loan Details</h4>
            <div className="space-y-1 text-sm">
              <div>
                <strong>Customer:</strong> {loan.customer_name}
              </div>
              <div>
                <strong>Principal Amount:</strong> {formatCurrency(loan.principal_amount)}
              </div>
              <div>
                <strong>Remaining Balance:</strong> {formatCurrency(loan.remaining_principal)}
              </div>
              <div>
                <strong>Status:</strong> {loan.status.toUpperCase()}
              </div>
            </div>
          </div>

          {loan.remaining_principal > 0 && (
            <div className="rounded-lg border p-4 bg-red-50 dark:bg-red-950/20">
              <p className="text-sm text-red-600 dark:text-red-400">
                <strong>Warning:</strong> This loan still has an outstanding balance of{" "}
                {formatCurrency(loan.remaining_principal)}. Deleting it will remove all payment history.
              </p>
            </div>
          )}
        </div>

        <DialogFooter>
          <Button variant="outline" onClick={() => setOpen(false)} disabled={isDeleting}>
            Cancel
          </Button>
          <Button variant="destructive" onClick={handleDelete} disabled={isDeleting}>
            {isDeleting ? "Deleting..." : "Delete Loan"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
