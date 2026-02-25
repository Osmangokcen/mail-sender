import { createFileRoute, redirect, useNavigate } from '@tanstack/react-router'
import { z } from 'zod'
import { useState } from 'react'
import { toast } from 'sonner'
import { authService } from "@/services/authService";
import { getErrorMessage } from "@/utils/errorHandler";

const verifySearchSchema = z.object({
  token: z.string().optional(),
})

export const Route = createFileRoute('/_auth/verify-otp')({

  validateSearch: (search) => verifySearchSchema.parse(search),

  beforeLoad: async ({ search }) => {


    if (!search.token) {
      //url de token yoksa
      throw redirect({ to: '/login' })
    }



  },

  component: VerifyOtpComponent,
})

function VerifyOtpComponent() {
  const navigate = useNavigate()
  const { token } = Route.useSearch()
  const [otp, setOtp] = useState('')
  const [isLoading, setIsLoading] = useState(false)

  const handleVerify = async (e: React.FormEvent) => {
    e.preventDefault()
    if (otp.length < 6) return

    if (!token) {
      toast.error("Güvenlik hatası: Token bulunamadı!")
      return
    }

    setIsLoading(true)

    try {

      const result = await authService.verifyOtp(token, otp);

      console.log("OTP Doğrulama Ham Cevabı:", result);

      const responseData = (typeof result === "object" && result !== null && 'data' in result) ? (result as Record<string, unknown>).data : result;

      if (
        result === "error" ||
        result === "invalid_otp" ||
        result === "invalid_token" ||
        responseData === "error" ||
        responseData === "invalid_otp" ||
        responseData === "invalid_token"
      ) {
        throw new Error("Geçersiz veya süresi dolmuş kod/token.");
      }

      toast.success("Kod doğrulandı! Şimdi yeni şifrenizi belirleyin.")

      navigate({
        to: '/reset-password',
        search: { token },
      })
    } catch (error) {
      console.error("OTP Hatası:", error);
      const errorMessage = getErrorMessage(error, "Hatalı OTP kodu girdiniz.");
      toast.error(errorMessage);
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <div className="flex min-h-screen items-center justify-center p-4">
      <div className="w-full max-w-md space-y-6 bg-white p-8 shadow-xl rounded-xl border">
        <div className="text-center space-y-2">
          <h1 className="text-2xl font-bold">Doğrulama Kodu</h1>
          <p className="text-muted-foreground text-sm">E-postadaki 6 haneli kodu girin</p>
        </div>

        <form onSubmit={handleVerify} className="space-y-6">
          <input
            type="text"
            maxLength={6}
            value={otp}
            onChange={(e) => setOtp(e.target.value.replace(/[^0-9]/g, ''))}
            placeholder="000000"
            className="w-full text-center text-4xl tracking-widest font-mono border-b-2 py-2 outline-none focus:border-black transition-all"
          />

          <button
            type="submit"
            disabled={isLoading || otp.length < 6}
            className="w-full bg-black text-white py-3 rounded-lg hover:opacity-90 disabled:opacity-50 transition-all"
          >
            {isLoading ? "Kontrol ediliyor..." : "Onayla ve Devam Et"}
          </button>
        </form>
      </div>
    </div>
  )
}