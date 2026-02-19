import { useState } from 'react'
import { createFileRoute, Link, useNavigate } from '@tanstack/react-router'
import { useForm } from 'react-hook-form'
import { z } from 'zod'
import { zodResolver } from '@hookform/resolvers/zod'
// İkonlar
import { Eye, EyeOff, User, Mail, Loader2 } from 'lucide-react'
// Sonner Toast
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
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"

export const Route = createFileRoute('/register')({
  component: Register,
})

const registerSchema = z.object({
  fullName: z.string().min(2, 'Ad Soyad en az 2 karakter olmalıdır'),
  email: z.string().email('Geçerli bir e-posta adresi giriniz'),
  password: z.string()
    .min(8, 'Şifre en az 8 karakter olmalıdır')
    .max(20, 'Şifre en fazla 20 karakter olabilir')
    .regex(/[A-Z]/, 'Şifre en az 1 büyük harf içermelidir'),
  confirmPassword: z.string()
}).refine((data) => data.password === data.confirmPassword, {
  message: "Şifreler eşleşmiyor",
  path: ["confirmPassword"],
});

type RegisterFormValues = z.infer<typeof registerSchema>

function Register() {
  const navigate = useNavigate()
  const [showPassword, setShowPassword] = useState(false)



  const form = useForm<RegisterFormValues>({
    resolver: zodResolver(registerSchema),
    defaultValues: {
      fullName: "",
      email: "",
      password: "",
      confirmPassword: "",
    },
    mode: "onChange"
  })

  const onSubmit = async (values: RegisterFormValues) => {

    const requestBody = {
      data: {
        fullName: values.fullName,
        email: values.email,
        password: values.password
      }
    };

    console.log("Kayıt İsteği (API Standart):", requestBody);

    try {
      
      await authService.register({
        fullName: values.fullName,
        email: values.email,
        password: values.password
      });

      toast.success('Kayıt Başarılı!', {
        description: 'Hesabınız oluşturuldu. Giriş sayfasına yönlendiriliyorsunuz...',
      })

      setTimeout(() => {
        navigate({ to: '/login' })
      }, 1500)

    } catch (error: any) {
      console.error("Kayıt hatası:", error);

      let errorMessage = "Kayıt sırasında bir hata oluştu.";

      if (error.response) {
        const data = error.response.data;
        if (data?.errors && Array.isArray(data.errors) && data.errors.length > 0) {
          errorMessage = data.errors[0].detail;
        } else if (data?.message) {
          errorMessage = data.message;
        } else if (typeof data === "string") {
          errorMessage = data;
        }
      } else if (error.request) {
        errorMessage = "Sunucuya erişilemiyor. (Network Error)";
      } else {
        errorMessage = error.message;
      }

      toast.error('Kayıt Başarısız', {
        description: errorMessage
      });
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50 p-4 font-sans">
      <Card className="w-full max-w-md shadow-lg border-gray-100 bg-white">
        <CardHeader>
          <CardTitle className="text-2xl font-bold text-center text-gray-800">
            Hesap Oluştur
          </CardTitle>
        </CardHeader>
        <CardContent>
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">


              {/* Ad Soyad Alanı */}
              <FormField
                control={form.control}
                name="fullName"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Ad Soyad</FormLabel>
                    <div className="relative">
                      <FormControl>
                        <Input
                          placeholder="Örn: Ahmet Yılmaz"
                          className="pl-3 pr-10"
                          {...field}
                        />
                      </FormControl>
                      <User className="absolute right-3 top-2.5 text-gray-400 pointer-events-none" size={18} />
                    </div>
                    <FormMessage />
                  </FormItem>
                )}
              />

              {/* E-posta Alanı */}
              <FormField
                control={form.control}
                name="email"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>E-posta</FormLabel>
                    <div className="relative">
                      <FormControl>
                        <Input
                          placeholder="ornek@mail.com"
                          className="pl-3 pr-10"
                          {...field}
                        />
                      </FormControl>
                      <Mail className="absolute right-3 top-2.5 text-gray-400 pointer-events-none" size={18} />
                    </div>
                    <FormMessage />
                  </FormItem>
                )}
              />

              {/* Şifre Alanı */}
              <FormField
                control={form.control}
                name="password"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Şifre</FormLabel>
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

              {/* Şifre Tekrar Alanı */}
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
                className="w-full bg-gray-900 hover:bg-gray-800 text-white mt-2"
                disabled={form.formState.isSubmitting}
              >
                {form.formState.isSubmitting ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    İşleniyor...
                  </>
                ) : (
                  "Kayıt Ol"
                )}
              </Button>

            </form>
          </Form>

          <div className="mt-6 text-center text-sm text-gray-600">
            Zaten bir hesabın var mı?{' '}
            <Link
              to="/login"
              className="text-blue-600 hover:text-blue-800 font-semibold hover:underline"
            >
              Giriş Yap
            </Link>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}

export default Register