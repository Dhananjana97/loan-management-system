"use client"

import type React from "react"

import { useState } from "react"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Separator } from "@/components/ui/separator"
import { EditPaymentDialog } from "@/components/edit-payment-dialog"
import { DollarSign, Calendar, User, FileText, TrendingUp, TrendingDown, Edit } from "lucide-react"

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

interface PaymentDetailsDialogProps {
  payment: Payment
  children: React.ReactNode
}

export function PaymentDetailsDialog({ payment, children }: PaymentDetailsDialogProps) {
  const [open, setOpen] = useState(false)

  const getPaymentTypeColor = (type: string) => {
    switch (type) {
      case "interest":
        return "bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-300"
      case "principal":
        return "bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-300"
      case "both":
        return "bg-purple-100 text-purple-800 dark:bg-purple-900 dark:text-purple-300"
      default:
        return "bg-gray-100 text-gray-800 dark:bg-gray-900 dark:text-gray-300"
    }
  }

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: "LKR", // Changed from USD to LKR
    }).format(amount)
  }

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString("en-US", {
      year: "numeric",
      month: "long",
      day: "numeric",
    })
  }

  const getInterestStatus = () => {
    if (!payment.expected_interest || payment.interest_amount === 0) return null

    if (payment.interest_amount >= payment.expected_interest) {
      return { status: "Full Payment", color: "text-green-600" }
    } else {
      const shortfall = payment.expected_interest - payment.interest_amount
      return {
        status: `Shortfall: ${formatCurrency(shortfall)}`,
        color: "text-red-600",
      }
    }
  }

  const interestStatus = getInterestStatus()

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>{children}</DialogTrigger>
      <DialogContent className="sm:max-w-[500px]">
        <DialogHeader>
          <DialogTitle>Payment Details</DialogTitle>
          <DialogDescription>Complete information about this payment</DialogDescription>
        </DialogHeader>
        <div className="space-y-6">
          {/* Customer and Loan Information */}
          <div>
            <h3 className="text-lg font-semibold mb-3 flex items-center gap-2">
              <User className="h-5 w-5" />
              Customer & Loan Information
            </h3>
            <div className="space-y-2">
              <div className="flex justify-between">
                <span className="text-muted-foreground">Customer:</span>
                <span className="font-medium">{payment.loans.customers.name}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Loan Principal:</span>
                <span>{formatCurrency(payment.loans.principal_amount)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Interest Rate:</span>
                <span>{payment.loans.interest_rate}% per month</span>
              </div>
            </div>
          </div>

          <Separator />

          {/* Payment Information */}
          <div>
            <h3 className="text-lg font-semibold mb-3 flex items-center gap-2">
              <DollarSign className="h-5 w-5" />
              Payment Information
            </h3>
            <div className="space-y-3">
              <div className="flex justify-between">
                <span className="text-muted-foreground">Payment Date:</span>
                <span className="flex items-center gap-1">
                  <Calendar className="h-3 w-3" />
                  {formatDate(payment.payment_date)}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Payment Type:</span>
                <Badge className={getPaymentTypeColor(payment.payment_type)}>
                  {payment.payment_type.toUpperCase()}
                </Badge>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Total Amount:</span>
                <span className="font-medium text-lg">{formatCurrency(payment.amount)}</span>
              </div>
            </div>
          </div>

          <Separator />

          {/* Payment Breakdown */}
          <div>
            <h3 className="text-lg font-semibold mb-3">Payment Breakdown</h3>
            <div className="space-y-3">
              {payment.interest_amount > 0 && (
                <div className="flex justify-between">
                  <span className="text-muted-foreground flex items-center gap-1">
                    <TrendingUp className="h-3 w-3" />
                    Interest Payment:
                  </span>
                  <span className="font-medium text-blue-600">{formatCurrency(payment.interest_amount)}</span>
                </div>
              )}
              {payment.principal_amount > 0 && (
                <div className="flex justify-between">
                  <span className="text-muted-foreground flex items-center gap-1">
                    <TrendingDown className="h-3 w-3" />
                    Principal Payment:
                  </span>
                  <span className="font-medium text-green-600">{formatCurrency(payment.principal_amount)}</span>
                </div>
              )}
            </div>
          </div>

          {/* Interest Analysis */}
          {payment.expected_interest && payment.interest_amount > 0 && (
            <>
              <Separator />
              <div>
                <h3 className="text-lg font-semibold mb-3">Interest Analysis</h3>
                <div className="space-y-2">
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Expected Interest:</span>
                    <span>{formatCurrency(payment.expected_interest)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Actual Interest:</span>
                    <span>{formatCurrency(payment.interest_amount)}</span>
                  </div>
                  {interestStatus && (
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Status:</span>
                      <span className={interestStatus.color}>{interestStatus.status}</span>
                    </div>
                  )}
                </div>
              </div>
            </>
          )}

          {/* Notes */}
          {payment.notes && (
            <>
              <Separator />
              <div>
                <h3 className="text-lg font-semibold mb-3 flex items-center gap-2">
                  <FileText className="h-5 w-5" />
                  Notes
                </h3>
                <p className="text-sm text-muted-foreground bg-muted p-3 rounded-md">{payment.notes}</p>
              </div>
            </>
          )}
        </div>
        <DialogFooter>
          <EditPaymentDialog payment={payment}>
            <Button variant="outline" className="flex items-center gap-2 bg-transparent">
              <Edit className="h-4 w-4" />
              Edit Payment
            </Button>
          </EditPaymentDialog>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
