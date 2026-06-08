import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { toast } from 'sonner';
import { settingsService } from '@/services/settingsService';

import { mailConfigService } from '@/services/mailConfigService';
import { RefreshCw, CheckCircle2, ShieldAlert, Eye, EyeOff } from 'lucide-react';
import { ConfirmActionModal } from '@/pages/organization/ConfirmActionModal';

export function SecuritySettings() {
    const [is2FABeingToggled, setIs2FABeingToggled] = useState(false);
    const [is2FAEnabled, setIs2FAEnabled] = useState(false);

    const [apiKey, setApiKey] = useState('');
    const [isKeysLoading, setIsKeysLoading] = useState(true);
    const [isRefreshingKeys, setIsRefreshingKeys] = useState(false);
    const [showApiKey, setShowApiKey] = useState(false);
    const [isKeyRefreshModalOpen, setIsKeyRefreshModalOpen] = useState(false);

    useEffect(() => {
        const fetchSecurityData = async () => {
            setIsKeysLoading(true);
            try {
                // Mail config listesinden default servisi bul, bilgi mesajı goster
                const configs = await mailConfigService.getMailConfigs();
                const defaultConfig = configs.find(c => c.default) || configs[0];
                if (defaultConfig?.id) {
                    setApiKey(`— Henüz yenilenmedi. "API Key'i Yenile" butonuna basın. (Servis: ${defaultConfig.title})`);
                } else {
                    setApiKey('— Mail servisi bulunamadı.');
                }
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
            // Default mail config'in API anahtarını yenile → backend yeni key döner
            const configs = await mailConfigService.getMailConfigs();
            const defaultConfig = configs.find(c => c.default) || configs[0];
            if (!defaultConfig?.id) {
                toast.error("Yenilenecek bir mail servisi bulunamadı.");
                return;
            }
            const result = await mailConfigService.refreshApiKey(defaultConfig.id);
            // Backend'den dönen key'i göster — dış entegrasyonlar için kopyalayabilir
            const newKey = typeof result === 'string' ? result : (result as { data?: string })?.data ?? '';
            setApiKey(newKey);
            setShowApiKey(true);
            setIsKeyRefreshModalOpen(false);
            toast.success("API Anahtarı başarıyla yenilendi. Lütfen kopyalayın!");
        } catch (error) {
            console.error("Anahtar yenilenirken hata:", error);
            toast.error("API Anahtarı yenilenirken bir hata oluştu.");
        } finally {
            setIsRefreshingKeys(false);
        }
    };

    const handleCopyKey = () => {
        navigator.clipboard.writeText(apiKey);
        toast.success("API Anahtarı panoya kopyalandı.");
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
                <h2 className="text-xl font-bold text-slate-900 tracking-tight">API Erişimi</h2>
                <p className="text-sm text-slate-500 mt-2 mb-6">
                    Web sitenize gömeceğiniz formlarda veya dış sistemlerle yapacağınız entegrasyonlarda bu anahtarı kullanmalısınız.
                </p>

                <div className="space-y-4">
                    <div className="space-y-2">
                        <Label htmlFor="apiKey" className="text-slate-600 font-medium">API Key</Label>
                        <div className="flex gap-2 max-w-2xl">
                            <div className="relative flex-1">
                                <Input
                                    id="apiKey"
                                    type={showApiKey ? "text" : "password"}
                                    readOnly
                                    value={isKeysLoading ? "Yükleniyor..." : apiKey || ""}
                                    className="bg-white font-mono text-sm pr-10"
                                />
                                <button
                                    type="button"
                                    onClick={() => setShowApiKey(!showApiKey)}
                                    className="absolute inset-y-0 right-0 pr-3 flex items-center text-slate-400 hover:text-slate-600 focus:outline-none"
                                >
                                    {showApiKey ? (
                                        <EyeOff className="h-4 w-4" />
                                    ) : (
                                        <Eye className="h-4 w-4" />
                                    )}
                                </button>
                            </div>
                            <Button variant="outline" onClick={handleCopyKey} disabled={isKeysLoading || !apiKey}>
                                Kopyala
                            </Button>
                        </div>
                    </div>

                    <div className="pt-2">
                        <Button
                            onClick={() => setIsKeyRefreshModalOpen(true)}
                            disabled={isRefreshingKeys || isKeysLoading}
                            variant="default"
                            className="bg-indigo-600 hover:bg-indigo-700 text-white shadow-sm"
                        >
                            <RefreshCw className={`mr-2 h-4 w-4 ${isRefreshingKeys ? "animate-spin" : ""}`} />
                            API Key'i Yenile
                        </Button>
                        <p className="mt-4 text-xs text-slate-500 max-w-2xl bg-amber-50 p-3 rounded-lg border border-amber-100 flex items-start gap-2">
                            <ShieldAlert className="h-4 w-4 text-amber-500 shrink-0 mt-0.5" />
                            <span>
                                <strong>DİKKAT:</strong> API Key'inizi yenilediğinizde, eski anahtarla yapılan tüm entegrasyonlar (web sitenizdeki formlar vb.) anında çalışmayı durduracaktır. Yeni anahtarı kullandığınız tüm yerlerde güncellemeniz gerekir.
                            </span>
                        </p>
                    </div>
                </div>
            </div>

            <ConfirmActionModal
                isOpen={isKeyRefreshModalOpen}
                onClose={() => !isRefreshingKeys && setIsKeyRefreshModalOpen(false)}
                onConfirm={handleRefreshKeys}
                title="API Key'i Yenile"
                description="API Key'inizi yenilemek üzeresiniz. Bu işlem geri alınamaz ve mevcut tüm API entegrasyonlarınızı etkiler. Devam etmek istiyor musunuz?"
                confirmText="Evet, Yenile"
                cancelText="İptal"
                isDestructive={true}
                isLoading={isRefreshingKeys}
            />
        </div>
    );
}
