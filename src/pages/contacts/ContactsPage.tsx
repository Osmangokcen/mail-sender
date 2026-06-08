import { useState, useEffect } from 'react';
import {
    useReactTable,
    getCoreRowModel,
    flexRender,
    createColumnHelper,
} from '@tanstack/react-table';
import { contactService } from '@/services/contactService';
import type { ContactResponse } from '@/services/contactService';
import { Button } from '@/components/ui/button';
import { RefreshCw, Download, Inbox, Trash2 } from 'lucide-react';
import { toast } from 'sonner';
import { getErrorMessage } from "@/utils/errorHandler";
import { ConfirmActionModal } from '@/pages/organization/ConfirmActionModal';
import { useRole } from '@/components/common/RoleContext';

const columnHelper = createColumnHelper<ContactResponse>();

const getColumns = (onDelete: (id: string) => void, canEdit: boolean) => [
    columnHelper.accessor('email', {
        header: 'E-posta',
        cell: info => (
            <div className="font-medium text-slate-900 dark:text-slate-100">
                {info.getValue()}
            </div>
        ),
    }),
    columnHelper.accessor('name', {
        header: 'İsim',
        cell: info => info.getValue(),
    }),
    columnHelper.accessor('category', {
        header: 'Kategori',
        cell: info => (
            <span className="inline-flex items-center px-2.5 py-1 rounded-full text-xs font-semibold bg-blue-50 text-blue-700 dark:bg-blue-500/10 dark:text-blue-400 border border-blue-200 dark:border-blue-500/20">
                {info.getValue() as string}
            </span>
        ),
    }),
    columnHelper.accessor('lastTemplateName', {
        header: 'Son Gönderilen',
        cell: info => (
             <span className="text-slate-500 dark:text-slate-400">
                {info.getValue() || '-'}
             </span>
        ),
    }),
    columnHelper.accessor('createdAt', {
        header: 'Tarih',
        cell: info => {
            const val = info.getValue();
            if (!val) return '-';
            return <div className="text-slate-500 dark:text-slate-400">{new Date(val).toLocaleDateString('tr-TR', {
                year: 'numeric',
                month: 'short',
                day: 'numeric',
                hour: '2-digit',
                minute: '2-digit'
            })}</div>;
        },
    }),
    columnHelper.display({
        id: "actions",
        header: "",
        cell: ({ row }) => {
            if (!canEdit) return null;
            return (
                <div className="flex justify-end pr-4 opacity-0 group-hover:opacity-100 transition-opacity duration-200">
                    <Button
                        variant="ghost"
                        size="sm"
                        className="h-8 w-8 p-0 text-slate-400 hover:bg-red-50 dark:hover:bg-red-950/50 hover:text-red-600 dark:hover:text-red-400 transition-all rounded-full focus:opacity-100"
                        onClick={() => onDelete(row.original.id)}
                        title="Bu kaydı sil"
                    >
                        <Trash2 className="h-4 w-4" />
                    </Button>
                </div>
            );
        }
    }),
];

