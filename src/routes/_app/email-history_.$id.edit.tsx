import { createFileRoute } from '@tanstack/react-router'
import { ResendEditPage } from '@/pages/email-history/ResendEditPage'

export const Route = createFileRoute('/_app/email-history_/$id/edit')({
    component: function ResendEditRoute() {
        const { id } = Route.useParams()
        return <ResendEditPage historyId={Number(id)} />
    },
})
