import { useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { ArrowLeft, Mail, Loader2, Eye, EyeOff } from "lucide-react";
import { toast } from "sonner";
import { authService } from "@/services/authService";
import { getErrorMessage } from "@/utils/errorHandler";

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

export const Route = createFileRoute("/_auth/admin-direct-reset")({
  component: AdminDirectResetPage,
});

const formSchema = z.object({
  email: z.string().email({
    message: "Lütfen geçerli bir e-posta adresi giriniz.",
  }),
  password: z.string().min(8, 'Şifre en az 8 karakter olmalıdır'),
  confirmPassword: z.string()
}).refine((data) => data.password === data.confirmPassword, {
  message: "Şifreler eşleşmiyor",
  path: ["confirmPassword"],
});

function AdminDirectResetPage() {
  const [showPassword, setShowPassword] = useState(false);
  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      email: "",
      password: "",
      confirmPassword: "",
    },
  });

  async function onSubmit(values: z.infer<typeof formSchema>) {
    try {
      // Yusuf'un yeni oluşturduğu token-less endpoint kullanılıyor
      await authService.adminDirectReset(values.email, values.password);

      toast.success("Admin Şifresi Başarıyla Değiştirildi", {
        description: "Yeni şifrenizle giriş yapabilirsiniz.",
      });

      form.reset();
    } catch (error) {
      console.error("Şifre değiştirme hatası:", error);
      const errorMessage = getErrorMessage(error, "Şifre değiştirilemedi.");

      toast.error("İşlem Başarısız", {
        description: errorMessage
      });
    }
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-gray-50 px-4 py-12 sm:px-6 lg:px-8 font-sans text-slate-900">
      <Card className="w-full max-w-md shadow-xl border-gray-100 bg-white">
        <CardHeader className="space-y-1 text-center">
          <div className="flex justify-center mb-2">
             <div className="p-2 bg-slate-900 rounded-lg">
                <Mail className="h-6 w-6 text-white" />
             </div>
          </div>
          <CardTitle className="text-2xl font-bold tracking-tight">
            Şifre Sıfırlama
          </CardTitle>
          <CardDescription>
            Admin e-postanızı ve yeni şifrenizi girerek doğrudan güncelleyin.
          </CardDescription>
        </CardHeader>

        <CardContent>
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
              <FormField
                control={form.control}
                name="email"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>E-posta</FormLabel>
                    <FormControl>
                      <div className="relative">
                        <Mail className="absolute left-3 top-2.5 h-4 w-4 text-muted-foreground" />
                        <Input className="pl-9" {...field} />
                      </div>
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="password"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Yeni Şifre</FormLabel>
                    <div className="relative">
                      <FormControl>
                        <Input
                          type={showPassword ? "text" : "password"}
                          className="pr-10"
                          {...field}
                        />
                      </FormControl>
                      <button
                        type="button"
                        onClick={() => setShowPassword(!showPassword)}
                        className="absolute right-3 top-2.5 text-gray-400 hover:text-gray-600 focus:outline-none"
                      >
                        {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                      </button>
                    </div>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="confirmPassword"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Yeni Şifre Tekrar</FormLabel>
                    <div className="relative">
                      <FormControl>
                        <Input
                          type={showPassword ? "text" : "password"}
                          className="pr-10"
                          {...field}
                        />
                      </FormControl>
                    </div>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <Button
                type="submit"
                className="w-full bg-slate-900 hover:bg-slate-800 text-white mt-2 py-6"
                disabled={form.formState.isSubmitting}
              >
                {form.formState.isSubmitting ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Güncelleniyor...
                  </>
                ) : (
                  "Şifreyi Güncelle ve Kaydet"
                )}
              </Button>
            </form>
          </Form>
        </CardContent>

        <CardFooter className="flex justify-center border-t border-slate-50 p-4">
          <Button asChild variant="link" className="text-sm text-slate-500 hover:text-slate-900 px-0">
            <Link to="/admin" className="flex items-center gap-2">
              <ArrowLeft className="h-4 w-4" /> Giriş sayfasına dön
            </Link>
          </Button>
        </CardFooter>
      </Card>
    </div>
  );
}
