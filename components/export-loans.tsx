"use client"

import { Button } from "@/components/ui/button"
import { Download } from "lucide-react"

interface Loan {
  loan_id: string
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

interface ExportLoansProps {
  loans: Loan[]
}

export function ExportLoans({ loans }: ExportLoansProps) {
  const exportToCSV = () => {
    const headers = [
      "Loan ID",
      "Customer Name",
      "Phone",
      "Email",
      "Principal Amount (LKR)",
      "Remaining Principal (LKR)",
      "Interest Rate (%)",
      "Loan Date",
      "Status",
      "Monthly Interest Due (LKR)",
    ]

    const csvData = loans.map((loan) => [
      loan.loan_id,
      loan.customer_name,
      loan.phone || "",
      loan.email || "",
      loan.principal_amount.toFixed(2),
      loan.remaining_principal.toFixed(2),
      loan.interest_rate.toFixed(2),
      new Date(loan.loan_date).toLocaleDateString(),
      loan.status,
      loan.monthly_interest_due.toFixed(2),
    ])

    const csvContent = [headers, ...csvData].map((row) => row.map((field) => `"${field}"`).join(",")).join("\n")

    const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" })
    const link = document.createElement("a")
    const url = URL.createObjectURL(blob)
    link.setAttribute("href", url)
    link.setAttribute("download", `loans_export_${new Date().toISOString().split("T")[0]}.csv`)
    link.style.visibility = "hidden"
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)
  }

  return (
    <Button onClick={exportToCSV} variant="outline" size="sm">
      <Download className="h-4 w-4 mr-2" />
      Export Loans
    </Button>
  )
}
