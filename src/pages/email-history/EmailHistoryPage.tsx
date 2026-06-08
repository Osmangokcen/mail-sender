import { DataTable } from '@/components/data-table'
import { type ColumnDef, type Row } from '@tanstack/react-table'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Trash2, Search, RefreshCw, ChevronDown } from 'lucide-react'
import { useState, useEffect, useCallback } from 'react'
import { useNavigate } from '@tanstack/react-router'
import { mailService, type MailLogResponse } from '@/services/mailService'
import { mailConfigService, type MailConfigResponse } from '@/services/mailConfigService'
import { toast } from 'sonner'
import { getErrorMessage } from "@/utils/errorHandler"
import { ConfirmActionModal } from '@/pages/organization/ConfirmActionModal'
import { useRole } from '@/components/common/RoleContext'
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'

const getColumns = (
    onDelete: (id: number) => void,
    onResendEdit: (id: number) => void,
    canEdit: boolean
): ColumnDef<MailLogResponse>[] => [
        {
            id: "select",
            header: () => (
                <input
                    type="checkbox"
                    className="form-checkbox h-4 w-4 text-blue-600 rounded border-gray-300 pointer-events-none"
                />
            ),
            cell: () => (
                <input
                    type="checkbox"
                    className="form-checkbox h-4 w-4 text-blue-600 rounded border-gray-300 cursor-pointer"
                />
            ),
            enableSorting: false,
            enableHiding: false,
        },
        {
            accessorKey: "createdAt",
            header: "Oluşturulma",
            cell: ({ row }) => {
                const dateStr = row.getValue("createdAt") as string
                const date = new Date(dateStr)
                const formatted = date.toLocaleString('tr-TR', {
                    day: '2-digit', month: '2-digit', year: 'numeric',
                    hour: '2-digit', minute: '2-digit', second: '2-digit'
                })
                return <div className="text-slate-600 font-medium">{formatted}</div>
            },
        },
        {
            accessorKey: "status",
            header: "Sonuç",
            cell: ({ row }) => {
                const status = row.getValue("status") as string
                let colorClass = "text-slate-500"
                if (status === "OK") colorClass = "text-green-600"
                if (status === "FAILED") colorClass = "text-red-500"
                return (
                    <div className="flex items-center gap-2">
                        <span className={`h-1.5 w-1.5 rounded-full ${status === 'OK' ? 'bg-green-500' : status === 'FAILED' ? 'bg-red-500' : 'bg-slate-400'}`}></span>
                        <span className={colorClass}>{status}</span>
                    </div>
                )
            },
        },
        {
            accessorKey: "serviceName",
            header: "Servis",
            cell: ({ row }) => <div className="text-slate-500">{row.getValue("serviceName") || "--"}</div>,
        },
        {
            accessorKey: "templateName",
            header: "Şablon",
            cell: ({ row }) => <div className="text-slate-500">{row.getValue("templateName") || "--"}</div>,
        },
        {
            id: "resends",
            header: "Yeniden Gönderimler",
            cell: () => <div className="text-slate-500">--</div>,
        },
        {
            id: "actions",
            cell: ({ row }) => {
                const rowData = row.original;
                if (!canEdit) return null;
                return (
                    <div className="flex items-center gap-2 justify-end">
                        <Button
                            variant="outline"
                            size="sm"
                            className="h-8 text-slate-500"
                            onClick={() => onResendEdit(rowData.id)}
                        >
                            Tekrar Gönder
                        </Button>
                        <Button
                            variant="outline"
                            size="sm"
                            className="h-8 w-8 p-0 text-slate-400 hover:text-red-500"
                            onClick={() => onDelete(rowData.id)}
                        >
                            <Trash2 className="h-4 w-4" />
                        </Button>
                    </div>
                )
            },
        },
    ]

