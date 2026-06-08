import { useState, useMemo } from "react"
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query"
import { suppressionService } from "@/services/suppressionService"
import { templateService } from "@/services/templateService"
import { Card, CardContent } from "@/components/ui/card"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import { 
    Loader2, 
    Search, 
    RefreshCw, 
    Trash2, 
    UserX, 
    Filter,
    ChevronDown,
    MailX,
    Clock
} from "lucide-react"
import { toast } from "sonner"
import { getErrorMessage } from "@/utils/errorHandler"
import { ConfirmActionModal } from "@/pages/organization/ConfirmActionModal"
import { useRole } from "@/components/common/RoleContext"

export function SuppressionsPage() {
    const { canEdit } = useRole();
    const formatDate = (dateString: string) => {
        return new Intl.DateTimeFormat('tr-TR', {
            day: 'numeric',
            month: 'long',
            year: 'numeric',
            hour: '2-digit',
            minute: '2-digit'
        }).format(new Date(dateString));
    };
    const queryClient = useQueryClient();
    const [searchTerm, setSearchTerm] = useState("");
    const [selectedTemplateId, setSelectedTemplateId] = useState<string>("all");
    const [suppressionToDelete, setSuppressionToDelete] = useState<string | null>(null);

    // Queries
    const { 
        data: suppressions, 
        isLoading: isSuppressionsLoading, 
        refetch: refetchSuppressions,
        isRefetching: isRefetchingSuppressions
    } = useQuery({
        queryKey: ['suppressions'],
        queryFn: () => suppressionService.getSuppressions(),
    });

    const { 
        data: templates, 
        isLoading: isTemplatesLoading 
    } = useQuery({
        queryKey: ['templates'],
        queryFn: templateService.getTemplates,
    });

    // Mutations
    const deleteMutation = useMutation({
        mutationFn: suppressionService.removeSuppression,
        onSuccess: () => {
            toast.success("Kısıtlama başarıyla kaldırıldı.");
            queryClient.invalidateQueries({ queryKey: ['suppressions'] });
            setSuppressionToDelete(null);
        },
        onError: (error) => {
            const message = getErrorMessage(error, "Kısıtlama kaldırılırken bir hata oluştu.");
            toast.error(message);
        }
    });

    // Filter Logic
    const filteredSuppressions = useMemo(() => {
        if (!suppressions || !Array.isArray(suppressions)) return [];
        return (suppressions as any[]).filter(item => {
            const matchesTemplate = selectedTemplateId === "all" || item.templateId === selectedTemplateId;
            const matchesSearch = item.email.toLowerCase().includes(searchTerm.toLowerCase());
            return matchesTemplate && matchesSearch;
        });
    }, [suppressions, selectedTemplateId, searchTerm]);

    const getTemplateName = (id: string) => {
        const template = templates?.find(t => t.id === id);
        return template ? template.name : "Bilinmeyen Şablon";
    };

    const handleDeleteClick = (id: string) => {
        setSuppressionToDelete(id);
    };

    if (isSuppressionsLoading || isTemplatesLoading) {
        return (
            <div className="flex flex-col items-center justify-center min-h-[400px] gap-4">
                <Loader2 className="h-10 w-10 animate-spin text-primary" />
                <p className="text-slate-500 font-medium">Veriler yükleniyor...</p>
            </div>
        );
    }

    return (
        <div className="p-8 max-w-7xl mx-auto space-y-8 animate-in fade-in duration-500">
            {/* Header section */}
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div className="space-y-1">
                    <div className="flex items-center gap-3">
                        <div className="p-2 bg-red-100 rounded-lg text-red-600">
                            <UserX className="h-6 w-6" />
                        </div>
                        <h1 className="text-3xl font-bold tracking-tight text-slate-900">Engellenenler</h1>
                    </div>
                    <p className="text-slate-500 max-w-2xl">
                        Abonelikten çıkan veya manuel olarak engellenen e-posta adresleri burada listelenir. 
                        Bu listedeki adreslere sistem üzerinden e-posta gönderimi yapılmaz.
                    </p>
                </div>
                <div className="flex items-center gap-2">
                    <Button 
                        variant="outline" 
                        size="sm" 
                        onClick={() => refetchSuppressions()}
                        disabled={isRefetchingSuppressions}
                        className="bg-white"
                    >
                        <RefreshCw className={`h-4 w-4 mr-2 ${isRefetchingSuppressions ? 'animate-spin' : ''}`} />
                        Yenile
                    </Button>
                </div>
            </div>

            {/* Filter Controls */}
            <Card className="border-none shadow-sm bg-slate-50/50">
                <CardContent className="p-4">
                    <div className="flex flex-col md:flex-row gap-4">
                        <div className="relative flex-1">
                            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
                            <Input 
                                placeholder="E-posta adresine göre ara..." 
                                className="pl-10 bg-white border-slate-200"
                                value={searchTerm}
                                onChange={(e) => setSearchTerm(e.target.value)}
                            />
                        </div>
                        <div className="w-full md:w-64 relative">
                            <Filter className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
                            <select 
                                className="w-full pl-10 pr-4 py-2 rounded-md border border-slate-200 bg-white text-sm focus:outline-none focus:ring-2 focus:ring-primary/20 transition-all appearance-none cursor-pointer"
                                value={selectedTemplateId}
                                onChange={(e) => setSelectedTemplateId(e.target.value)}
                            >
                                <option value="all">Tüm Şablonlar</option>
                                {templates?.map(t => (
                                    <option key={t.id} value={t.id}>{t.name}</option>
                                ))}
                            </select>
                            <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400 pointer-events-none" />
                        </div>
                    </div>
                </CardContent>
            </Card>

            {/* Suppressions Table */}
            <Card className="border-slate-200 shadow-sm overflow-hidden">
                <Table>
                    <TableHeader className="bg-slate-50/80">
                        <TableRow>
                            <TableHead className="py-4 px-6 font-semibold text-slate-700">E-posta</TableHead>
                            <TableHead className="py-4 font-semibold text-slate-700">Durum / Sebep</TableHead>
                            <TableHead className="py-4 font-semibold text-slate-700">İlgili Şablon</TableHead>
                            <TableHead className="py-4 font-semibold text-slate-700">Engelleme Tarihi</TableHead>
                            <TableHead className="py-4 px-6 text-right font-semibold text-slate-700">İşlemler</TableHead>
                        </TableRow>
                    </TableHeader>
                    <TableBody>
                        {filteredSuppressions.length === 0 ? (
                            <TableRow>
                                <TableCell colSpan={5} className="py-20 text-center">
                                    <div className="flex flex-col items-center gap-3">
                                        <div className="p-4 bg-slate-100 rounded-full text-slate-400">
                                            <MailX className="h-8 w-8" />
                                        </div>
                                        <div className="space-y-1">
                                            <p className="text-slate-900 font-semibold">Sonuç bulunamadı</p>
                                            <p className="text-slate-500 text-sm">Arama kriterlerinize uyan engellenmiş e-posta adresi bulunmuyor.</p>
                                        </div>
                                    </div>
                                </TableCell>
                            </TableRow>
                        ) : (
                            filteredSuppressions.map((item) => (
                                <TableRow key={item.id} className="hover:bg-slate-50/50 transition-colors border-slate-100 group">
                                    <TableCell className="py-4 px-6 font-medium text-slate-900">{item.email}</TableCell>
                                    <TableCell className="py-4">
                                        <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-red-100 text-red-700 border border-red-200">
                                            {item.reason === "unsubscribed" ? "Abonelikten Çıktı" : item.reason || "Bilinmiyor"}
                                        </span>
                                    </TableCell>
                                    <TableCell className="py-4 text-slate-600 text-sm">
                                        {getTemplateName(item.templateId)}
                                    </TableCell>
                                    <TableCell className="py-4 text-slate-500 text-sm">
                                        <div className="flex items-center gap-2">
                                            <Clock className="h-3.5 w-3.5 text-slate-400" />
                                            {formatDate(item.createdAt)}
                                        </div>
                                    </TableCell>
                                    <TableCell className="py-4 px-6 text-right">
                                        {canEdit && (
                                            <Button 
                                                variant="ghost" 
                                                size="icon"
                                                className="text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors opacity-0 group-hover:opacity-100"
                                                onClick={() => handleDeleteClick(item.id)}
                                            >
                                                <Trash2 className="h-4 w-4" />
                                            </Button>
                                        )}
                                    </TableCell>
                                </TableRow>
                            ))
                        )}
                    </TableBody>
                </Table>
            </Card>

            <ConfirmActionModal
                isOpen={!!suppressionToDelete}
                onClose={() => setSuppressionToDelete(null)}
                onConfirm={() => suppressionToDelete && deleteMutation.mutate(suppressionToDelete)}
                title="Kısıtlamayı Kaldır"
                description={`${(suppressions as any[])?.find(s => s.id === suppressionToDelete)?.email} adresini engellenenler listesinden kaldırmak istediğinize emin misiniz?` || "Bu kısıtlamayı kaldırmak istediğinize emin misiniz?"}
                confirmText="Kaldır"
                isDestructive={true}
                isLoading={deleteMutation.isPending}
            />
        </div>
    );
}
