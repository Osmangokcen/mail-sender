import { useEffect, useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Search, X, Loader2, Send, Server, Trash2, CheckCircle2, User, Building2 } from 'lucide-react';
import type { AdminOrganizationDTO, AdminOrganizationDetailDTO } from '@/services/adminService';
import { adminService } from '@/services/adminService';

export function AdminOrganizationsPage() {
    const [organizations, setOrganizations] = useState<AdminOrganizationDTO[]>([]);
    const [loading, setLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState('');
    const [selectedId, setSelectedId] = useState<string | null>(null);
    const [orgDetail, setOrgDetail] = useState<AdminOrganizationDetailDTO | null>(null);
    const [detailLoading, setDetailLoading] = useState(false);

    useEffect(() => {
        const fetchOrganizations = async () => {
            setLoading(true);
            try {
                const data = await adminService.getOrganizations(searchTerm);
                setOrganizations(data);
            } catch (error) {
                console.error("Organizasyonlar yüklenemedi", error);
            } finally {
                setLoading(false);
            }
        };

        const timeoutId = setTimeout(fetchOrganizations, 500);
        return () => clearTimeout(timeoutId);
    }, [searchTerm]);

    const handleOrgClick = async (id: string) => {
        setSelectedId(id);
        setDetailLoading(true);
        setOrgDetail(null);
        try {
            const detail = await adminService.getOrganizationDetail(id);
            setOrgDetail(detail);
        } catch (error) {
            console.error("Organizasyon detayları yüklenemedi", error);
        } finally {
            setDetailLoading(false);
        }
    };

    return (
        <div className="p-8 pb-12 relative h-full">
            <h1 className="text-3xl font-bold text-slate-900 mb-6">Organizasyon Yönetimi</h1>

            <Card className="shadow-sm">
                <CardHeader className="pb-3 border-b border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <CardTitle className="text-base font-semibold text-slate-800">Tüm Organizasyonlar</CardTitle>
                    <div className="relative w-full sm:w-72">
                        <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-slate-400" />
                        <Input
                            type="text"
                            placeholder="Organizasyon adı veya kodu ara..."
                            className="pl-9 bg-slate-50 border-slate-200"
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                        />
                    </div>
                </CardHeader>
                <CardContent className="p-0">
                    {loading ? (
                        <div className="h-64 flex items-center justify-center">
                            <Loader2 className="h-6 w-6 animate-spin text-slate-400" />
                        </div>
                    ) : (
                        <div className="relative w-full overflow-auto">
                            <table className="w-full caption-bottom text-sm">
                                <thead className="[&_tr]:border-b bg-slate-50 border-slate-200">
                                    <tr className="border-b">
                                        <th className="h-12 px-6 text-left align-middle font-medium text-slate-500">Organizasyon Adı</th>
                                        <th className="h-12 px-6 text-left align-middle font-medium text-slate-500">Kod</th>
                                        <th className="h-12 px-6 text-left align-middle font-medium text-slate-500">Admin E-Posta</th>
                                        <th className="h-12 px-6 text-center align-middle font-medium text-slate-500">Servisler</th>
                                        <th className="h-12 px-6 text-right align-middle font-medium text-slate-500">Toplam Gönderim</th>
                                    </tr>
                                </thead>
                                <tbody className="[&_tr:last-child]:border-0 divide-y divide-slate-100">
                                    {organizations.length > 0 ? organizations.map((org) => (
                                        <tr
                                            key={org.id}
                                            onClick={() => handleOrgClick(org.id)}
                                            className="transition-colors hover:bg-slate-50 cursor-pointer group"
                                        >
                                            <td className="p-4 px-6 align-middle font-medium text-slate-900 group-hover:text-primary transition-colors">
                                                {org.name}
                                            </td>
                                            <td className="p-4 px-6 align-middle text-slate-500 font-mono text-xs">
                                                {org.orgCode}
                                            </td>
                                            <td className="p-4 px-6 align-middle text-slate-600">
                                                {org.adminEmail}
                                            </td>
                                            <td className="p-4 px-6 align-middle text-center text-slate-600">
                                                {org.totalServices}
                                            </td>
                                            <td className="p-4 px-6 align-middle text-right font-semibold text-slate-700">
                                                {org.totalSends.toLocaleString()}
                                            </td>
                                        </tr>
                                    )) : (
                                        <tr>
                                            <td colSpan={5} className="h-24 text-center text-slate-500">
                                                Organizasyon bulunamadı.
                                            </td>
                                        </tr>
                                    )}
                                </tbody>
                            </table>
                        </div>
                    )}
                </CardContent>
            </Card>

            {/* Organization Detail Modal */}
            {selectedId && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4 animate-in fade-in duration-200">
                    <div className="w-full max-w-2xl bg-white rounded-lg shadow-xl flex flex-col max-h-[90vh]">
                        <div className="flex items-center justify-between p-6 border-b border-slate-100">
                            <div className="flex items-center gap-3">
                                <div className="bg-primary/10 p-2 rounded-lg">
                                    <Building2 className="h-6 w-6 text-primary" />
                                </div>
                                <div>
                                    <h3 className="text-xl font-bold text-slate-900">{orgDetail?.name || 'Yükleniyor...'}</h3>
                                    <p className="text-sm text-slate-500">{orgDetail?.orgCode}</p>
                                </div>
                            </div>
                            <button
                                onClick={() => setSelectedId(null)}
                                className="p-2 text-slate-400 hover:text-slate-600 hover:bg-slate-100 rounded-full transition-colors"
                            >
                                <X className="h-5 w-5" />
                            </button>
                        </div>

                        <div className="p-6 overflow-y-auto">
                            {detailLoading ? (
                                <div className="h-64 flex items-center justify-center">
                                    <Loader2 className="h-8 w-8 animate-spin text-primary/40" />
                                </div>
                            ) : orgDetail ? (
                                <>
                                    <div className="grid grid-cols-2 gap-4 mb-8">
                                        <div className="bg-blue-50 border border-blue-100 rounded-lg p-4 flex items-center gap-4">
                                            <div className="bg-blue-100 p-3 rounded-full">
                                                <Send className="h-5 w-5 text-blue-600" />
                                            </div>
                                            <div>
                                                <p className="text-sm font-medium text-blue-900">Toplam Gönderim</p>
                                                <p className="text-2xl font-bold text-blue-700">{(orgDetail.totalSends || 0).toLocaleString()}</p>
                                            </div>
                                        </div>
                                        <div className="bg-purple-50 border border-purple-100 rounded-lg p-4 flex items-center gap-4">
                                            <div className="bg-purple-100 p-3 rounded-full">
                                                <Server className="h-5 w-5 text-purple-600" />
                                            </div>
                                            <div>
                                                <p className="text-sm font-medium text-purple-900">Toplam Servis Sayısı</p>
                                                <p className="text-2xl font-bold text-purple-700">{orgDetail.totalServices}</p>
                                            </div>
                                        </div>
                                    </div>

                                    <div className="space-y-8">
                                        {/* Kullanıcı Bazlı Gönderim */}
                                        <div>
                                            <h4 className="text-sm font-bold tracking-wider text-slate-400 uppercase mb-4 flex items-center gap-2">
                                                <User className="h-4 w-4 text-primary" />
                                                Kullanıcı Aktivitesi
                                            </h4>
                                            <div className="space-y-2">
                                                {orgDetail.sendsPerUser && Object.entries(orgDetail.sendsPerUser).length > 0 ?
                                                    Object.entries(orgDetail.sendsPerUser).map(([email, count]) => (
                                                        <div key={email} className="flex items-center justify-between p-3 border border-slate-100 rounded-lg bg-white shadow-sm">
                                                            <div className="font-medium text-slate-800">
                                                                {email}
                                                            </div>
                                                            <div className="text-slate-600 bg-slate-50 px-3 py-1 rounded-md border border-slate-100 text-sm font-semibold">
                                                                {(count || 0).toLocaleString()} gönderim
                                                            </div>
                                                        </div>
                                                    )) : (
                                                        <div className="text-center p-4 text-slate-400 text-sm border border-dashed rounded-lg bg-slate-50/50">
                                                            Kullanıcı kaydı bulunamadı.
                                                        </div>
                                                    )}
                                            </div>
                                        </div>

                                        {/* Aktif Servisler */}
                                        <div>
                                            <h4 className="text-sm font-bold tracking-wider text-slate-400 uppercase mb-4 flex items-center gap-2">
                                                <CheckCircle2 className="h-4 w-4 text-emerald-500" />
                                                Servis Kullanımı
                                            </h4>
                                            <div className="space-y-2">
                                                {orgDetail.sendsPerService && Object.entries(orgDetail.sendsPerService).filter(([_, stats]) => !stats.deleted).length > 0 ?
                                                    Object.entries(orgDetail.sendsPerService).filter(([_, stats]) => !stats.deleted).map(([serviceName, stats]) => (
                                                        <div key={serviceName} className="flex items-center justify-between p-3 border border-slate-100 rounded-lg bg-white shadow-sm hover:border-blue-200 transition-colors">
                                                            <div className="font-medium text-slate-800 flex items-center gap-2">
                                                                <div className="h-2 w-2 rounded-full bg-emerald-500" />
                                                                {serviceName}
                                                            </div>
                                                            <div className="text-slate-600 bg-slate-50 px-3 py-1 rounded-md border border-slate-100 text-sm font-semibold">
                                                                {(stats.count || 0).toLocaleString()} gönderim
                                                            </div>
                                                        </div>
                                                    )) : (
                                                        <div className="text-center p-4 text-slate-400 text-sm border border-dashed rounded-lg bg-slate-50/50">
                                                            Aktif servisi bulunmuyor.
                                                        </div>
                                                    )}
                                            </div>
                                        </div>

                                        {/* Silinmiş Servisler */}
                                        {orgDetail.sendsPerService && Object.entries(orgDetail.sendsPerService).some(([_, stats]) => stats.deleted) && (
                                            <div>
                                                <h4 className="text-sm font-bold tracking-wider text-slate-400 uppercase mb-4 flex items-center gap-2">
                                                    <Trash2 className="h-4 w-4 text-rose-400" />
                                                    Silinmiş Servisler
                                                </h4>
                                                <div className="space-y-2 opacity-80">
                                                    {Object.entries(orgDetail.sendsPerService).filter(([_, stats]) => stats.deleted).map(([serviceName, stats]) => (
                                                        <div key={serviceName} className="flex items-center justify-between p-3 border border-slate-100 rounded-lg bg-slate-50/50">
                                                            <div className="font-medium text-slate-500 flex items-center gap-2">
                                                                <div className="h-2 w-2 rounded-full bg-rose-300" />
                                                                {serviceName}
                                                            </div>
                                                            <div className="text-slate-400 bg-white/50 px-3 py-1 rounded-md border border-slate-100 text-xs font-medium">
                                                                {(stats.count || 0).toLocaleString()} gönderim
                                                            </div>
                                                        </div>
                                                    ))}
                                                </div>
                                            </div>
                                        )}
                                    </div>
                                </>
                            ) : (
                                <div className="text-center p-6 text-red-500">
                                    Detaylar yüklenirken bir hata oluştu.
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}