export function ContactsPage() {
    const { canEdit } = useRole();
    const [data, setData] = useState<ContactResponse[]>([]);
    
    // Deletion states
    const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
    const [deletingId, setDeletingId] = useState<string | null>(null);
    const [isDeleting, setIsDeleting] = useState(false);

    const loadData = async () => {
        try {
            const contacts = await contactService.getContacts();
            setData(contacts);
        } catch (error) {
            console.error("Error loading contacts API:", error);
        }
    };

    // Load data on component mount
    useEffect(() => {
        loadData();
    }, []);

    const handleRefresh = () => {
        loadData();
    };

    const handleDeleteClick = (id: string) => {
        setDeletingId(id);
        setIsDeleteModalOpen(true);
    };

    const handleConfirmDelete = async () => {
        if (!deletingId) return;

        setIsDeleting(true);
        try {
            await contactService.deleteContact(deletingId);
            toast.success("Kişi başarıyla silindi.");
            loadData();
            setIsDeleteModalOpen(false);
        } catch (error) {
            const message = getErrorMessage(error, "Silme işlemi başarısız oldu.");
            toast.error(message);
        } finally {
            setIsDeleting(false);
            setDeletingId(null);
        }
    };

    const handleExportCSV = () => {
        if (data.length === 0) return;

        // Create CSV Header
        const headers = ['Email', 'Name', 'Category', 'Last Template Name', 'Created At'];
        
        // Create CSV Rows escaping quotes
        const rows = data.map(item => [
            `"${item.email.replace(/"/g, '""')}"`,
            `"${item.name.replace(/"/g, '""')}"`,
            `"${item.category.replace(/"/g, '""')}"`,
            `"${(item.lastTemplateName || '').replace(/"/g, '""')}"`,
            `"${item.createdAt ? new Date(item.createdAt).toLocaleString('tr-TR') : ''}"`
        ]);

        const csvContent = [
            headers.join(','),
            ...rows.map(e => e.join(','))
        ].join('\n');

        // Note: \uFEFF is for UTF-8 BOM to ensure symbols render correctly in Excel
        const blob = new Blob(["\uFEFF" + csvContent], { type: 'text/csv;charset=utf-8;' });
        const url = URL.createObjectURL(blob);
        const link = document.createElement('a');
        
        link.href = url;
        link.setAttribute('download', 'contacts.csv');
        document.body.appendChild(link);
        link.click();
        
        // Clean up
        document.body.removeChild(link);
        URL.revokeObjectURL(url);
    };

    const table = useReactTable({
        data,
        columns: getColumns(handleDeleteClick, canEdit),
        getCoreRowModel: getCoreRowModel(),
    });

    return (
        <div className="p-4 md:p-8 max-w-[1400px] mx-auto space-y-8 animate-in fade-in duration-500">
            {/* Header Area */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                    <h1 className="text-3xl font-bold tracking-tight text-slate-900 dark:text-white">
                        Rehber
                    </h1>
                    <p className="text-slate-500 dark:text-slate-400 mt-2 text-sm max-w-xl border-l-2 border-primary/50 pl-3">
                        Kullanıcılar tarafından form üzerinden gönderilen tüm iletişim verileri.
                    </p>
                </div>
                <div className="flex items-center space-x-3">
                    <Button variant="outline" onClick={handleRefresh} className="shrink-0 group hover:border-primary/50 transition-colors">
                        <RefreshCw className="mr-2 h-4 w-4 group-hover:rotate-180 transition-transform duration-700 ease-in-out" />
                        Yenile
                    </Button>
                    <Button 
                        onClick={handleExportCSV} 
                        disabled={data.length === 0}
                        className="shrink-0 bg-primary hover:bg-primary/90 text-primary-foreground shadow-sm hover:shadow transition-all"
                    >
                        <Download className="mr-2 h-4 w-4" />
                        CSV İndir
                    </Button>
                </div>
            </div>

            {/* Content Area */}
            <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200/60 dark:border-slate-800/60 shadow-sm overflow-hidden relative">
                <div className="overflow-x-auto custom-scrollbar">
                    <table className="w-full text-sm text-left">
                        <thead className="bg-slate-50/80 dark:bg-slate-950/50 border-b border-slate-200 dark:border-slate-800 text-slate-500 dark:text-slate-400 font-medium">
                            {table.getHeaderGroups().map((headerGroup) => (
                                <tr key={headerGroup.id}>
                                    {headerGroup.headers.map((header) => (
                                        <th key={header.id} className="px-6 py-4 uppercase text-xs tracking-wider">
                                            {header.isPlaceholder
                                                ? null
                                                : flexRender(
                                                      header.column.columnDef.header,
                                                      header.getContext()
                                                  )}
                                        </th>
                                    ))}
                                </tr>
                            ))}
                        </thead>
                        <tbody className="divide-y divide-slate-100 dark:divide-slate-800/50">
                            {data.length > 0 ? (
                                table.getRowModel().rows.map((row) => (
                                    <tr 
                                        key={row.id} 
                                        className="bg-white dark:bg-slate-900 hover:bg-slate-50/80 dark:hover:bg-slate-800/40 transition-colors group"
                                    >
                                        {row.getVisibleCells().map((cell) => (
                                            <td key={cell.id} className="px-6 py-4 whitespace-nowrap text-slate-600 dark:text-slate-300">
                                                {flexRender(cell.column.columnDef.cell, cell.getContext())}
                                            </td>
                                        ))}
                                    </tr>
                                ))
                            ) : (
                                <tr>
                                    <td colSpan={table.getAllColumns().length}>
                                        <div className="px-6 py-32 flex justify-center items-center flex-col animate-in fade-in zoom-in-95 duration-500">
                                            <div className="h-16 w-16 rounded-full bg-slate-50 dark:bg-slate-800/80 flex items-center justify-center mb-6 shadow-sm border border-slate-100 dark:border-slate-700/50">
                                                <Inbox className="h-8 w-8 text-slate-400 dark:text-slate-500" />
                                            </div>
                                            <h3 className="text-xl font-semibold text-slate-900 dark:text-slate-100 mb-2">
                                                Rehber listesi boş
                                            </h3>
                                            <p className="text-slate-500 dark:text-slate-400 text-center max-w-sm">
                                                İletişim formundan gönderilen başvurular burada listelenecektir.
                                            </p>
                                        </div>
                                    </td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>
            </div>

            <ConfirmActionModal
                isOpen={isDeleteModalOpen}
                onClose={() => !isDeleting && setIsDeleteModalOpen(false)}
                onConfirm={handleConfirmDelete}
                title="Kişiyi Sil"
                description="Bu kişiyi rehberinizden silmek istediğinize emin misiniz? Bu işlem geri alınamaz."
                confirmText="Sil"
                isDestructive={true}
                isLoading={isDeleting}
            />
        </div>
    );
}
