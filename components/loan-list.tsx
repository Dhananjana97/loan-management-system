"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Badge } from "@/components/ui/badge"
import { EditLoanDialog } from "@/components/edit-loan-dialog"
import { LoanDetailsDialog } from "@/components/loan-details-dialog"
import { DeleteLoanDialog } from "@/components/delete-loan-dialog"
import { QuickPaymentDialog } from "@/components/quick-payment-dialog"
import { RepaymentHistoryDialog } from "@/components/repayment-history-dialog"
import {
  Search,
  Eye,
  Edit,
  DollarSign,
  Calendar,
  Percent,
  Trash2,
  Filter,
  AlertCircle,
  CreditCard,
  History,
} from "lucide-react"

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
  has_current_month_payment: boolean // Add payment status flag
}

interface LoanListProps {
  loans: Loan[]
}

export function LoanList({ loans }: LoanListProps) {
  const [searchTerm, setSearchTerm] = useState("")
  const [showPendingOnly, setShowPendingOnly] = useState(false) // Add filter state

  const filteredLoans = loans.filter((loan) => {
    const matchesSearch =
      loan.customer_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      loan.phone?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      loan.email?.toLowerCase().includes(searchTerm.toLowerCase())

    const matchesFilter = showPendingOnly ? loan.status === "active" && !loan.has_current_month_payment : true

    return matchesSearch && matchesFilter
  })

  const pendingLoansCount = loans.filter((loan) => loan.status === "active" && !loan.has_current_month_payment).length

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
    return new Date(dateString).toLocaleDateString()
  }

  if (loans.length === 0) {
    return (
      <div className="text-center py-8">
        <p className="text-muted-foreground">No loans found. Create your first loan to get started.</p>
      </div>
    )
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-4">
        <div className="flex items-center gap-2">
          <Search className="h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Search loans by customer name, phone, or email..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="max-w-sm"
          />
        </div>

        <Button
          variant={showPendingOnly ? "default" : "outline"}
          size="sm"
          onClick={() => setShowPendingOnly(!showPendingOnly)}
          className="flex items-center gap-2"
        >
          <Filter className="h-4 w-4" />
          {showPendingOnly ? "Show All" : "Pending This Month"}
          {pendingLoansCount > 0 && (
            <Badge variant="destructive" className="ml-1">
              {pendingLoansCount}
            </Badge>
          )}
        </Button>
      </div>

      <div className="rounded-md border">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Customer</TableHead>
              <TableHead>Loan Amount</TableHead>
              <TableHead>Remaining</TableHead>
              <TableHead>Interest Rate</TableHead>
              <TableHead>Monthly Interest</TableHead>
              <TableHead>Loan Date</TableHead>
              <TableHead>Status</TableHead>
              <TableHead>Payment Status</TableHead> {/* Add payment status column */}
              <TableHead className="text-right">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {filteredLoans.map((loan) => (
              <TableRow key={loan.loan_id}>
                <TableCell className="font-medium">
                  <div>
                    <div className="font-medium">{loan.customer_name}</div>
                    {loan.phone && <div className="text-sm text-muted-foreground">{loan.phone}</div>}
                  </div>
                </TableCell>
                <TableCell>
                  <div className="flex items-center gap-1">
                    <DollarSign className="h-3 w-3" />
                    {formatCurrency(loan.principal_amount)}
                  </div>
                </TableCell>
                <TableCell>
                  <div className="flex items-center gap-1">
                    <DollarSign className="h-3 w-3" />
                    {formatCurrency(loan.remaining_principal)}
                  </div>
                </TableCell>
                <TableCell>
                  <div className="flex items-center gap-1">
                    <Percent className="h-3 w-3" />
                    {loan.interest_rate}%
                  </div>
                </TableCell>
                <TableCell>
                  <div className="flex items-center gap-1">
                    <DollarSign className="h-3 w-3" />
                    {formatCurrency(loan.monthly_interest_due)}
                  </div>
                </TableCell>
                <TableCell>
                  <div className="flex items-center gap-1">
                    <Calendar className="h-3 w-3" />
                    {formatDate(loan.loan_date)}
                  </div>
                </TableCell>
                <TableCell>
                  <Badge className={getStatusColor(loan.status)}>{loan.status.toUpperCase()}</Badge>
                </TableCell>
                <TableCell>
                  {loan.status === "active" ? (
                    loan.has_current_month_payment ? (
                      <Badge className="bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-300">PAID</Badge>
                    ) : (
                      <Badge className="bg-orange-100 text-orange-800 dark:bg-orange-900 dark:text-orange-300 flex items-center gap-1">
                        <AlertCircle className="h-3 w-3" />
                        PENDING
                      </Badge>
                    )
                  ) : (
                    <Badge variant="secondary">N/A</Badge>
                  )}
                </TableCell>
                <TableCell className="text-right">
                  <div className="flex items-center justify-end gap-2">
                    {loan.status === "active" && (
                      <QuickPaymentDialog loan={loan}>
                        <Button
                          variant="ghost"
                          size="sm"
                          className="text-green-600 hover:text-green-700 hover:bg-green-50"
                        >
                          <CreditCard className="h-4 w-4" />
                        </Button>
                      </QuickPaymentDialog>
                    )}

                    <RepaymentHistoryDialog loan={loan}>
                      <Button variant="ghost" size="sm" className="text-blue-600 hover:text-blue-700 hover:bg-blue-50">
                        <History className="h-4 w-4" />
                      </Button>
                    </RepaymentHistoryDialog>

                    <LoanDetailsDialog loan={loan}>
                      <Button variant="ghost" size="sm">
                        <Eye className="h-4 w-4" />
                      </Button>
                    </LoanDetailsDialog>
                    {loan.status === "active" && (
                      <EditLoanDialog loan={loan}>
                        <Button variant="ghost" size="sm">
                          <Edit className="h-4 w-4" />
                        </Button>
                      </EditLoanDialog>
                    )}
                    <DeleteLoanDialog loan={loan}>
                      <Button variant="ghost" size="sm" className="text-red-600 hover:text-red-700 hover:bg-red-50">
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </DeleteLoanDialog>
                  </div>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>

      {filteredLoans.length === 0 && searchTerm && (
        <div className="text-center py-4">
          <p className="text-muted-foreground">No loans match your search criteria.</p>
        </div>
      )}

      {filteredLoans.length === 0 && showPendingOnly && !searchTerm && (
        <div className="text-center py-4">
          <p className="text-muted-foreground">All active loans have received their monthly payment!</p>
        </div>
      )}
    </div>
  )
}
