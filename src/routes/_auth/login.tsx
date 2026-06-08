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
import { type AxiosError } from 'axios'
import { authService } from "@/services/authService";
import { toast } from "sonner";
import { getErrorMessage } from "@/utils/errorHandler";
import { useAuth } from '@/components/common/AuthContext';

export const Route = createFileRoute('/_auth/login')({
  component: LoginPage,
})

function LoginPage() {
  const navigate = useNavigate()
  const { login } = useAuth()

  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [isLoading, setIsLoading] = useState(false)

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!email.trim() || !password.trim()) {
      toast.error("E-posta ve şifre alanları boş bırakılamaz.");
      return;
    }

    setIsLoading(true);

    try {
      const response = await authService.login({ email, password });

      const finalToken = response.token;

      if (typeof finalToken !== 'string' || finalToken.trim() === '') {
        console.error("KRİTİK HATA: Sunucudan alınan token geçersiz veya undefined! (Gelen Yanıt:", response, ")");
        toast.error("Giriş başarısız oldu: Sunucudan token okunamadı.");
        setIsLoading(false);
        return;
      }

      const userObj = response.user;
      if (userObj && userObj.name) {
        const nameParts = userObj.name.split(' ');
        const firstName = nameParts[0] || '';
        const lastName = nameParts.slice(1).join(' ') || '';

        login(finalToken, {
          firstName,
          lastName,
          email: email,
          role: userObj.role
        });
      } else {
        // Login yanıtında isim yoksa, profil endpoint'inden çek
        try {
          const account = await authService.getCurrentAccount(finalToken);
          login(finalToken, {
            firstName: account.firstName,
            lastName: account.lastName || '',
            email: account.email,
            role: account.role
          });
        } catch {
          login(finalToken, {
            firstName: email,
            lastName: '',
            email: email
          });
        }
      }

      toast.success("Giriş Başarılı");
      await navigate({ to: '/organization-select' });

    } catch (error: unknown) {
      // validation suppression'ı kapattık ki backend'den gelen "disabled" hatasını okuyabilelim
      let errorMessage = getErrorMessage(error, "Kullanıcı adı veya şifre hatalı.", false);
      
      // Gelen metinde hesabın onaysız olduğuna dair anahtar kelimeler varsa daha net bir Türkçeye çevir
      const errStr = (errorMessage + JSON.stringify((error as AxiosError)?.response?.data || {})).toLowerCase();
      
      if (
        errStr.includes("disabled") || 
        errStr.includes("verify") || 
        errStr.includes("not enabled") || 
        errStr.includes("onaylanma") ||
        errStr.includes("inactive")
      ) {
        errorMessage = "Hesabınız henüz onaylanmamış! Lütfen e-postanıza gönderilen onay linkine veya koduna tıklayarak hesabınızı doğrulayın.";
      } else if (errStr.includes("bad credentials")) {
        errorMessage = "Kullanıcı adı veya şifre hatalı.";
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
          <Link to="/" className="flex justify-center mb-2 cursor-pointer transition-opacity hover:opacity-80">
            <img src="/logo.png" alt="Aselsis Logo" className="h-16 w-16 object-contain" />
          </Link>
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