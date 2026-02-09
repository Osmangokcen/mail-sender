import { useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";


import { CheckCircle2, ArrowLeft, Mail, Loader2, AlertCircle } from "lucide-react";


import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
  CardFooter,
} from "@/components/ui/card";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";


import { authService } from "@/services/authService";


export const Route = createFileRoute("/forgot-password")({
  component: ForgotPasswordPage,
});


const formSchema = z.object({
  email: z.string().email({
    message: "Lütfen geçerli bir e-posta adresi giriniz.",
  }),
});

function ForgotPasswordPage() {
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [apiError, setApiError] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string>("");

  // 2. Form Hook
  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      email: "",
    },
  });

  // 3. Submit İşlemi
  async function onSubmit(values: z.infer<typeof formSchema>) {
    try {
      setApiError(null);

      // Servis çağrısı     
      const response = await authService.forgotPassword({ email: values.email });

      // Gelen başarı mesajını al
      setSuccessMessage(response.data.message);
      
      // Başarılı ekranına geç
      setIsSubmitted(true);
      
    } catch (error: any) {
      console.error("Hata:", error);
      setApiError(error.message || "Bir sorun oluştu.");
    }
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-gray-50 px-4 py-12 sm:px-6 lg:px-8">
      <Card className="w-full max-w-md shadow-lg">
        
        {/* --- BAŞLIK KISMI --- */}
        <CardHeader className="space-y-1 text-center">
          <CardTitle className="text-2xl font-bold tracking-tight">
            {isSubmitted ? "E-posta Gönderildi" : "Şifremi Unuttum"}
          </CardTitle>
          <CardDescription>
            {isSubmitted
              ? "Lütfen e-posta kutunuzu kontrol edin."
              : "Hesabınıza ait e-posta adresini girin, size sıfırlama bağlantısı gönderelim."}
          </CardDescription>
        </CardHeader>

        {/* --- İÇERİK KISMI --- */}
        <CardContent>
          {isSubmitted ? (
            // BAŞARILI DURUM (Success State)
            <div className="flex flex-col items-center gap-6 py-4 animate-in fade-in-50 duration-500">
              <div className="flex h-20 w-20 items-center justify-center rounded-full bg-green-100">
                <CheckCircle2 className="h-10 w-10 text-green-600" />
              </div>
              
              <div className="text-center text-sm text-muted-foreground space-y-2">
                <p>
                  <span className="font-medium text-foreground">{form.getValues("email")}</span> adresine talimatları gönderdik.
                </p>
                {/* Servisten gelen mesajı gösteriyoruz */}
                <p className="text-xs text-gray-400">
                  (Sistem Mesajı: {successMessage})
                </p>
              </div>

              <Button asChild variant="outline" className="w-full mt-2">
                <Link to="/login">Giriş Ekranına Dön</Link>
              </Button>
            </div>
          ) : (
            // FORM DURUMU
            <Form {...form}>
              <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
                
                {/* Hata Mesajı Alanı */}
                {apiError && (
                  <Alert variant="destructive">
                    <AlertCircle className="h-4 w-4" />
                    <AlertTitle>Hata</AlertTitle>
                    <AlertDescription>{apiError}</AlertDescription>
                  </Alert>
                )}

                <FormField
                  control={form.control}
                  name="email"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>E-posta</FormLabel>
                      <FormControl>
                        <div className="relative">
                          <Mail className="absolute left-3 top-2.5 h-4 w-4 text-muted-foreground" />
                          <Input className="pl-9" placeholder="ornek@sirket.com" {...field} />
                        </div>
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <Button 
                  type="submit" 
                  className="w-full" 
                  disabled={form.formState.isSubmitting}
                >
                  {form.formState.isSubmitting ? (
                    <>
                      <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                      Gönderiliyor...
                    </>
                  ) : (
                    "Sıfırlama Linki Gönder"
                  )}
                </Button>
              </form>
            </Form>
          )}
        </CardContent>
        
        {/* --- ALT BİLGİ (Geri Dön Linki) --- */}
        {!isSubmitted && (
          <CardFooter className="flex justify-center border-t p-4">
            <Button asChild variant="link" className="text-sm text-muted-foreground px-0">
              <Link to="/login" className="flex items-center gap-2">
                <ArrowLeft className="h-4 w-4" /> Giriş sayfasına dön
              </Link>
            </Button>
          </CardFooter>
        )}
      </Card>
    </div>
  );
}