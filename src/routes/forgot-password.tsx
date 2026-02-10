import { useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { ArrowLeft, Mail, Loader2, AlertCircle } from "lucide-react";
// Sonner Toast
import { toast } from "sonner";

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
  const [apiError, setApiError] = useState<string | null>(null);

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      email: "",
    },
  });

  async function onSubmit(values: z.infer<typeof formSchema>) {
    try {
      setApiError(null);
      
      await authService.forgotPassword({ email: values.email });
      
      toast.success("Talimatlar Gönderildi", {
        description: `${values.email} adresine şifre sıfırlama bağlantısı iletildi.`,
      });

      form.reset();

    } catch (error: any) {
      console.error("API Hatası:", error);
      
      const backendMesaji = error.errors?.[0]?.detail;
      
      setApiError(backendMesaji || "Beklenmedik bir sorun oluştu.");
    }
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-gray-50 px-4 py-12 sm:px-6 lg:px-8">
      <Card className="w-full max-w-md shadow-lg">
        
        <CardHeader className="space-y-1 text-center">
          <CardTitle className="text-2xl font-bold tracking-tight">
            Şifremi Unuttum
          </CardTitle>
          <CardDescription>
            Hesabınıza ait e-posta adresini girin, size sıfırlama bağlantısı gönderelim.
          </CardDescription>
        </CardHeader>

        <CardContent>
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
              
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
        </CardContent>
        
        <CardFooter className="flex justify-center border-t p-4">
          <Button asChild variant="link" className="text-sm text-muted-foreground px-0">
            <Link to="/login" className="flex items-center gap-2">
              <ArrowLeft className="h-4 w-4" /> Giriş sayfasına dön
            </Link>
          </Button>
        </CardFooter>
      </Card>
    </div>
  );
}