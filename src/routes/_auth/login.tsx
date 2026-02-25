import { createFileRoute, useNavigate, Link } from '@tanstack/react-router'
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { useState } from 'react'
import { Eye, EyeOff } from 'lucide-react'
import { authService } from "@/services/authService";
import { toast } from "sonner";
import Cookies from 'js-cookie';
import { getErrorMessage } from "@/utils/errorHandler";

export const Route = createFileRoute('/_auth/login')({
  component: LoginPage,
})

function LoginPage() {
  const navigate = useNavigate()

  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [isLoading, setIsLoading] = useState(false)

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault()

    if (!email.trim() || !password.trim()) {
      toast.error("E-posta ve şifre alanları boş bırakılamaz.");
      return;
    }

    setIsLoading(true)

    try {
      const response = await authService.login({ email, password });

      //token bilgisi cookie'ye kaydediliyor
      Cookies.set('token', response.token, {
        expires: 7,
        secure: true,
        sameSite: 'strict'
      });

      if (response.user && response.user.name) {
        localStorage.setItem('username', response.user.name);
      } else {
        localStorage.setItem('username', email);
      }

      toast.success("Giriş Başarılı");
      await navigate({ to: '/dashboard' });

    } catch (error) {
      console.error("Giriş Hatası:", error);
      const errorMessage = getErrorMessage(error, "Kullanıcı adı veya şifre hatalı.", true);
      toast.error(errorMessage);
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <div className="flex h-screen w-full items-center justify-center bg-gray-100 overflow-hidden">
      <Card className="w-full max-w-md shadow-lg mx-4">
        <CardHeader className="space-y-1">
          <CardTitle className="text-2xl font-bold text-center text-primary">
            Aselsis Mail Sender
          </CardTitle>
          <CardDescription className="text-center">
            Giriş yapmak için e-posta adresinizi kullanın
          </CardDescription>
        </CardHeader>

        <form onSubmit={handleLogin}>
          <CardContent className="grid gap-4">
            <div className="grid gap-2">
              <Label htmlFor="email">E-posta</Label>
              <Input
                id="email"
                type="text"
                placeholder="ornek@sirket.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="password">Şifre</Label>
              <div className="relative">
                <Input
                  id="password"
                  type={showPassword ? "text" : "password"}
                  placeholder="******"
                  className="pr-10"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-2.5 text-gray-400 hover:text-gray-600 focus:outline-none"
                  tabIndex={-1}
                >
                  {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </div>
              <div className="flex justify-end">
                <Link
                  to="/forgot-password"
                  className="text-xs text-blue-600 hover:underline"
                >
                  Şifremi unuttum
                </Link>
              </div>
            </div>
          </CardContent>

          <CardFooter className="flex flex-col gap-4">
            <Button className="w-full" type="submit" disabled={isLoading}>
              {isLoading ? "Giriş Yapılıyor..." : "Giriş Yap"}
            </Button>

            <p className="text-sm text-center text-gray-600">
              Hesabınız yok mu?{" "}
              <Link to="/register" className="text-blue-600 font-semibold hover:underline">
                Hesap oluştur
              </Link>
            </p>
          </CardFooter>
        </form>
      </Card>
    </div>
  )
}