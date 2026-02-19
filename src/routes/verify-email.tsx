import { createFileRoute, Link, useSearch } from '@tanstack/react-router'
import { useEffect, useState, useRef } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { CheckCircle2, XCircle, Loader2 } from 'lucide-react'
import { authService } from "@/services/authService"

// URL'den "code" parametresini okumak için
type VerifyEmailSearch = {
  code?: string
}

export const Route = createFileRoute('/verify-email')({
  component: VerifyEmailPage,
  validateSearch: (search: Record<string, unknown>): VerifyEmailSearch => {
    return {
      code: search.code as string,
    }
  },
})

function VerifyEmailPage() {
  const { code } = useSearch({ from: '/verify-email' })
  const [status, setStatus] = useState<'loading' | 'success' | 'error'>('loading')
  const [message, setMessage] = useState('')
  const verifyCalled = useRef(false)

  useEffect(() => {
    if (!code) {
      setStatus('error')
      setMessage('Doğrulama kodu (token) bulunamadı.')
      return
    }

    // React.StrictMode yüzünden 2 kere çalışmasını engellemek için:
    if (verifyCalled.current) return;
    verifyCalled.current = true;

    const verify = async () => {
      try {
        const result = await authService.verifyEmail(code)

        // Backend "already_verified" dönerse hata olarak işaretle
        if (result === 'already_verified' || (typeof result === 'object' && (result as any)?.data === 'already_verified')) {
          setStatus('error')
          setMessage('Bu bağlantı daha önce kullanılmış veya süresi dolmuş.')
        } else {
          setStatus('success')
          setMessage(typeof result === 'string' ? result : 'Hesabınız başarıyla doğrulandı!')
        }
      } catch (error: any) {
        setStatus('error')
        console.error("Doğrulama hatası:", error)

        // Hata mesajını ayrıştırma
        if (error.response?.data?.message) {
          setMessage(error.response.data.message)
        } else if (typeof error.response?.data === 'string') {
          setMessage(error.response.data)
        } else {
          setMessage('Doğrulama sırasında bir hata oluştu.')
        }
      }
    }

    verify()
  }, [code])

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50 p-4 font-sans">
      <Card className="w-full max-w-md shadow-lg border-gray-100 bg-white">
        <CardHeader>
          <CardTitle className="text-2xl font-bold text-center text-gray-800">
            Email Doğrulama
          </CardTitle>
        </CardHeader>
        <CardContent className="flex flex-col items-center gap-6 py-6">

          {status === 'loading' && (
            <>
              <Loader2 className="h-16 w-16 text-blue-600 animate-spin" />
              <p className="text-gray-600 text-center">Doğrulanıyor, lütfen bekleyin...</p>
            </>
          )}

          {status === 'success' && (
            <>
              <CheckCircle2 className="h-16 w-16 text-green-500" />
              <div className="text-center space-y-2">
                <h3 className="text-xl font-semibold text-gray-900">Başarılı!</h3>
                <p className="text-gray-600">{message}</p>
              </div>
              <Button asChild className="w-full mt-4">
                <Link to="/login">Giriş Yap</Link>
              </Button>
            </>
          )}

          {status === 'error' && (
            <>
              <XCircle className="h-16 w-16 text-red-500" />
              <div className="text-center space-y-2">
                <h3 className="text-xl font-semibold text-gray-900">Başarısız</h3>
                <p className="text-gray-600">{message}</p>
              </div>
              <Button asChild variant="outline" className="w-full mt-4">
                <Link to="/login">Giriş Sayfasına Dön</Link>
              </Button>
            </>
          )}

        </CardContent>
      </Card>
    </div>
  )
}