const renderHistoryDetails = ({ row }: { row: Row<MailLogResponse> }) => {
    const history = row.original;
    return (
        <div className="p-6 bg-slate-50 border-t border-slate-100 flex flex-col gap-6">
            <div>
                <h3 className="font-semibold text-slate-800 mb-4 text-sm">İstek Detayları (Request details)</h3>
                <div className="grid grid-cols-[200px_1fr] gap-x-4 gap-y-3 text-sm">
                    <span className="text-slate-500 whitespace-nowrap">Geçmiş (History) ID:</span>
                    <span className="text-slate-700 font-mono">{history.id}</span>
                    
                    <span className="text-slate-500 whitespace-nowrap">Hata Açıklaması (Error):</span>
                    <span className="text-slate-700">{history.errorMessage || '--'}</span>
                    
                    <span className="text-slate-500 whitespace-nowrap">Servis Adı (Service):</span>
                    <span className="text-slate-700">{history.serviceName || '--'}</span>
                    
                    <span className="text-slate-500 whitespace-nowrap">Şablon Adı (Template):</span>
                    <span className="text-slate-700">{history.templateName || '--'}</span>
                    
                    <span className="text-slate-500 whitespace-nowrap">Alıcı E-posta (Receiver):</span>
                    <span className="text-slate-700">{history.receiverEmail || '--'}</span>
                    
                    <span className="text-slate-500 whitespace-nowrap">Tarih (Updated):</span>
                    <span className="text-slate-700">{new Date(history.createdAt).toLocaleString('tr-TR', {
                        day: '2-digit', month: '2-digit', year: 'numeric',
                        hour: '2-digit', minute: '2-digit', second: '2-digit'
                    })}</span>
                </div>
            </div>
        </div>
    );
};

