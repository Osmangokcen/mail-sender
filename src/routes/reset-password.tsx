import { createFileRoute } from '@tanstack/react-router'
import { z } from 'zod'

const resetPasswordSearchSchema = z.object({
  token: z.string().optional(),//optional yapma sebebi: eğer kullanıcının tokeninde hata varsa site çökmeden toast mesajı yazdırmak
})

export const Route = createFileRoute('/reset-password')({
  // URL parametrelerini doğruluyoruz (validateSearch)
  validateSearch: (search) => resetPasswordSearchSchema.parse(search),
})