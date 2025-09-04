"use client"

import type React from "react"

import { useState } from "react"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import { Badge } from "@/components/ui/badge"
import { Separator } from "@/components/ui/separator"
import { DollarSign, Calendar, Percent, User, Phone, Mail } from "lucide-react"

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

interface LoanDetailsDialogProps {
  loan: Loan
  children: React.ReactNode
}

export function LoanDetailsDialog({ loan, children }: LoanDetailsDialogProps) {
  const [open, setOpen] = useState(false)

  const getStatusColor = (status: string) => {
    switch (status) {
      case "active":
        return "bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-300"
      case "completed":
        return "bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-300"
      case "defaulted":
        return "bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-300"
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

  const calculateProgress = () => {
    const paid = loan.principal_amount - loan.remaining_principal
    return (paid / loan.principal_amount) * 100
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>{children}</DialogTrigger>
      <DialogContent className="sm:max-w-[500px]">
        <DialogHeader>
          <DialogTitle>Loan Details</DialogTitle>
          <DialogDescription>Complete information about this loan</DialogDescription>
        </DialogHeader>
        <div className="space-y-6">
          {/* Customer Information */}
          <div>
            <h3 className="text-lg font-semibold mb-3 flex items-center gap-2">
              <User className="h-5 w-5" />
              Customer Information
            </h3>
            <div className="space-y-2">
              <div className="flex justify-between">
                <span className="text-muted-foreground">Name:</span>
                <span className="font-medium">{loan.customer_name}</span>
              </div>
              {loan.phone && (
                <div className="flex justify-between">
                  <span className="text-muted-foreground flex items-center gap-1">
                    <Phone className="h-3 w-3" />
                    Phone:
                  </span>
                  <span>{loan.phone}</span>
                </div>
              )}
              {loan.email && (
                <div className="flex justify-between">
                  <span className="text-muted-foreground flex items-center gap-1">
                    <Mail className="h-3 w-3" />
                    Email:
                  </span>
                  <span>{loan.email}</span>
                </div>
              )}
            </div>
          </div>

          <Separator />

          {/* Loan Information */}
          <div>
            <h3 className="text-lg font-semibold mb-3 flex items-center gap-2">
              <DollarSign className="h-5 w-5" />
              Loan Information
            </h3>
            <div className="space-y-3">
              <div className="flex justify-between">
                <span className="text-muted-foreground">Status:</span>
                <Badge className={getStatusColor(loan.status)}>{loan.status.toUpperCase()}</Badge>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Loan Date:</span>
                <span className="flex items-center gap-1">
                  <Calendar className="h-3 w-3" />
                  {formatDate(loan.loan_date)}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Principal Amount:</span>
                <span className="font-medium">{formatCurrency(loan.principal_amount)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Remaining Principal:</span>
                <span className="font-medium">{formatCurrency(loan.remaining_principal)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Interest Rate:</span>
                <span className="flex items-center gap-1">
                  <Percent className="h-3 w-3" />
                  {loan.interest_rate}% per month
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Monthly Interest Due:</span>
                <span className="font-medium text-green-600">{formatCurrency(loan.monthly_interest_due)}</span>
              </div>
            </div>
          </div>

          <Separator />

          {/* Progress */}
          <div>
            <h3 className="text-lg font-semibold mb-3">Repayment Progress</h3>
            <div className="space-y-2">
              <div className="flex justify-between text-sm">
                <span>Paid: {formatCurrency(loan.principal_amount - loan.remaining_principal)}</span>
                <span>{calculateProgress().toFixed(1)}%</span>
              </div>
              <div className="w-full bg-gray-200 rounded-full h-2">
                <div
                  className="bg-blue-600 h-2 rounded-full transition-all duration-300"
                  style={{ width: `${calculateProgress()}%` }}
                />
              </div>
            </div>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  )
}
