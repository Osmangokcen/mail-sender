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

export const Route = createFileRoute('/login')({
  component: LoginPage,
})

function LoginPage() {
  const navigate = useNavigate()
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [isLoading, setIsLoading] = useState(false)

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault()
    
    setIsLoading(true)
    console.log("Controller tetiklendi. Veriler:", { username, password });

    try {
      await new Promise((resolve) => setTimeout(resolve, 1000));

      const dummyResponse = {
        success: true,
        token: 'demo-token-123',
        user: { name: 'Osman Gökçen', role: 'Intern' }
      };

      if (dummyResponse.success) {
        localStorage.setItem('token', dummyResponse.token);
        await navigate({ to: '/dashboard' });
      } else {
        throw new Error("Giriş başarısız");
      }

    } catch (error) {
      
      console.error("Hata oluştu:", error);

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
            Giriş yapmak için bilgilerinizi kullanın
          </CardDescription>
        </CardHeader>
        
        <form onSubmit={handleLogin}>
          <CardContent className="grid gap-4">
            <div className="grid gap-2">
              <Label htmlFor="username">Kullanıcı Adı</Label>
              <Input 
                id="username" 
                type="text" 
                placeholder="Kullanıcı adınız" 
                value={username}
                onChange={(e) => setUsername(e.target.value)}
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