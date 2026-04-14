import { useState, type ChangeEvent, type FormEvent } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { ShieldCheck, Loader2, Eye, EyeOff } from 'lucide-react';
import { adminService } from '@/services/adminService';

export function AdminSecurityPage() {
    const [loading, setLoading] = useState(false);
    const [success, setSuccess] = useState(false);
    
    const [passwords, setPasswords] = useState({
        oldPassword: '',
        newPassword: '',
        confirmPassword: ''
    });

    const [showPasswords, setShowPasswords] = useState({
        old: false,
        new: false,
        confirm: false
    });

    const [error, setError] = useState('');

    const handleChange = (e: ChangeEvent<HTMLInputElement>) => {
        setPasswords(prev => ({ ...prev, [e.target.id]: e.target.value }));
        setError('');
        setSuccess(false);
    };

    const toggleVisibility = (field: 'old' | 'new' | 'confirm') => {
        setShowPasswords(prev => ({ ...prev, [field]: !prev[field] }));
    };

    const handleSubmit = async (e: FormEvent) => {
        e.preventDefault();
        
        if (passwords.newPassword !== passwords.confirmPassword) {
            setError('Yeni şifreler eşleşmiyor.');
            return;
        }

        if (passwords.newPassword.length < 6) {
            setError('Yeni şifre en az 6 karakter olmalıdır.');
            return;
        }

        setLoading(true);
        setError('');

        try {
            await adminService.changePassword({
                oldPassword: passwords.oldPassword,
                newPassword: passwords.newPassword,
                confirmNewPassword: passwords.confirmPassword
            });
            setSuccess(true);
            setPasswords({ oldPassword: '', newPassword: '', confirmPassword: '' });
        } catch (err: any) {
            console.error("Change password error:", err);
            setError(err.response?.data?.message || 'Şifre değiştirilemedi. Mevcut şifrenizi kontrol edin.');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="p-8 pb-12 h-full">
            <h1 className="text-3xl font-bold text-slate-900 mb-6">Güvenlik ve Ayarlar</h1>

            <div className="max-w-2xl">
                <Card className="shadow-sm">
                    <CardHeader className="border-b border-slate-100 bg-slate-50/50">
                        <div className="flex items-center gap-3">
                            <div className="bg-primary/10 p-2 rounded-lg">
                                <ShieldCheck className="h-5 w-5 text-primary" />
                            </div>
                            <div>
                                <CardTitle className="text-lg">Şifre Değiştir</CardTitle>
                                <CardDescription>Admin hesabı giriş şifrenizi buradan değiştirebilirsiniz.</CardDescription>
                            </div>
                        </div>
                    </CardHeader>
                    <form onSubmit={handleSubmit}>
                        <CardContent className="space-y-4 pt-6">
                            {error && (
                                <div className="bg-red-50 text-red-600 p-3 rounded-md text-sm border border-red-100">
                                    {error}
                                </div>
                            )}
                            
                            {success && (
                                <div className="bg-green-50 text-green-700 p-3 rounded-md text-sm border border-green-200">
                                    Şifreniz başarıyla güncellendi.
                                </div>
                            )}

                            <div className="space-y-2">
                                <Label htmlFor="oldPassword">Eski Şifre</Label>
                                <div className="relative">
                                    <Input 
                                        id="oldPassword" 
                                        type={showPasswords.old ? "text" : "password"} 
                                        required 
                                        value={passwords.oldPassword}
                                        onChange={handleChange}
                                        className="pr-10"
                                    />
                                    <button
                                        type="button"
                                        onClick={() => toggleVisibility('old')}
                                        className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 transition-colors"
                                    >
                                        {showPasswords.old ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                                    </button>
                                </div>
                            </div>
                            
                            <div className="space-y-2">
                                <Label htmlFor="newPassword">Yeni Şifre</Label>
                                <div className="relative">
                                    <Input 
                                        id="newPassword" 
                                        type={showPasswords.new ? "text" : "password"} 
                                        required 
                                        value={passwords.newPassword}
                                        onChange={handleChange}
                                        className="pr-10"
                                    />
                                    <button
                                        type="button"
                                        onClick={() => toggleVisibility('new')}
                                        className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 transition-colors"
                                    >
                                        {showPasswords.new ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                                    </button>
                                </div>
                            </div>

                            <div className="space-y-2">
                                <Label htmlFor="confirmPassword">Yeni Şifre (Tekrar)</Label>
                                <div className="relative">
                                    <Input 
                                        id="confirmPassword" 
                                        type={showPasswords.confirm ? "text" : "password"} 
                                        required 
                                        value={passwords.confirmPassword}
                                        onChange={handleChange}
                                        className="pr-10"
                                    />
                                    <button
                                        type="button"
                                        onClick={() => toggleVisibility('confirm')}
                                        className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 transition-colors"
                                    >
                                        {showPasswords.confirm ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                                    </button>
                                </div>
                            </div>
                        </CardContent>
                        <CardFooter className="border-t border-slate-100 pt-6">
                            <Button type="submit" disabled={loading}>
                                {loading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                                Şifreyi Güncelle
                            </Button>
                        </CardFooter>
                    </form>
                </Card>
            </div>
        </div>
    );
}
