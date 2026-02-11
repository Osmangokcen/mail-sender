import { createLazyFileRoute, useNavigate } from '@tanstack/react-router'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { useState } from 'react'
import { toast } from 'sonner' 
import { Loader2 } from 'lucide-react'

import { authService } from '../services/authService'
import { Route as ResetPasswordRoute } from './reset-password'

// UI Bileşenleri
import { Button } from '../components/ui/button'
import { Input } from '../components/ui/input'
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '../components/ui/form'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../components/ui/card'

export const Route = createLazyFileRoute('/reset-password')({
  component: ResetPasswordPage,
})

// Form Validasyon Şeması
const formSchema = z.object({
  password: z.string().min(8, { message: "Şifre en az 8k arakter olmalıdır." }),
  confirmPassword: z.string()
}).refine((data) => data.password === data.confirmPassword, {
  message: "Şifreler eşleşmiyor.",
  path: ["confirmPassword"],
})

function ResetPasswordPage() {
  const navigate = useNavigate() //işlem bitince login sayfasına yönlendirmek için
  const [isLoading, setIsLoading] = useState(false) //butona tıklayınca yükleniyor halinde getirmek için

  // URL'den token'ı alıyoruz
  const search = ResetPasswordRoute.useSearch()
  
  const form = useForm<z.infer<typeof formSchema>>({  //formdaki veriler formSchema kurallarına uymalı
    resolver: zodResolver(formSchema),
    defaultValues: {
      password: "",
      confirmPassword: "",
    },
  })

  async function onSubmit(values: z.infer<typeof formSchema>) {
    // Güvenlik: Token yoksa işlem yapma
    if (!search.token) {
      toast.error("Hatalı link! Token bulunamadı.")
      navigate({ to: '/login' }) 
      return
    }

    setIsLoading(true)
    try {
      // Servise Token + Yeni Şifreyi gönderiyoruz
      await authService.resetPassword({
        token: search.token,
        password: values.password,
      })

      toast.success("Şifreniz başarıyla sıfırlandı!")
      
      // Başarılı olunca Login sayfasına yönlendir
      setTimeout(() => {
        navigate({ to: '/login' }) 
      }, 1500)

    } catch (error) {
      console.error(error)
      toast.error("Bir hata oluştu. Lütfen tekrar deneyin.")
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <div className="flex items-center justify-center min-h-screen bg-gray-50 p-4">
      <Card className="w-full max-w-md shadow-lg">
        <CardHeader>
          <CardTitle className="text-2xl font-bold text-center">Şifre Sıfırlama</CardTitle>
          <CardDescription className="text-center">
            Hesabınız için yeni bir şifre belirleyin.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
              
              {/* Yeni Şifre */}
              <FormField
                control={form.control}
                name="password"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Yeni Şifre</FormLabel>
                    <FormControl>
                      <Input type="password" placeholder="******" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              {/* Şifre Tekrar */}
              <FormField
                control={form.control}
                name="confirmPassword"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Şifreyi Onayla</FormLabel>
                    <FormControl>
                      <Input type="password" placeholder="******" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <Button type="submit" className="w-full" disabled={isLoading}>
                {isLoading ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Sıfırlanıyor...
                  </>
                ) : (
                  "Şifreyi Güncelle"
                )}
              </Button>
            </form>
          </Form>
        </CardContent>
      </Card>
    </div>
  )
}