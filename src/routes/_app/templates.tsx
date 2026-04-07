import { createFileRoute } from '@tanstack/react-router'
import { TemplatesPage } from '@/pages/templates/TemplatesPage'

export const Route = createFileRoute('/_app/templates')({
  component: TemplatesPage,
})
