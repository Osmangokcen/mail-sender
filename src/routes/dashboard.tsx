"use client"

import { useEffect, useState } from "react"
import { createFileRoute, redirect } from '@tanstack/react-router'
import Cookies from 'js-cookie'
import { columns, type EmailLog } from "@/components/columns"
import { DataTable } from "@/components/data-table"
import { DashboardLayout } from "@/components/layout/dashboard-layout"

export const Route = createFileRoute('/dashboard')({
  beforeLoad: async () => {
    const token = Cookies.get('token');
    if (!token) {
      throw redirect({
        to: '/login',
      });
    }
  },
  component: Dashboard,
})

function Dashboard() {
  const [data, setData] = useState<EmailLog[]>([])
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    async function fetchData() {
      try {
        const rawData: EmailLog[] = [
          { id: "1", status: "success", email: "test@example.com", subject: "Hoşgeldin", date: "06.02.2026" },
          { id: "2", status: "pending", email: "bekleyen@example.com", subject: "Fatura", date: "06.02.2026" },
          { id: "3", status: "failed", email: "hata@example.com", subject: "Rapor", date: "05.02.2026" }
        ]

        setData(rawData)
      } catch (error) {
        console.error("Veri hatası:", error)
      } finally {
        setIsLoading(false)
      }
    }

    fetchData()
  }, [])

  if (isLoading) {
    return (
      <DashboardLayout>
        <div className="p-10 text-center">Veriler yükleniyor...</div>
      </DashboardLayout>
    )
  }

  return (
    <DashboardLayout>
      <div className="p-8">
        <h1 className="text-2xl font-bold mb-5 text-slate-800">Son E-posta Hareketleri</h1>
        <DataTable columns={columns} data={data} />
      </div>
    </DashboardLayout>
  )
}