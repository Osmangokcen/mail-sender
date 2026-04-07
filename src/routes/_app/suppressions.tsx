import { createFileRoute } from '@tanstack/react-router'
import { SuppressionsPage } from '@/pages/suppressions/SuppressionsPage'

export const Route = createFileRoute('/_app/suppressions')({
    component: SuppressionsPage,
})
