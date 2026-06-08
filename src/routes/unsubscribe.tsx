import { createFileRoute } from '@tanstack/react-router'
import { UnsubscribePage } from '@/pages/unsubscribe/UnsubscribePage'
import { z } from 'zod'

const unsubscribeSearchSchema = z.object({
  email: z.coerce.string().optional(),
  templateId: z.coerce.string().optional(),
  token: z.coerce.string().optional(),
})

export const Route = createFileRoute('/unsubscribe')({
  component: UnsubscribePage,
  validateSearch: (search) => unsubscribeSearchSchema.parse(search),
})
