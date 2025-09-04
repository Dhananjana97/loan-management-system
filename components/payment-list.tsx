"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Badge } from "@/components/ui/badge"
import { PaymentDetailsDialog } from "@/components/payment-details-dialog"
import { EditPaymentDialog } from "@/components/edit-payment-dialog"
import { DeletePaymentDialog } from "@/components/delete-payment-dialog"
import { Search, Eye, DollarSign, Calendar, TrendingUp, TrendingDown, Edit, Trash2 } from "lucide-react"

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

interface PaymentListProps {
  payments: Payment[]
}

export function PaymentList({ payments }: PaymentListProps) {
  const [searchTerm, setSearchTerm] = useState("")

  const filteredPayments = payments.filter((payment) =>
    payment.loans.customers.name.toLowerCase().includes(searchTerm.toLowerCase()),
  )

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
    return new Date(dateString).toLocaleDateString()
  }

  if (payments.length === 0) {
    return (
      <div className="text-center py-8">
        <p className="text-muted-foreground">No payments found. Record your first payment to get started.</p>
      </div>
    )
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-2">
        <Search className="h-4 w-4 text-muted-foreground" />
        <Input
          placeholder="Search payments by customer name..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="max-w-sm"
        />
      </div>

      <div className="rounded-md border">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Customer</TableHead>
              <TableHead>Payment Date</TableHead>
              <TableHead>Type</TableHead>
              <TableHead>Total Amount</TableHead>
              <TableHead>Interest</TableHead>
              <TableHead>Principal</TableHead>
              <TableHead>Expected vs Actual</TableHead>
              <TableHead className="text-right">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {filteredPayments.map((payment) => (
              <TableRow key={payment.id}>
                <TableCell className="font-medium">{payment.loans.customers.name}</TableCell>
                <TableCell>
                  <div className="flex items-center gap-1">
                    <Calendar className="h-3 w-3" />
                    {formatDate(payment.payment_date)}
                  </div>
                </TableCell>
                <TableCell>
                  <Badge className={getPaymentTypeColor(payment.payment_type)}>
                    {payment.payment_type.toUpperCase()}
                  </Badge>
                </TableCell>
                <TableCell>
                  <div className="flex items-center gap-1">
                    <DollarSign className="h-3 w-3" />
                    {formatCurrency(payment.amount)}
                  </div>
                </TableCell>
                <TableCell>
                  {payment.interest_amount > 0 ? (
                    <div className="flex items-center gap-1 text-blue-600">
                      <TrendingUp className="h-3 w-3" />
                      {formatCurrency(payment.interest_amount)}
                    </div>
                  ) : (
                    <span className="text-muted-foreground">-</span>
                  )}
                </TableCell>
                <TableCell>
                  {payment.principal_amount > 0 ? (
                    <div className="flex items-center gap-1 text-green-600">
                      <TrendingDown className="h-3 w-3" />
                      {formatCurrency(payment.principal_amount)}
                    </div>
                  ) : (
                    <span className="text-muted-foreground">-</span>
                  )}
                </TableCell>
                <TableCell>
                  {payment.expected_interest && payment.interest_amount > 0 ? (
                    <div className="text-sm">
                      <div>Expected: {formatCurrency(payment.expected_interest)}</div>
                      <div
                        className={
                          payment.interest_amount >= payment.expected_interest ? "text-green-600" : "text-red-600"
                        }
                      >
                        Actual: {formatCurrency(payment.interest_amount)}
                      </div>
                    </div>
                  ) : (
                    <span className="text-muted-foreground">-</span>
                  )}
                </TableCell>
                <TableCell className="text-right">
                  <div className="flex items-center justify-end gap-2">
                    <PaymentDetailsDialog payment={payment}>
                      <Button variant="ghost" size="sm">
                        <Eye className="h-4 w-4" />
                      </Button>
                    </PaymentDetailsDialog>
                    <EditPaymentDialog payment={payment}>
                      <Button variant="ghost" size="sm">
                        <Edit className="h-4 w-4" />
                      </Button>
                    </EditPaymentDialog>
                    <DeletePaymentDialog
                      payment={{
                        payment_id: payment.id,
                        customer_name: payment.loans.customers.name,
                        payment_date: payment.payment_date,
                        payment_type: payment.payment_type,
                        amount: payment.amount,
                        interest_amount: payment.interest_amount,
                        principal_amount: payment.principal_amount,
                      }}
                    >
                      <Button variant="ghost" size="sm" className="text-red-600 hover:text-red-700 hover:bg-red-50">
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </DeletePaymentDialog>
                  </div>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>

      {filteredPayments.length === 0 && searchTerm && (
        <div className="text-center py-4">
          <p className="text-muted-foreground">No payments match your search criteria.</p>
        </div>
      )}
    </div>
  )
}
