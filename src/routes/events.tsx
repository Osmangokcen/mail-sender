import { createFileRoute, redirect } from '@tanstack/react-router'
import Cookies from 'js-cookie'
import { DashboardLayout } from '@/components/layout/dashboard-layout'
import { DataTable } from '@/components/data-table'
import { type ColumnDef } from '@tanstack/react-table'
import { Button } from '@/components/ui/button'
import { RefreshCw, ChevronDown } from 'lucide-react'
import { useState, useEffect, useCallback } from 'react'
import { mailService } from '@/services/mailService'
import { toast } from 'sonner'
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'

export const Route = createFileRoute('/events')({
    beforeLoad: async () => {
        const token = Cookies.get('token');
        if (!token) {
            throw redirect({
                to: '/login',
            });
        }
    },
    component: EventsPage,
})

export interface EventLog {
    id: number
    createdAt: string
    apiEndpoint: string
    statusCode: number
    responseMessage: string
}

export const columns: ColumnDef<EventLog>[] = [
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
            return <div className="text-slate-600 font-medium pl-4">{formatted}</div>
        },
    },
    {
        accessorKey: "apiEndpoint",
        header: "API",
        cell: ({ row }) => <div className="text-slate-500 font-mono text-sm">{row.getValue("apiEndpoint")}</div>,
    },
    {
        accessorKey: "statusCode",
        header: "Durum",
        cell: ({ row }) => {
            const status = row.getValue("statusCode") as number
            let colorClass = "text-slate-500"
            if (status >= 200 && status < 300) colorClass = "text-green-600"
            if (status >= 400) colorClass = "text-red-500"
            return (
                <div className="flex items-center gap-2">
                    <span className={`h-1.5 w-1.5 rounded-full ${status >= 200 && status < 300 ? 'bg-green-500' : status >= 400 ? 'bg-red-500' : 'bg-slate-400'}`}></span>
                    <span className={colorClass}>{status}</span>
                </div>
            )
        },
    },
    {
        accessorKey: "responseMessage",
        header: "Yanıt",
        cell: ({ row }) => <div className="text-slate-600">{row.getValue("responseMessage")}</div>,
    },
]

function EventsPage() {
    const [data, setData] = useState<EventLog[]>([])
    const [isLoading, setIsLoading] = useState(true)

    const fetchEvents = useCallback(async () => {
        setIsLoading(true);
        try {
            const result = await mailService.getEvents({
                page: 0,
                size: 50,
            });
            setData((result.content as any) || []);
        } catch (error) {
            console.error("Olay verileri alınırken hata oluştu:", error);
            toast.error("Olaylar yüklenemedi.");
        } finally {
            setIsLoading(false);
        }
    }, []);

    useEffect(() => {
        fetchEvents();
    }, [fetchEvents])

    return (
        <DashboardLayout>
            <div className="p-6 max-w-7xl mx-auto">
                <h1 className="text-2xl font-bold text-slate-800 tracking-tight mb-6">Olaylar</h1>

                <div className="bg-white border rounded-md shadow-sm mb-4">
                    <div className="flex items-center p-2 gap-2 border-b">
                        <DropdownMenu>
                            <DropdownMenuTrigger asChild>
                                <Button variant="ghost" className="h-8 text-sm font-normal border-r rounded-none px-4">
                                    Tüm olaylar <ChevronDown className="ml-2 h-4 w-4 text-slate-400" />
                                </Button>
                            </DropdownMenuTrigger>
                            <DropdownMenuContent>
                                <DropdownMenuItem>Tüm olaylar</DropdownMenuItem>
                                <DropdownMenuItem>API hataları</DropdownMenuItem>
                            </DropdownMenuContent>
                        </DropdownMenu>

                        <Button onClick={() => fetchEvents()} variant="ghost" size="icon" className="h-8 w-8 text-slate-500">
                            <RefreshCw className={`h-4 w-4 ${isLoading ? 'animate-spin' : ''}`} />
                        </Button>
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
