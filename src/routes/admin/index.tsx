import { createFileRoute } from '@tanstack/react-router'
import { AdminLoginPage } from '@/pages/admin/auth/AdminLoginPage'

export const Route = createFileRoute('/admin/')({
    component: AdminLoginPage,
})
