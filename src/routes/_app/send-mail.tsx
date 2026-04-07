import { createFileRoute } from '@tanstack/react-router'
import { SendMailPage } from "@/pages/mail/SendMailPage"

export const Route = createFileRoute('/_app/send-mail')({
    component: SendMailPage,
})
