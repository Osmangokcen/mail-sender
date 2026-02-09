import { useState } from 'react'
import { useNavigate, createFileRoute } from '@tanstack/react-router'
import { useForm } from 'react-hook-form'
import { z } from 'zod'
import { zodResolver } from '@hookform/resolvers/zod'
import { FiEye, FiEyeOff, FiUser, FiMail } from 'react-icons/fi'
import toast from 'react-hot-toast'

import { Button } from "../components/ui/button"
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
  password: z.string().min(8, 'Şifre en az 8 karakter olmalıdır'),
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

        await new Promise(resolve => setTimeout(resolve, 1500))

        toast.success('Kayıt işleminiz alındı! Giriş sayfasına yönlendiriliyorsunuz...', {
          style: { background: '#10B981', color: '#fff' },
        })
        
        setTimeout(() => {
          navigate({ to: '/login' })
        }, 2000)

    } catch (error) {
        console.error("Kayıt hatası:", error);
        toast.error('Kayıt sırasında bir hata oluştu.');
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
                          value={field.value}
                          onChange={field.onChange}
                          ref={field.ref}
                        />
                      </FormControl>
                      <FiUser className="absolute right-3 top-3 text-gray-400 pointer-events-none" size={18} />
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
                          value={field.value}
                          onChange={field.onChange}
                          ref={field.ref}
                        />
                      </FormControl>
                      <FiMail className="absolute right-3 top-3 text-gray-400 pointer-events-none" size={18} />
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
                          value={field.value}
                          onChange={field.onChange}
                          ref={field.ref}
                        />
                      </FormControl>
                      <button
                        type="button"
                        onClick={() => setShowPassword(!showPassword)}
                        className="absolute right-3 top-3 text-gray-400 hover:text-gray-600 cursor-pointer focus:outline-none"
                        tabIndex={-1}
                      >
                        {showPassword ? <FiEyeOff size={18} /> : <FiEye size={18} />}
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
                          value={field.value}
                          onChange={field.onChange}
                          ref={field.ref}
                        />
                      </FormControl>
                      <button
                        type="button"
                        onClick={() => setShowPassword(!showPassword)}
                        className="absolute right-3 top-3 text-gray-400 hover:text-gray-600 cursor-pointer focus:outline-none"
                        tabIndex={-1}
                      >
                         {showPassword ? <FiEyeOff size={18} /> : <FiEye size={18} />}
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
                {form.formState.isSubmitting ? "İşleniyor..." : "Kayıt Ol"}
              </Button>

            </form>
          </Form>

          <div className="mt-6 text-center text-sm text-gray-600">
            Zaten bir hesabın var mı?{' '}
            <span 
              onClick={() => navigate({ to: '/login' })} 
              className="text-blue-600 hover:text-blue-800 font-semibold cursor-pointer hover:underline"
            >
              Giriş Yap
            </span>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}

export default Register