export default function EmailHistoryPage() {
    const { canEdit } = useRole();
    const navigate = useNavigate();
    const [data, setData] = useState<MailLogResponse[]>([])
    const [isLoading, setIsLoading] = useState(true)
    const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false)
    const [deletingId, setDeletingId] = useState<number | null>(null)
    const [isDeleting, setIsDeleting] = useState(false)
    const [services, setServices] = useState<MailConfigResponse[]>([])
    const [selectedServiceName, setSelectedServiceName] = useState<string | null>(null)
    const [templateSearchTerm, setTemplateSearchTerm] = useState('')

    useEffect(() => {
        mailConfigService.getMailConfigs().then(res => setServices(res)).catch(console.error);
    }, []);

    const fetchHistory = useCallback(async () => {
        setIsLoading(true);
        try {
            const result = await mailService.getHistory({
                page: 0,
                size: 50,
                serviceName: selectedServiceName === "Tüm servisler" ? undefined : (selectedServiceName || undefined)
                // templateName özelliğini backend'e yollamıyoruz, çünkü backend tam eşleşme arayıp bulamadığında Exception (Şablon bulunamadı) atıyor.
                // Partial (kısmi) arama yapabilmek için frontend tarafında filtreleme yapacağız.
            });
            
            let fetchedData: MailLogResponse[] = [];
            if (result && result.data && Array.isArray(result.data)) {
                fetchedData = result.data;
            } else if (Array.isArray(result)) {
                fetchedData = result;
            }

            // Frontend filtering for templateName (böylece kullanıcı yarım kelime girdiğinde hata fırlamaz)
            if (templateSearchTerm.trim()) {
                const term = templateSearchTerm.trim().toLowerCase();
                fetchedData = fetchedData.filter(log => 
                    log.templateName && log.templateName.toLowerCase().includes(term)
                );
            }

            setData(fetchedData);
        } catch (error) {
            const message = getErrorMessage(error, "Veriler yüklenemedi.");
            toast.error(message);
        } finally {
            setIsLoading(false);
        }
    }, [selectedServiceName, templateSearchTerm]);

    // Dinamik Arama (Debounce) ve Servis Filtresi için Effect
    useEffect(() => {
        const timeoutId = setTimeout(() => {
            fetchHistory();
        }, 500);
        return () => clearTimeout(timeoutId);
    }, [fetchHistory]);

    const handleDeleteClick = (id: number) => {
        setDeletingId(id);
        setIsDeleteModalOpen(true);
    };

    const handleConfirmDelete = async () => {
        if (deletingId === null) return;

        setIsDeleting(true);
        try {
            await mailService.deleteHistory(deletingId);
            toast.success("E-posta geçmiş kaydı başarıyla silindi.");
            fetchHistory();
            setIsDeleteModalOpen(false);
        } catch (error) {
            const message = getErrorMessage(error, "Silme işlemi başarısız oldu.");
            toast.error(message);
        } finally {
            setIsDeleting(false);
            setDeletingId(null);
        }
    };

    const handleResendEdit = (id: number) => {
        navigate({ to: '/email-history/$id/edit', params: { id: String(id) } });
    };

    return (
        <div className="p-6 max-w-7xl mx-auto h-full">
            <h1 className="text-2xl font-bold text-slate-800 tracking-tight mb-6">Email Geçmişi</h1>

            <div className="bg-white border rounded-md shadow-sm mb-4">
                <div className="flex flex-col sm:flex-row items-center justify-between p-2 gap-2 border-b">
                    <div className="flex flex-wrap items-center gap-2 w-full sm:w-auto">
                        <DropdownMenu>
                            <DropdownMenuTrigger asChild>
                                <Button variant="ghost" className="h-8 text-sm font-normal border-r rounded-none px-3">
                                    Tüm geçmiş <ChevronDown className="ml-2 h-4 w-4 text-slate-400" />
                                </Button>
                            </DropdownMenuTrigger>
                            <DropdownMenuContent>
                                <DropdownMenuItem>Tüm geçmiş</DropdownMenuItem>
                                <DropdownMenuItem>Son 7 gün</DropdownMenuItem>
                                <DropdownMenuItem>Son 30 gün</DropdownMenuItem>
                            </DropdownMenuContent>
                        </DropdownMenu>

                        <DropdownMenu>
                            <DropdownMenuTrigger asChild>
                                <Button variant="ghost" className="h-8 text-sm font-normal px-3">
                                    {selectedServiceName || "Tüm servisler"} <ChevronDown className="ml-2 h-4 w-4 text-slate-400" />
                                </Button>
                            </DropdownMenuTrigger>
                            <DropdownMenuContent>
                                <DropdownMenuItem onClick={() => setSelectedServiceName(null)}>
                                    Tüm servisler
                                </DropdownMenuItem>
                                {services.map(service => (
                                    <DropdownMenuItem key={service.id} onClick={() => setSelectedServiceName(service.title)}>
                                        {service.title}
                                    </DropdownMenuItem>
                                ))}
                            </DropdownMenuContent>
                        </DropdownMenu>

                        <div className="flex items-center pl-3 border-l ml-1">
                            <span className="text-sm text-slate-500 mr-2">Şablon ara:</span>
                            <div className="relative">
                                <Input
                                    value={templateSearchTerm}
                                    onChange={(e) => setTemplateSearchTerm(e.target.value)}
                                    onKeyDown={(e) => {
                                        if (e.key === 'Enter') fetchHistory();
                                    }}
                                    placeholder="Şablon adında ara..."
                                    className="h-8 w-[250px] pr-8 text-sm"
                                />
                                <Search 
                                    className="absolute right-2 top-2 h-4 w-4 text-slate-400 cursor-pointer hover:text-slate-800 transition-colors" 
                                    onClick={() => fetchHistory()}
                                />
                            </div>
                        </div>

                        <Button onClick={() => fetchHistory()} variant="ghost" size="icon" className="h-8 w-8 text-slate-500 ml-1">
                            <RefreshCw className={`h-4 w-4 ${isLoading ? 'animate-spin' : ''}`} />
                        </Button>
                    </div>

                    <div className="sm:ml-auto">
                        <Button variant="outline" size="sm" className="h-8 text-slate-400 border-slate-200" disabled>
                            <Trash2 className="mr-2 h-4 w-4" />
                            Sil
                        </Button>
                    </div>
                </div>

                <div className="p-0">
                    {isLoading ? (
                        <div className="p-8 text-center text-slate-500">Yükleniyor...</div>
                    ) : (
                        <DataTable columns={getColumns(handleDeleteClick, handleResendEdit, canEdit)} data={data} renderSubComponent={renderHistoryDetails} />
                    )}
                </div>
            </div>

            <ConfirmActionModal
                isOpen={isDeleteModalOpen}
                onClose={() => !isDeleting && setIsDeleteModalOpen(false)}
                onConfirm={handleConfirmDelete}
                title="Geçmiş Kaydını Sil"
                description="Bu e-posta gönderim kaydını silmek istediğinize emin misiniz? Bu işlem geri alınamaz."
                confirmText="Sil"
                isDestructive={true}
                isLoading={isDeleting}
            />
        </div>
    )
}
