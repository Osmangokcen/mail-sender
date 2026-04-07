import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { toast } from 'sonner';
import { authService } from '@/services/authService';
import { Loader2, Mail } from 'lucide-react';
import { getErrorMessage } from '@/utils/errorHandler';

export function PasswordSettings() {
    const [isLoading, setIsLoading] = useState(false);
    const [email, setEmail] = useState('');
    const [isFetching, setIsFetching] = useState(true);

    useEffect(() => {
        const fetchProfile = async () => {
            try {
                const account = await authService.getCurrentAccount();
                setEmail(account.email);
            } catch (error) {
                console.error("Profil bilgileri alınamadı:", error);
                toast.error(getErrorMessage(error, "Oturum bilgileri yüklenirken hata oluştu."));
            } finally {
                setIsFetching(false);
            }
        };

        fetchProfile();
    }, []);

    const handleSendResetCode = async () => {
        if (!email) {
            toast.error("Hesabınıza ait e-posta adresi bulunamadı.");
            return;
        }

        setIsLoading(true);
        try {
            await authService.forgotPassword({ email });
            toast.success("Şifre Sıfırlama İstendi", {
                description: `${email} adresine şifre sıfırlama bağlantısı iletildi. (Mail kutunuzu kontrol edin)`
            });
        } catch (error) {
            console.error("Şifre sıfırlama hatası:", error);
            const errorMessage = getErrorMessage(error, "Bağlantı gönderilemedi.");
            toast.error("İşlem Başarısız", {
                description: errorMessage
            });
        } finally {
            setIsLoading(false);
        }
    };

    if (isFetching) {
        return <div className="p-8 text-center text-slate-500">Bilgiler yükleniyor...</div>;
    }

    return (
        <div className="p-6 md:p-8">
            <div className="mb-6">
                <h2 className="text-xl font-bold text-slate-900 tracking-tight">Şifre Değiştir</h2>
            </div>

            <div className="space-y-6 max-w-md">
                <div className="rounded-lg border bg-card text-card-foreground shadow-sm p-6 space-y-6">
                    <div className="flex items-center gap-4">
                        <div className="h-12 w-12 flex items-center justify-center rounded-full bg-primary/10 text-primary">
                            <Mail size={24} />
                        </div>
                        <div>
                            <p className="text-sm font-semibold text-slate-700">Kayıtlı E-posta Adresi</p>
                            <p className="text-base text-slate-900 font-medium">{email}</p>
                        </div>
                    </div>

                    <Button
                        onClick={handleSendResetCode}
                        disabled={isLoading}
                        className="w-full bg-primary hover:bg-primary/90 text-white py-6 text-base shadow-md"
                    >
                        {isLoading ? (
                            <>
                                <Loader2 className="mr-2 h-5 w-5 animate-spin" />
                                Gönderiliyor...
                            </>
                        ) : (
                            "E-postama Sıfırlama Kodu Gönder"
                        )}
                    </Button>
                </div>
            </div>
        </div>
    );
}

