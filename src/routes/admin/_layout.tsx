import { createFileRoute, Outlet, redirect } from '@tanstack/react-router'
import Cookies from 'js-cookie'
import { AdminLayout } from '@/components/layout/AdminLayout'

export const Route = createFileRoute('/admin/_layout')({
    beforeLoad: async () => {
        const token = Cookies.get('admin_token');
        if (!token) {
            throw redirect({
                to: '/admin',
            });
        }
    },
    component: AdminLayoutComponent,
})

function AdminLayoutComponent() {
    return (
        <AdminLayout>
            <Outlet />
        </AdminLayout>
    )
}
