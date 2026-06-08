import { createRootRoute, Outlet } from '@tanstack/react-router'
import { Toaster } from "@/components/ui/sonner"
import { AuthProvider } from '@/components/common/AuthContext'

export const Route = createRootRoute({
  component: () => (
    <AuthProvider>
      <Outlet />
      <Toaster />
    </AuthProvider>
  ),
})