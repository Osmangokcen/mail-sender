import { useEffect, useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Users, Server, Mail, Calendar, CalendarDays, Activity } from 'lucide-react';
import type { AdminDashboardStats } from '@/services/adminService';
import { adminService } from '@/services/adminService';

export function AdminDashboardPage() {
    const [stats, setStats] = useState<AdminDashboardStats | null>(null);
    const [errorMsg, setErrorMsg] = useState<string | null>(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchStats = async () => {
            try {
                setErrorMsg(null);
                const data = await adminService.getDashboardStats();
                setStats(data);
            } catch (error: any) {
                const detail = error.response?.data?.detail || error.response?.data?.message || error.message || "Bilinmeyen bir hata oluştu";
                setErrorMsg(detail);
            } finally {
                setLoading(false);
            }
        };

        fetchStats();
    }, []);

    if (loading || !stats) {
        return (
            <div className="p-8 pb-12 flex h-full items-center justify-center">
                <div className="text-slate-500 animate-pulse font-medium">Metrikler yükleniyor...</div>
            </div>
        );
    }

    if (errorMsg) {
        return (
            <div className="p-8 pb-12 flex h-full items-center justify-center">
                <div className="bg-red-50 text-red-600 p-6 rounded-lg border border-red-100 max-w-md text-center">
                    <h3 className="font-bold text-lg mb-2">Hata Oluştu</h3>
                    <p className="text-sm opacity-90">{errorMsg}</p>
                    <button 
                        onClick={() => window.location.reload()}
                        className="mt-4 px-4 py-2 bg-red-600 text-white rounded-md text-sm font-medium hover:bg-red-700 transition-colors"
                    >
                        Tekrar Dene
                    </button>
                </div>
            </div>
        );
    }

    return (
        <div className="p-8 pb-12">
            <h1 className="text-3xl font-bold text-slate-900 mb-6">Sistem Gösterge Paneli</h1>
            
            <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3 mb-8">
                {/* Hesap ve Servis İstatistikleri */}
                <Card className="shadow-sm border-t-4 border-t-blue-500">
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium text-slate-600">Toplam Hesap (Kullanıcı)</CardTitle>
                        <Users className="h-4 w-4 text-blue-500 bg-blue-50 rounded-full p-1 box-content" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-3xl font-bold text-slate-900">{(stats.totalAccounts || 0).toLocaleString()}</div>
                    </CardContent>
                </Card>

                <Card className="shadow-sm border-t-4 border-t-purple-500">
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium text-slate-600">Toplam Açılan Servis</CardTitle>
                        <Server className="h-4 w-4 text-purple-500 bg-purple-50 rounded-full p-1 box-content" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-3xl font-bold text-slate-900">{(stats.totalServices || 0).toLocaleString()}</div>
                    </CardContent>
                </Card>
            </div>

            <h2 className="text-xl font-semibold text-slate-800 mb-4 mt-8 flex items-center gap-2">
                <Activity className="h-5 w-5 text-slate-500" />
                Uygulama Genel Gönderim Sayacı
            </h2>
            <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
                <Card className="shadow-sm">
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium text-slate-600 border-b border-slate-100 pb-2 w-full flex justify-between">
                            Günlük Gönderim
                            <Mail className="h-4 w-4 text-slate-400" />
                        </CardTitle>
                    </CardHeader>
                    <CardContent className="pt-2">
                        <div className="text-2xl font-bold text-slate-900">{stats.dailySends.toLocaleString()}</div>
                    </CardContent>
                </Card>

                <Card className="shadow-sm">
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium text-slate-600 border-b border-slate-100 pb-2 w-full flex justify-between">
                            Haftalık Gönderim
                            <CalendarDays className="h-4 w-4 text-slate-400" />
                        </CardTitle>
                    </CardHeader>
                    <CardContent className="pt-2">
                        <div className="text-2xl font-bold text-slate-900">{stats.weeklySends.toLocaleString()}</div>
                    </CardContent>
                </Card>

                <Card className="shadow-sm">
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium text-slate-600 border-b border-slate-100 pb-2 w-full flex justify-between">
                            Aylık Gönderim
                            <Calendar className="h-4 w-4 text-slate-400" />
                        </CardTitle>
                    </CardHeader>
                    <CardContent className="pt-2">
                        <div className="text-2xl font-bold text-slate-900">{stats.monthlySends.toLocaleString()}</div>
                    </CardContent>
                </Card>

                <Card className="shadow-sm bg-slate-50 border-slate-200">
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium text-slate-700 border-b border-slate-200 pb-2 w-full flex justify-between">
                            Yıllık Toplam Gönderim
                            <Activity className="h-4 w-4 text-primary" />
                        </CardTitle>
                    </CardHeader>
                    <CardContent className="pt-2">
                        <div className="text-2xl font-black text-primary">{stats.yearlySends.toLocaleString()}</div>
                    </CardContent>
                </Card>
            </div>
        </div>
    );
}
