"use client"
import { createFileRoute } from '@tanstack/react-router'


import { StatisticsPage } from "@/pages/statistics/StatisticsPage"

export const Route = createFileRoute('/_app/statistics')({
  component: Dashboard,
})

function Dashboard() {

  return (
    <div className="flex flex-col h-full">
      <StatisticsPage />
    </div>
  )
}