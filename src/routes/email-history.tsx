import { createFileRoute, redirect } from '@tanstack/react-router'
import Cookies from 'js-cookie'
import { DashboardLayout } from '@/components/layout/dashboard-layout'
import { DataTable } from '@/components/data-table'
import { type ColumnDef } from '@tanstack/react-table'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Trash2, Search, RefreshCw, ChevronDown } from 'lucide-react'
import { useState, useEffect, useCallback } from 'react'
import { mailService } from '@/services/mailService'
import { toast } from 'sonner'
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'

export const Route = createFileRoute('/email-history')({
    beforeLoad: async () => {
        const token = Cookies.get('token');
        if (!token) {
            throw redirect({
                to: '/login',
            });
        }
    },
    component: EmailHistoryPage,
})

export interface MailLogResponse {
    id: number
    createdAt: string
    status: string
    serviceName: string
    templateName: string
    receiverEmail: string
    errorMessage?: string
}

export const columns: ColumnDef<MailLogResponse>[] = [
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
        cell: () => {
            return (
                <div className="flex items-center gap-2 justify-end">
                    <Button variant="outline" size="sm" className="h-8 text-slate-500">Tekrar Gönder</Button>
                    <Button variant="outline" size="sm" className="h-8 w-8 p-0 text-slate-400 hover:text-red-500">
                        <Trash2 className="h-4 w-4" />
                    </Button>
                </div>
            )
        },
    },
]

function EmailHistoryPage() {
    const [data, setData] = useState<MailLogResponse[]>([])
    const [isLoading, setIsLoading] = useState(true)

    const fetchHistory = useCallback(async () => {
        setIsLoading(true);
        try {
            const result = await mailService.getHistory({
                page: 0,
                size: 50,
            });
            setData(result.content || []);
        } catch (error) {
            console.error("Geçmiş verileri alınırken hata oluştu:", error);
            toast.error("Veriler yüklenemedi. Lütfen daha sonra tekrar deneyin.");
        } finally {
            setIsLoading(false);
        }
    }, []);

    useEffect(() => {
        fetchHistory();
    }, [fetchHistory])

    return (
        <DashboardLayout>
            <div className="p-6 max-w-7xl mx-auto">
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
                                    <Button variant="ghost" className="h-8 text-sm font-normal border-r rounded-none px-3">
                                        Tüm şablonlar <ChevronDown className="ml-2 h-4 w-4 text-slate-400" />
                                    </Button>
                                </DropdownMenuTrigger>
                                <DropdownMenuContent>
                                    <DropdownMenuItem>Tüm şablonlar</DropdownMenuItem>
                                </DropdownMenuContent>
                            </DropdownMenu>

                            <DropdownMenu>
                                <DropdownMenuTrigger asChild>
                                    <Button variant="ghost" className="h-8 text-sm font-normal px-3">
                                        Tüm servisler <ChevronDown className="ml-2 h-4 w-4 text-slate-400" />
                                    </Button>
                                </DropdownMenuTrigger>
                                <DropdownMenuContent>
                                    <DropdownMenuItem>Tüm servisler</DropdownMenuItem>
                                </DropdownMenuContent>
                            </DropdownMenu>

                            <div className="flex items-center pl-3 border-l ml-1">
                                <span className="text-sm text-slate-500 mr-2">İçerir:</span>
                                <div className="relative">
                                    <Input
                                        placeholder="Şablon parametrelerinde ara"
                                        className="h-8 w-[250px] pr-8 text-sm"
                                    />
                                    <Search className="absolute right-2 top-2 h-4 w-4 text-slate-400" />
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
                            <DataTable columns={columns} data={data} />
                        )}
                    </div>
                </div>
            </div>
        </DashboardLayout>
    )
}
