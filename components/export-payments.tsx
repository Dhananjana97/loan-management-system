"use client"

import { Button } from "@/components/ui/button"
import { Download } from "lucide-react"

interface Payment {
  id: string
  loan_id: string
  payment_date: string
  payment_type: string
  amount: number
  interest_amount: number
  principal_amount: number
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

interface ExportPaymentsProps {
  payments: Payment[]
}

export function ExportPayments({ payments }: ExportPaymentsProps) {
  const exportToCSV = () => {
    const headers = [
      "Payment ID",
      "Loan ID",
      "Customer Name",
      "Payment Date",
      "Payment Type",
      "Total Amount (LKR)",
      "Interest Amount (LKR)",
      "Principal Amount (LKR)",
      "Loan Interest Rate (%)",
      "Notes",
    ]

    const csvData = payments.map((payment) => [
      payment.id,
      payment.loan_id,
      payment.loans.customers.name,
      new Date(payment.payment_date).toLocaleDateString(),
      payment.payment_type,
      payment.amount.toFixed(2),
      payment.interest_amount.toFixed(2),
      payment.principal_amount.toFixed(2),
      payment.loans.interest_rate.toFixed(2),
      payment.notes || "",
    ])

    const csvContent = [headers, ...csvData].map((row) => row.map((field) => `"${field}"`).join(",")).join("\n")

    const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" })
    const link = document.createElement("a")
    const url = URL.createObjectURL(blob)
    link.setAttribute("href", url)
    link.setAttribute("download", `payments_export_${new Date().toISOString().split("T")[0]}.csv`)
    link.style.visibility = "hidden"
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)
  }

  return (
    <Button onClick={exportToCSV} variant="outline" size="sm">
      <Download className="h-4 w-4 mr-2" />
      Export Payments
    </Button>
  )
}
