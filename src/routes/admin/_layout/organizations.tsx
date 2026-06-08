import { createFileRoute } from '@tanstack/react-router'
import { AdminOrganizationsPage } from '@/pages/admin/organizations/AdminOrganizationsPage'

export const Route = createFileRoute('/admin/_layout/organizations')({
    component: AdminOrganizationsPage,
})
