import { useEffect, useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Search, X, Loader2, Send, Server, Trash2, CheckCircle2 } from 'lucide-react';
import type { AdminUser, AdminUserDetail } from '@/services/adminService';
import { adminService } from '@/services/adminService';

export function AdminUsersPage() {
    const [users, setUsers] = useState<AdminUser[]>([]);
    const [loading, setLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState('');
    const [selectedUser, setSelectedUser] = useState<AdminUser | null>(null);
    const [userDetail, setUserDetail] = useState<AdminUserDetail | null>(null);
    const [detailLoading, setDetailLoading] = useState(false);

    useEffect(() => {
        const fetchUsers = async () => {
            setLoading(true);
            try {
                const data = await adminService.getUsers(searchTerm);
                setUsers(data);
            } catch (error) {
                console.error("Kullanıcılar yüklenemedi", error);
            } finally {
                setLoading(false);
            }
        };

        const timeoutId = setTimeout(fetchUsers, 500);
        return () => clearTimeout(timeoutId);
    }, [searchTerm]);

    const handleUserClick = async (user: AdminUser) => {
        setSelectedUser(user);
        setDetailLoading(true);
        setUserDetail(null);
        try {
            const detail = await adminService.getUserDetail(user.id);
            setUserDetail(detail);
        } catch (error) {
            console.error("Kullanıcı detayları yüklenemedi", error);
        } finally {
            setDetailLoading(false);
        }
    };

    return (
        <div className="p-8 pb-12 relative h-full">
            <h1 className="text-3xl font-bold text-slate-900 mb-6">Kullanıcı Yönetimi</h1>
            
            <Card className="shadow-sm">
                <CardHeader className="pb-3 border-b border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <CardTitle className="text-base font-semibold text-slate-800">Tüm Kullanıcılar</CardTitle>
                    <div className="relative w-full sm:w-72">
                        <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-slate-400" />
                        <Input
                            type="text"
                            placeholder="İsim veya E-posta ara..."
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
                                        <th className="h-12 px-6 text-left align-middle font-medium text-slate-500">Kullanıcı Adı</th>
                                        <th className="h-12 px-6 text-left align-middle font-medium text-slate-500">E-Posta Adresi</th>
                                    </tr>
                                </thead>
                                <tbody className="[&_tr:last-child]:border-0 divide-y divide-slate-100">
                                    {users.length > 0 ? users.map((user) => (
                                        <tr 
                                            key={user.id} 
                                            onClick={() => handleUserClick(user)}
                                            className="transition-colors hover:bg-slate-50 cursor-pointer group"
                                        >
                                            <td className="p-4 px-6 align-middle font-medium text-slate-900 group-hover:text-primary transition-colors">
                                                {user.firstname} {user.lastname}
                                            </td>
                                            <td className="p-4 px-6 align-middle text-slate-600">
                                                {user.email}
                                            </td>
                                        </tr>
                                    )) : (
                                        <tr>
                                            <td colSpan={2} className="h-24 text-center text-slate-500">
                                                Kullanıcı bulunamadı.
                                            </td>
                                        </tr>
                                    )}
                                </tbody>
                            </table>
                        </div>
                    )}
                </CardContent>
            </Card>

            {/* User Detail Modal */}
            {selectedUser && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4 animate-in fade-in duration-200">
                    <div className="w-full max-w-2xl bg-white rounded-lg shadow-xl flex flex-col max-h-[90vh]">
                        <div className="flex items-center justify-between p-6 border-b border-slate-100">
                            <div>
                                <h3 className="text-xl font-bold text-slate-900">{selectedUser.firstname} {selectedUser.lastname}</h3>
                                <p className="text-sm text-slate-500">{selectedUser.email}</p>
                            </div>
                            <button 
                                onClick={() => setSelectedUser(null)}
                                className="p-2 text-slate-400 hover:text-slate-600 hover:bg-slate-100 rounded-full transition-colors"
                            >
                                <X className="h-5 w-5" />
                            </button>
                        </div>
                        
                        <div className="p-6 overflow-y-auto">
                            {detailLoading ? (
                                <div className="h-48 flex items-center justify-center">
                                    <Loader2 className="h-8 w-8 animate-spin text-primary/40" />
                                </div>
                            ) : userDetail ? (
                                <>
                                    <div className="grid grid-cols-2 gap-4 mb-8">
                                        <div className="bg-blue-50 border border-blue-100 rounded-lg p-4 flex items-center gap-4">
                                            <div className="bg-blue-100 p-3 rounded-full">
                                                <Send className="h-5 w-5 text-blue-600" />
                                            </div>
                                            <div>
                                                <p className="text-sm font-medium text-blue-900">Toplam Gönderim</p>
                                                <p className="text-2xl font-bold text-blue-700">{(userDetail.totalSends || 0).toLocaleString()}</p>
                                            </div>
                                        </div>
                                        <div className="bg-purple-50 border border-purple-100 rounded-lg p-4 flex items-center gap-4">
                                            <div className="bg-purple-100 p-3 rounded-full">
                                                <Server className="h-5 w-5 text-purple-600" />
                                            </div>
                                            <div>
                                                <p className="text-sm font-medium text-purple-900">Toplam Servis Sayısı</p>
                                                <p className="text-2xl font-bold text-purple-700">{userDetail.totalServices}</p>
                                            </div>
                                        </div>
                                    </div>

                                    <div className="space-y-6">
                                        {/* Aktif Servisler */}
                                        <div>
                                            <h4 className="text-sm font-bold tracking-wider text-slate-400 uppercase mb-3 flex items-center gap-2">
                                                <CheckCircle2 className="h-4 w-4 text-emerald-500" />
                                                Aktif Servisler
                                            </h4>
                                            <div className="space-y-2">
                                                {userDetail.sendsPerService && Object.entries(userDetail.sendsPerService).filter(([_, stats]) => !stats.deleted).length > 0 ? 
                                                    Object.entries(userDetail.sendsPerService).filter(([_, stats]) => !stats.deleted).map(([serviceName, stats]) => (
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
                                        {userDetail.sendsPerService && Object.entries(userDetail.sendsPerService).some(([_, stats]) => stats.deleted) && (
                                            <div>
                                                <h4 className="text-sm font-bold tracking-wider text-slate-400 uppercase mb-3 flex items-center gap-2">
                                                    <Trash2 className="h-4 w-4 text-rose-400" />
                                                    Silinmiş Servisler
                                                </h4>
                                                <div className="space-y-2 opacity-80">
                                                    {Object.entries(userDetail.sendsPerService).filter(([_, stats]) => stats.deleted).map(([serviceName, stats]) => (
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
