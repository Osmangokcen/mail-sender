import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { toast } from 'sonner';
import { getErrorMessage } from "@/utils/errorHandler";
import { settingsService } from '@/services/settingsService';
import { authService } from '@/services/authService';
import { useAuth } from '@/components/common/AuthContext';

export function ProfileSettings() {
    const { updateUser } = useAuth();
    const [isLoading, setIsLoading] = useState(false);
    const [isFetching, setIsFetching] = useState(true);
    const [form, setForm] = useState({ firstName: '', lastName: '' });
    const [email, setEmail] = useState('');
    const [role, setRole] = useState('');

    useEffect(() => {
        const fetchProfile = async () => {
            try {
                const account = await authService.getCurrentAccount();

                setEmail(account.email);
                setRole(account.role);

                // Backend artık firstName ve lastName olarak ayrı dönüyor
                setForm({
                    firstName: account.firstName || '',
                    lastName: account.lastName || '',
                });
            } catch (error) {
                console.error("Profil bilgileri alınamadı:", error);
                toast.error(getErrorMessage(error, "Profil bilgileri yüklenirken hata oluştu."));
            } finally {
                setIsFetching(false);
            }
        };

        fetchProfile();
    }, []);

    const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        setForm({ ...form, [e.target.name]: e.target.value });
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();

        if (!form.firstName.trim() || !form.lastName.trim()) {
            toast.error("Lütfen ad ve soyad alanlarını doldurun.");
            return;
        }

        setIsLoading(true);
        try {
            await settingsService.updateProfile({
                firstName: form.firstName,
                lastName: form.lastName
            });

            // AuthContext üzerinden global state'i ve dolayısıyla Header'daki ismi güncelle
            updateUser({
                firstName: form.firstName,
                lastName: form.lastName
            });

            toast.success("Profil bilgileriniz başarıyla güncellendi.");
        } catch (error) {
            console.error("Profil güncellenirken hata:", error);
            toast.error(getErrorMessage(error, "Profil güncellenirken bir hata oluştu."));
        } finally {
            setIsLoading(false);
        }
    };

    if (isFetching) {
        return <div className="p-8 text-center text-slate-500">Profil bilgileri yükleniyor...</div>;
    }

    return (
        <div className="p-6 md:p-8">
            <div className="mb-6">
                <h2 className="text-xl font-bold text-slate-900 tracking-tight">Profil Bilgileri</h2>
                <p className="text-sm text-slate-500 mt-1">Kişisel bilgilerinizi buradan güncelleyebilirsiniz.</p>
            </div>

            <form onSubmit={handleSubmit} className="space-y-6">
                <div className="grid gap-4 sm:grid-cols-2">
                    <div className="space-y-2">
                        <Label htmlFor="firstName">Adınız</Label>
                        <Input
                            id="firstName"
                            name="firstName"
                            value={form.firstName}
                            onChange={handleChange}
                        />
                    </div>
                    <div className="space-y-2">
                        <Label htmlFor="lastName">Soyadınız</Label>
                        <Input
                            id="lastName"
                            name="lastName"
                            value={form.lastName}
                            onChange={handleChange}
                        />
                    </div>
                </div>

                <div className="space-y-2">
                    <Label htmlFor="email">E-posta Adresi (Değiştirilemez)</Label>
                    <Input
                        id="email"
                        type="email"
                        value={email}
                        readOnly
                        className="bg-slate-50 text-slate-500"
                    />
                </div>

                <div className="space-y-2">
                    <Label htmlFor="role">Hesap Rolü</Label>
                    <Input
                        id="role"
                        value={role}
                        readOnly
                        className="bg-slate-50 text-slate-500 uppercase font-semibold text-xs"
                    />
                </div>

                <div className="flex justify-end pt-4 border-t border-slate-100">
                    <Button type="submit" disabled={isLoading} className="bg-primary hover:bg-primary/90 text-white min-w-[120px]">
                        {isLoading ? "Kaydediliyor..." : "Kaydet"}
                    </Button>
                </div>
            </form>
        </div>
    );
}
