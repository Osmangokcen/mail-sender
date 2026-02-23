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
import { authService } from "@/services/authService";
import { toast } from "sonner";
import Cookies from 'js-cookie';

export const Route = createFileRoute('/login')({
  component: LoginPage,
})

function LoginPage() {
  const navigate = useNavigate()

  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [isLoading, setIsLoading] = useState(false)

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault()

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

    } catch (error: any) {
      console.error("Giriş Hatası:", error);

      let errorMessage = "Giriş başarısız.";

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
                type="email"
                placeholder="ornek@sirket.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="password">Şifre</Label>
              <Input
                id="password"
                type="password"
                placeholder="******"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
              />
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