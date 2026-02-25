import { useState } from 'react'
import { createFileRoute, useNavigate } from '@tanstack/react-router'
import { useForm } from 'react-hook-form'
import { z } from 'zod'
import { zodResolver } from '@hookform/resolvers/zod'
import { Eye, EyeOff, Loader2 } from 'lucide-react'
import { toast } from 'sonner'
import { authService } from "@/services/authService";
import { getErrorMessage } from "@/utils/errorHandler";

import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"

const resetPasswordSearchSchema = z.object({
  token: z.string().min(1, "Geçersiz token"),
})

export const Route = createFileRoute('/_auth/reset-password')({
  validateSearch: (search) => resetPasswordSearchSchema.parse(search),



  component: ResetPassword,
})

const resetPasswordFormSchema = z.object({
  password: z.string().min(8, 'Şifre en az 8 karakter olmalıdır'),
  confirmPassword: z.string()
}).refine((data) => data.password === data.confirmPassword, {
  message: "Şifreler eşleşmiyor",
  path: ["confirmPassword"],
});

type ResetFormValues = z.infer<typeof resetPasswordFormSchema>

function ResetPassword() {
  const navigate = useNavigate()
  const { token } = Route.useSearch()

  const [showPassword, setShowPassword] = useState(false)

  const form = useForm<ResetFormValues>({
    resolver: zodResolver(resetPasswordFormSchema),
    defaultValues: {
      password: "",
      confirmPassword: "",
    },
    mode: "onChange"
  })

  const onSubmit = async (values: ResetFormValues) => {

    try {
      await authService.resetPassword({
        token: token,
        password: values.password
      });

      toast.success('Şifre Güncellendi!', {
        description: 'Yeni şifrenizle giriş yapabilirsiniz.',
      })

      setTimeout(() => {
        navigate({ to: '/login' })
      }, 1500)

    } catch (error) {
      console.error("Sıfırlama hatası:", error);

      const errorMessage = getErrorMessage(error, "Şifre sıfırlanırken bir hata oluştu. Linkin süresi dolmuş olabilir.");

      toast.error('İşlem Başarısız', {
        description: errorMessage
      });
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50 p-4 font-sans">
      <Card className="w-full max-w-md shadow-lg border-gray-100 bg-white">
        <CardHeader className="text-center">
          <CardTitle className="text-2xl font-bold text-gray-800">
            Yeni Şifre Belirle
          </CardTitle>
          <CardDescription>
            Hesabınız için güçlü bir şifre oluşturun.
          </CardDescription>
        </CardHeader>

        <CardContent>
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">


              <FormField
                control={form.control}
                name="password"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Yeni Şifre</FormLabel>
                    <div className="relative">
                      <FormControl>
                        <Input
                          type={showPassword ? "text" : "password"}
                          placeholder="********"
                          className="pl-3 pr-10"
                          {...field}
                        />
                      </FormControl>
                      <button
                        type="button"
                        onClick={() => setShowPassword(!showPassword)}
                        className="absolute right-3 top-2.5 text-gray-400 hover:text-gray-600 cursor-pointer focus:outline-none"
                        tabIndex={-1}
                      >
                        {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                      </button>
                    </div>
                    <FormMessage />
                  </FormItem>
                )}
              />


              <FormField
                control={form.control}
                name="confirmPassword"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Şifre Tekrar</FormLabel>
                    <div className="relative">
                      <FormControl>
                        <Input
                          type={showPassword ? "text" : "password"}
                          placeholder="********"
                          className="pl-3 pr-10"
                          {...field}
                        />
                      </FormControl>
                      <button
                        type="button"
                        onClick={() => setShowPassword(!showPassword)}
                        className="absolute right-3 top-2.5 text-gray-400 hover:text-gray-600 cursor-pointer focus:outline-none"
                        tabIndex={-1}
                      >
                        {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                      </button>
                    </div>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <Button
                type="submit"
                className="w-full bg-gray-900 hover:bg-gray-800 text-white mt-4"
                disabled={form.formState.isSubmitting}
              >
                {form.formState.isSubmitting ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Güncelleniyor...
                  </>
                ) : (
                  "Şifreyi Kaydet"
                )}
              </Button>

            </form>
          </Form>
        </CardContent>
      </Card>
    </div>
  )
}

export default ResetPassword