import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { toast } from 'sonner';
import { settingsService } from '@/services/settingsService';
import { authService } from '@/services/authService';
import { RefreshCw, CheckCircle2, ShieldAlert, Eye, EyeOff } from 'lucide-react';

export function SecuritySettings() {
    const [is2FABeingToggled, setIs2FABeingToggled] = useState(false);
    const [is2FAEnabled, setIs2FAEnabled] = useState(false);

    const [publicKey, setPublicKey] = useState('');
    const [privateKey, setPrivateKey] = useState('');
    const [isKeysLoading, setIsKeysLoading] = useState(true);
    const [isRefreshingKeys, setIsRefreshingKeys] = useState(false);
    const [showPrivateKey, setShowPrivateKey] = useState(false);

    useEffect(() => {
        const fetchSecurityData = async () => {
            setIsKeysLoading(true);
            try {
                const account = await authService.getCurrentAccount();
                setIs2FAEnabled(account.is2faEnabled || false);
                setPublicKey(account.publicKey || '');
                setPrivateKey(account.privateKey || '');
            } catch (error) {
                console.error("Güvenlik bilgileri çekilemedi:", error);
            } finally {
                setIsKeysLoading(false);
            }
        };

        fetchSecurityData();
    }, []);

    const handleToggle2FA = async () => {
        setIs2FABeingToggled(true);
        const newState = !is2FAEnabled;
        try {
            await settingsService.toggle2FA(newState);
            setIs2FAEnabled(newState);
            toast.success(newState ? "İki aşamalı doğrulama etkinleştirildi." : "İki aşamalı doğrulama devre dışı bırakıldı.");
        } catch (error) {
            console.error("2FA ayarı değiştirilirken hata:", error);
            toast.error("İki aşamalı doğrulama ayarı değiştirilirken bir hata oluştu.");
        } finally {
            setIs2FABeingToggled(false);
        }
    };

    const handleRefreshKeys = async () => {
        setIsRefreshingKeys(true);
        try {
            const account = await authService.refreshKeys();
            setPublicKey(account.publicKey || '');
            setPrivateKey(account.privateKey || '');
            setShowPrivateKey(false);
            toast.success("API Anahtarları başarıyla yenilendi.");
        } catch (error) {
            console.error("Anahtarlar yenilenirken hata:", error);
            toast.error("API Anahtarları yenilenirken bir hata oluştu.");
        } finally {
            setIsRefreshingKeys(false);
        }
    };

    return (
        <div className="p-6 md:p-8">
            <div className="mb-8 border-b pb-6">
                <h2 className="text-xl font-bold text-slate-900 tracking-tight flex items-center gap-2">
                    İki Aşamalı Doğrulama (2FA)
                </h2>
                <p className="text-sm text-slate-500 mt-2 mb-4">
                    Hesabınızın güvenliğini artırmak için giriş yaparken cep telefonunuza gelen bir kodu girmenizi gerektiren iki aşamalı doğrulamayı (MFA/OTP) kullanabilirsiniz.
                </p>

                <div className="flex items-center justify-between bg-slate-50 p-4 rounded-lg border border-slate-200">
                    <div className="flex items-center gap-3">
                        {is2FAEnabled ? (
                            <CheckCircle2 className="h-8 w-8 text-green-500" />
                        ) : (
                            <ShieldAlert className="h-8 w-8 text-amber-500" />
                        )}
                        <div>
                            <p className="font-semibold text-slate-800">
                                {is2FAEnabled ? "2FA Etkin" : "2FA Devre Dışı"}
                            </p>
                            <p className="text-sm text-slate-500">
                                {is2FAEnabled
                                    ? "Hesabınız ekstra güvende."
                                    : "Güvenlik için etkinleştirmeniz önerilir."}
                            </p>
                        </div>
                    </div>

                    <Button
                        onClick={handleToggle2FA}
                        disabled={is2FABeingToggled}
                        variant={is2FAEnabled ? "destructive" : "default"}
                        className={is2FAEnabled ? "bg-red-500 hover:bg-red-600 focus:ring-red-500" : "bg-primary hover:bg-primary/90"}
                    >
                        {is2FABeingToggled
                            ? "İşleniyor..."
                            : is2FAEnabled ? "Devre Dışı Bırak" : "Etkinleştir"}
                    </Button>
                </div>
            </div>

            <div>
                <h2 className="text-xl font-bold text-slate-900 tracking-tight">API Anahtarları</h2>


                <div className="space-y-4">
                    <div className="space-y-2">
                        <Label htmlFor="publicKey" className="text-slate-600 font-medium">Public Key</Label>
                        <Input
                            id="publicKey"
                            type="text"
                            readOnly
                            value={isKeysLoading ? "Yükleniyor..." : publicKey || ""}
                            className="bg-white font-mono text-sm max-w-2xl"
                        />
                    </div>

                    <div className="space-y-2">
                        <Label htmlFor="privateKey" className="text-slate-600 font-medium">Private Key</Label>
                        <div className="flex gap-2 max-w-2xl">
                            <div className="relative flex-1">
                                <Input
                                    id="privateKey"
                                    type={showPrivateKey ? "text" : "password"}
                                    readOnly
                                    value={isKeysLoading ? "Yükleniyor..." : privateKey || ""}
                                    className="bg-white font-mono text-sm pr-10"
                                />
                                <button
                                    type="button"
                                    onClick={() => setShowPrivateKey(!showPrivateKey)}
                                    className="absolute inset-y-0 right-0 pr-3 flex items-center text-slate-400 hover:text-slate-600 focus:outline-none"
                                >
                                    {showPrivateKey ? (
                                        <EyeOff className="h-4 w-4" />
                                    ) : (
                                        <Eye className="h-4 w-4" />
                                    )}
                                </button>
                            </div>
                        </div>
                    </div>

                    <div className="pt-2">
                        <Button
                            onClick={handleRefreshKeys}
                            disabled={isRefreshingKeys || isKeysLoading}
                            variant="default"
                            className="bg-indigo-600 hover:bg-indigo-700 text-white shadow-sm"
                        >
                            <RefreshCw className={`mr-2 h-4 w-4 ${isRefreshingKeys ? "animate-spin" : ""}`} />
                            Yeni Key Üret
                        </Button>
                        <p className="mt-2 text-xs text-slate-500 max-w-2xl">
                            Anahtarları yenilediğinizde (Refresh Keys), projelerinizdeki eski anahtarla yapılan tüm istekler geçersiz sayılacak ve kodlarınızda yeni anahtarları kullanmanız gerekecektir.
                        </p>
                    </div>
                </div>
            </div>
        </div>
    );
}
