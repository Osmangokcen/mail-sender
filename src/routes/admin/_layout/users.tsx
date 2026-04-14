import { createFileRoute } from '@tanstack/react-router'
import { AdminUsersPage } from '@/pages/admin/users/AdminUsersPage'

export const Route = createFileRoute('/admin/_layout/users')({
    component: AdminUsersPage,
})
