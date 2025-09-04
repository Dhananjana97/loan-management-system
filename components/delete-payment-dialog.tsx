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

interface Payment {
  payment_id: string
  customer_name: string
  payment_date: string
  payment_type: string
  amount: number
  interest_amount: number
  principal_amount: number
}

interface DeletePaymentDialogProps {
  payment: Payment
  children: React.ReactNode
}

export function DeletePaymentDialog({ payment, children }: DeletePaymentDialogProps) {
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
      console.log("[v0] Starting payment deletion for payment:", payment.payment_id)

      const { error } = await supabase.from("payments").delete().eq("id", payment.payment_id)

      if (error) {
        console.error("[v0] Error deleting payment:", error)
        throw error
      }

      console.log("[v0] Payment deleted successfully")
      setOpen(false)
      router.refresh()
    } catch (error) {
      console.error("[v0] Error deleting payment:", error)
      alert("Failed to delete payment. Please try again.")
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

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString()
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>{children}</DialogTrigger>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <AlertTriangle className="h-5 w-5 text-red-500" />
            Delete Payment
          </DialogTitle>
          <DialogDescription>
            This action cannot be undone. This will permanently delete the payment record.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4">
          <div className="rounded-lg border p-4 bg-muted/50">
            <h4 className="font-medium mb-2">Payment Details</h4>
            <div className="space-y-1 text-sm">
              <div>
                <strong>Customer:</strong> {payment.customer_name}
              </div>
              <div>
                <strong>Date:</strong> {formatDate(payment.payment_date)}
              </div>
              <div>
                <strong>Type:</strong> {payment.payment_type}
              </div>
              <div>
                <strong>Total Amount:</strong> {formatCurrency(payment.amount)}
              </div>
              {payment.interest_amount > 0 && (
                <div>
                  <strong>Interest:</strong> {formatCurrency(payment.interest_amount)}
                </div>
              )}
              {payment.principal_amount > 0 && (
                <div>
                  <strong>Principal:</strong> {formatCurrency(payment.principal_amount)}
                </div>
              )}
            </div>
          </div>

          {payment.principal_amount > 0 && (
            <div className="rounded-lg border p-4 bg-red-50 dark:bg-red-950/20">
              <p className="text-sm text-red-600 dark:text-red-400">
                <strong>Warning:</strong> This payment includes a principal amount of{" "}
                {formatCurrency(payment.principal_amount)}. Deleting it may affect the loan balance calculations.
              </p>
            </div>
          )}
        </div>

        <DialogFooter>
          <Button variant="outline" onClick={() => setOpen(false)} disabled={isDeleting}>
            Cancel
          </Button>
          <Button variant="destructive" onClick={handleDelete} disabled={isDeleting}>
            {isDeleting ? "Deleting..." : "Delete Payment"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
