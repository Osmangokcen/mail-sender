import { useState } from 'react'
import { createFileRoute, /*redirect,*/ useNavigate } from '@tanstack/react-router'
import { useForm } from 'react-hook-form'
import { z } from 'zod'
import { zodResolver } from '@hookform/resolvers/zod'
import { Eye, EyeOff, Loader2 } from 'lucide-react'
import { toast } from 'sonner'
import { authService } from "@/services/authService";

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

// 1. URL ve Token Validasyonu
const resetPasswordSearchSchema = z.object({
  token: z.string().min(1, "Geçersiz token"),
})

export const Route = createFileRoute('/reset-password')({
  validateSearch: (search) => resetPasswordSearchSchema.parse(search),

  //backend kontrolü buraya gelecek.
  beforeLoad: async ({ search: _search }) => {
    //...
    //if (!isValid) throw redirect({ to: '/login' })
  },

  component: ResetPassword,
})

// 2. Form Şeması (Şifre Eşleşme Kontrolü)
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
  const { token } = Route.useSearch() // URL'deki token'ı aldık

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

    // Backend'e gidecek veri
    const requestBody = {
      data: {
        token: token,
        newPassword: values.password
      }
    };

    console.log("Şifre Sıfırlama İsteği:", requestBody);

    try {
      // --- Backend İsteği ---
      await authService.resetPassword({
        token: token,
        password: values.password
      });

      toast.success('Şifre Güncellendi!', {
        description: 'Yeni şifrenizle giriş yapabilirsiniz.',
      })

      // Başarılı olursa Login sayfasına at
      setTimeout(() => {
        navigate({ to: '/login' })
      }, 1500)

    } catch (error: any) {
      console.error("Sıfırlama hatası:", error);

      let errorMessage = "Şifre sıfırlanırken bir hata oluştu. Linkin süresi dolmuş olabilir.";

      if (error.response) {
        const data = error.response.data;
        if (data?.errors && Array.isArray(data.errors) && data.errors.length > 0) {
          errorMessage = data.errors[0].detail;
        } else if (data?.message) {
          errorMessage = data.message;
        } else if (typeof data === "string") {
          errorMessage = data;
        }
      }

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

              {/* 1. ŞİFRE ALANI */}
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

              {/* 2. ŞİFRE TEKRAR ALANI */}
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