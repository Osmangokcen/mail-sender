import { createFileRoute } from '@tanstack/react-router'
import { MailConfigsPage } from '@/pages/mail-configs/MailConfigsPage'

export const Route = createFileRoute('/_app/mail-configs')({
    component: MailConfigsPage,
})
