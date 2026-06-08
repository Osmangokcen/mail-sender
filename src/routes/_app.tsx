import { createFileRoute, Outlet, redirect } from '@tanstack/react-router'
import Cookies from 'js-cookie'
import { DashboardLayout } from '@/components/layout/dashboard-layout'

export const Route = createFileRoute('/_app')({
    beforeLoad: async () => {
        const token = Cookies.get('token');
        if (!token) {
            throw redirect({
                to: '/login',
            });
        }
    },
    component: AppLayout,
})

import { RoleProvider } from '@/components/common/RoleContext';

function AppLayout() {
    return (
        <RoleProvider>
            <DashboardLayout>
                <Outlet />
            </DashboardLayout>
        </RoleProvider>
    )
}
