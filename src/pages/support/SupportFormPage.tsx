import { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { toast } from 'sonner';
import { Loader2, LifeBuoy, Send } from 'lucide-react';
import { mailService } from '@/services/mailService';
import { authService } from '@/services/authService';
import { templateService } from '@/services/templateService';
import { mailConfigService } from '@/services/mailConfigService';


const SUPPORT_TEMPLATE_NAME = "Destek Formu - Admin Bildirimi";

export function SupportFormPage() {
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [formData, setFormData] = useState({
        name: '',
        email: '',
        phone: '',
        reason: ''
    });

    const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };

    // Dinamik olarak ID'leri bulur
    const lookupConfiguration = async () => {
        try {
            // 1. Mail servisini bul (Varsayılan veya ilk olanı seç)
            const configs = await mailConfigService.getMailConfigs();
            if (configs.length === 0) {
                throw new Error("Lütfen önce en az bir 'Email Servisi' (SMTP) ekleyin!");
            }
            const activeConfig = configs.find(c => c.default) || configs[0];
            const serviceId = String(activeConfig.id);

            // 2. Şablonu ismine göre bul
            const templates = await templateService.getTemplates();
            const targetTemplate = templates.find(t => t.name.trim() === SUPPORT_TEMPLATE_NAME.trim());

            if (!targetTemplate) {
                throw new Error(`'${SUPPORT_TEMPLATE_NAME}' isimli şablon bulunamadı. Lütfen şablon isminin doğru olduğundan emin olun.`);
            }

            return { serviceId, templateId: targetTemplate.id };
        } catch (error) {
            throw error;
        }
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();

        if (!formData.name || !formData.email || !formData.reason) {
            toast.error("Lütfen ad, e-posta ve destek konusunu doldurun.");
            return;
        }

        setIsSubmitting(true);
        try {
            // Yapılandırmayı dinamik olarak çözer
            const { serviceId, templateId } = await lookupConfiguration();

            // Public Key / Private Key gibi bilgileri çekiyoruz. Test/Demo amaçlı authService üzerinden
            const me = await authService.getCurrentAccount();

            await mailService.sendMailAselsend({
                service_id: serviceId,
                template_id: templateId,
                user_id: String(me.publicKey || me.id),
                private_key: me.privateKey ? String(me.privateKey) : undefined,
                type: 'SUPPORT',
                template_params: {
                    name: formData.name,
                    email: formData.email, // Geri 'email' yaptık
                    phone: formData.phone || "Belirtilmedi",
                    reason: formData.reason
                }
            });

            toast.success("Destek talebiniz başarıyla alındı. En kısa sürede size dönüş yapacağız.");
            // Formu temizle
            setFormData({
                name: '',
                email: '',
                phone: '',
                reason: ''
            });

        } catch (error: any) {
            console.error("Destek formu hatası:", error);
            toast.error(error.message || "Destek talebi gönderilirken bir hata oluştu.");
        } finally {
            setIsSubmitting(false);
        }
    };

    return (
        <div className="p-6 md:p-8 max-w-4xl mx-auto space-y-6">
            <div className="flex items-center gap-3 mb-2">
                <div className="p-2 bg-indigo-500/10 rounded-lg">
                    <LifeBuoy className="h-6 w-6 text-indigo-500" />
                </div>
                <div>
                    <h1 className="text-3xl font-bold tracking-tight text-slate-900">Destek Formu</h1>
                    <p className="text-slate-500 mt-1">
                        Platformla ilgili yaşadığınız teknik sorunları veya iletişime geçmek istediğiniz konuları aşağıdan bize iletebilirsiniz. Ekibimiz kısa süre içinde belirttiğiniz email adresine dönüş yapacaktır.
                    </p>
                </div>
            </div>

            <Card className="shadow-sm border-slate-200">
                <CardHeader className="bg-slate-50/50 border-b pb-4">
                    <CardTitle className="text-lg">Destek Talebi Oluştur</CardTitle>
                    <CardDescription>Bize nasıl yardımcı olabileceğimizi anlatın</CardDescription>
                </CardHeader>
                <CardContent className="pt-6">
                    <form onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-2 gap-x-6 gap-y-5">

                        <div className="space-y-2">
                            <Label htmlFor="name" className="text-slate-700 font-medium">Ad Soyad <span className="text-red-500">*</span></Label>
                            <Input
                                id="name"
                                name="name"
                                value={formData.name}
                                onChange={handleChange}
                                required
                            />
                        </div>

                        <div className="space-y-2">
                            <Label htmlFor="email" className="text-slate-700 font-medium">E-posta Adresi <span className="text-red-500">*</span></Label>
                            <Input
                                id="email"
                                name="email"
                                type="email"
                                value={formData.email}
                                onChange={handleChange}
                                required
                            />
                        </div>

                        <div className="space-y-2">
                            <Label htmlFor="phone" className="text-slate-700 font-medium">Telefon Numarası</Label>
                            <Input
                                id="phone"
                                name="phone"
                                type="tel"
                                value={formData.phone}
                                onChange={handleChange}
                            />
                        </div>

                        <div className="space-y-2">
                            <Label htmlFor="reason" className="text-slate-700 font-medium">Destek Konusu <span className="text-red-500">*</span></Label>
                            <select
                                id="reason"
                                name="reason"
                                value={formData.reason}
                                onChange={handleChange}
                                required
                                className="flex h-10 w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-sm ring-offset-background transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500"
                            >
                                <option value="">Konu Seçiniz</option>
                                <option value="Teknik Sorun / Hata Bildirimi">Teknik Sorun / Hata Bildirimi</option>
                                <option value="Fatura ve Ödeme">Fatura ve Ödeme</option>
                                <option value="Özellik İsteği">Özellik İsteği</option>
                                <option value="Kullanım Desteği">Kullanım Desteği</option>
                                <option value="Diğer">Diğer</option>
                            </select>
                        </div>

                        <div className="col-span-1 md:col-span-2 pt-2 flex justify-end">
                            <Button
                                type="submit"
                                disabled={isSubmitting}
                                className="bg-indigo-600 hover:bg-indigo-700 text-white w-full sm:w-auto h-11 px-8 button-glow transition-all"
                            >
                                {isSubmitting ? (
                                    <Loader2 className="h-5 w-5 animate-spin mr-2" />
                                ) : (
                                    <Send className="h-4 w-4 mr-2" />
                                )}
                                {isSubmitting ? "Gönderiliyor..." : "Destek Talebini Gönder"}
                            </Button>
                        </div>
                    </form>
                </CardContent>
            </Card>
        </div>
    );
}
