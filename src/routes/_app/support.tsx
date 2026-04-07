import { createFileRoute } from '@tanstack/react-router'
import { SupportFormPage } from '@/pages/support/SupportFormPage'

export const Route = createFileRoute('/_app/support')({
    component: SupportFormPage,
})
