import { createFileRoute } from '@tanstack/react-router'
import { ContactFormPage } from '@/pages/contacts/ContactFormPage'

export const Route = createFileRoute('/contact-form')({
    component: ContactFormPage,
})
