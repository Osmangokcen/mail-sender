import { DataTable } from '@/components/data-table'
import { type ColumnDef, type Row } from '@tanstack/react-table'
import { Button } from '@/components/ui/button'
import { RefreshCw, ChevronDown } from 'lucide-react'
import { useState, useEffect, useCallback } from 'react'
import { mailService, type EventLog } from '@/services/mailService'
import { toast } from 'sonner'
import { getErrorMessage } from "@/utils/errorHandler"
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'




const columns: ColumnDef<EventLog>[] = [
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

const renderEventDetails = ({ row }: { row: Row<EventLog> }) => {
    const event = row.original;
    return (
        <div className="p-6 bg-slate-50 border-t border-slate-100 flex gap-12">
            <div className="grid grid-cols-[120px_1fr] gap-x-4 gap-y-3 text-sm flex-1">
                <span className="text-slate-500 whitespace-nowrap">Olay ID:</span>
                <span className="text-slate-700">{event.id}</span>
                
                <span className="text-slate-500 whitespace-nowrap">Yanıt (Response):</span>
                <span className="text-slate-700">{event.responseMessage}</span>
                
                <span className="text-slate-500 whitespace-nowrap">API Endpoint:</span>
                <span className="text-slate-700">{event.apiEndpoint}</span>
                
                <span className="text-slate-500 whitespace-nowrap">Durum (Status):</span>
                <span className="text-slate-700">{event.statusCode}</span>
                
                <span className="text-slate-500 whitespace-nowrap">Eklenme Tarihi:</span>
                <span className="text-slate-700">{new Date(event.createdAt).toLocaleString('tr-TR', {
                    day: '2-digit', month: '2-digit', year: 'numeric',
                    hour: '2-digit', minute: '2-digit', second: '2-digit'
                })}</span>
            </div>
        </div>
    );
};

export default function EventsPage() {
    const [data, setData] = useState<EventLog[]>([])
    const [isLoading, setIsLoading] = useState(true)

    const fetchEvents = useCallback(async () => {
        setIsLoading(true);
        try {
            const result = await mailService.getEvents({
                page: 0,
                size: 50,
            });
            
            // Backend pagination structure mapping
            if (result && result.data && Array.isArray(result.data)) {
                setData(result.data);
            } else if (result && result.content && Array.isArray(result.content)) {
                setData(result.content);
            } else if (Array.isArray(result)) {
                setData(result);
            } else {
                setData([]);
            }
        } catch (error) {
            const message = getErrorMessage(error, "Olaylar yüklenemedi.");
            toast.error(message);
        } finally {
            setIsLoading(false);
        }
    }, []);

    useEffect(() => {
        fetchEvents();
    }, [fetchEvents])

    return (
        <div className="p-6 max-w-7xl mx-auto h-full">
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
                        <DataTable columns={columns} data={data} renderSubComponent={renderEventDetails} />
                    )}
                </div>
            </div>
        </div>
    )
}
