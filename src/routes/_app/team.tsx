"use client"
import { createFileRoute } from '@tanstack/react-router'
import { TeamMembersPage } from "@/pages/team/TeamMembersPage"

export const Route = createFileRoute('/_app/team')({
    component: TeamRoute,
})

function TeamRoute() {
    return (
        <div className="flex flex-col h-full">
            <TeamMembersPage />
        </div>
    )
}
