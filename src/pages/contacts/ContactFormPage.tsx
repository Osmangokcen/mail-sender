import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { toast } from 'sonner';
import { contactService } from '@/services/contactService';
import { Label } from '@/components/ui/label';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Mail, Send, User, MessageSquare } from 'lucide-react';
import { getErrorMessage } from '@/utils/errorHandler';

const formSchema = z.object({
    name: z.string().min(2, 'Lütfen geçerli bir isim giriniz'),
    email: z.string().email('Geçerli bir e-posta adresi giriniz'),
    category: z.enum(['Genel Başvuru', 'Destek Talebi', 'Geri Bildirim'] as const, { message: "Lütfen bir konu seçiniz" }),
});

type FormValues = z.infer<typeof formSchema>;

export function ContactFormPage() {
    const [isSubmitting, setIsSubmitting] = useState(false);

    const {
        register,
        handleSubmit,
        reset,
        formState: { errors },
    } = useForm<FormValues>({
        resolver: zodResolver(formSchema),
        defaultValues: {
            name: '',
            email: '',
            category: 'Genel Başvuru',
        },
    });

    const onSubmit = async (data: FormValues) => {
        setIsSubmitting(true);
        try {
            await contactService.submitContactForm({
                apiKey: import.meta.env.VITE_API_KEY || "YOUR_API_KEY",
                templateId: import.meta.env.VITE_DEMO_TEMPLATE_ID || "DEFAULT_TEMPLATE_ID", // Müşterinin (developer) sistemindeki şablon ID'si
                variables: {
                    name: data.name,
                    email: data.email,
                    category: data.category
                }
            });
            toast.success("Bilgilerinizi aldık, size otomatik bir yanıt e-postası gönderilecek.");
            reset();
        } catch (error: unknown) {
            console.error('API fetch failed:', error);
            const errorMessage = getErrorMessage(error, "Form gönderilirken bir hata oluştu. Lütfen tekrar deneyin.");
            toast.error(errorMessage);
        } finally {
            setIsSubmitting(false);
        }
    };

    return (
        <div className="min-h-screen bg-slate-50 dark:bg-slate-950 flex flex-col justify-center py-12 sm:px-6 lg:px-8 relative overflow-hidden">
            {/* Background decorations */}
            <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] rounded-full bg-primary/10 blur-[120px] pointer-events-none" />
            <div className="absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] rounded-full bg-blue-500/10 blur-[120px] pointer-events-none" />

            <div className="sm:mx-auto sm:w-full sm:max-w-md relative z-10">
                <div className="flex justify-center flex-col items-center">
                    <div className="bg-primary/10 p-4 rounded-2xl mb-4">
                        <MessageSquare className="w-10 h-10 text-primary" />
                    </div>
                    <h2 className="mt-2 text-center text-3xl font-extrabold text-slate-900 dark:text-white">
                        İletişim Formu
                    </h2>
                    <p className="mt-2 text-center text-sm text-slate-600 dark:text-slate-400">
                        Sorularınız ve geri bildirimleriniz için bize ulaşın.
                    </p>
                </div>
            </div>

            <div className="mt-8 sm:mx-auto sm:w-full sm:max-w-md relative z-10">
                <div className="bg-white dark:bg-slate-900 py-8 px-4 shadow-xl shadow-slate-200/50 dark:shadow-none sm:rounded-2xl sm:px-10 border border-slate-100 dark:border-slate-800">
                    <form className="space-y-6" onSubmit={handleSubmit(onSubmit)}>
                        <div>
                            <Label htmlFor="name">İsim</Label>
                            <div className="mt-1 relative">
                                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                                    <User className="h-5 w-5 text-slate-400" />
                                </div>
                                <Input
                                    id="name"
                                    type="text"
                                    className="pl-10"
                                    placeholder="Adınız Soyadınız"
                                    {...register('name')}
                                />
                            </div>
                            {errors.name && (
                                <p className="mt-2 text-sm text-red-600 dark:text-red-400">
                                    {errors.name.message}
                                </p>
                            )}
                        </div>

                        <div>
                            <Label htmlFor="email">E-posta</Label>
                            <div className="mt-1 relative">
                                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                                    <Mail className="h-5 w-5 text-slate-400" />
                                </div>
                                <Input
                                    id="email"
                                    type="email"
                                    className="pl-10"
                                    placeholder="ornek@sirket.com"
                                    {...register('email')}
                                />
                            </div>
                            {errors.email && (
                                <p className="mt-2 text-sm text-red-600 dark:text-red-400">
                                    {errors.email.message}
                                </p>
                            )}
                        </div>

                        <div>
                            <Label htmlFor="category">Başvuru Kategorisi</Label>
                            <div className="mt-1">
                                <select
                                    id="category"
                                    className="flex h-10 w-full rounded-md border border-slate-200 bg-white px-3 py-2 text-sm ring-offset-white file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-slate-500 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50 dark:border-slate-800 dark:bg-slate-950 dark:ring-offset-slate-950 dark:placeholder:text-slate-400 dark:focus-visible:ring-slate-300"
                                    {...register('category')}
                                >
                                    <option value="Genel Başvuru">Genel Başvuru</option>
                                    <option value="Destek Talebi">Destek Talebi</option>
                                    <option value="Geri Bildirim">Geri Bildirim</option>
                                </select>
                            </div>
                            {errors.category && (
                                <p className="mt-2 text-sm text-red-600 dark:text-red-400">
                                    {errors.category.message}
                                </p>
                            )}
                        </div>

                        <div>
                            <Button
                                type="submit"
                                className="w-full flex justify-center py-2.5"
                                disabled={isSubmitting}
                            >
                                {isSubmitting ? (
                                    <div className="w-5 h-5 border-2 border-white/20 border-t-white rounded-full animate-spin" />
                                ) : (
                                    <>
                                        <Send className="w-4 h-4 mr-2" />
                                        Gönder
                                    </>
                                )}
                            </Button>
                        </div>
                    </form>
                </div>
            </div>
        </div>
    );
}
