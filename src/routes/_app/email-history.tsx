import { createFileRoute } from '@tanstack/react-router'
import EmailHistoryPage from '@/pages/email-history/EmailHistoryPage'

export const Route = createFileRoute('/_app/email-history')({
    component: EmailHistoryPage,
})
