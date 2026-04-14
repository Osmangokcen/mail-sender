import { createFileRoute } from '@tanstack/react-router'
import { AdminSecurityPage } from '@/pages/admin/security/AdminSecurityPage'

export const Route = createFileRoute('/admin/_layout/security')({
    component: AdminSecurityPage,
})
