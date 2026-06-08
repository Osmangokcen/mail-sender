"use client"
import { createFileRoute } from '@tanstack/react-router'
import { OrganizationMembersPage } from "@/pages/organization/OrganizationMembersPage"

export const Route = createFileRoute('/_app/organization')({
    component: OrganizationRoute,
})

function OrganizationRoute() {
    return (
        <div className="flex flex-col h-full">
            <OrganizationMembersPage />
        </div>
    )
}
