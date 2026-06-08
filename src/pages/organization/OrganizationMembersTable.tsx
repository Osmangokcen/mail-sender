import { DataTable } from '@/components/data-table'
import { type ColumnDef } from '@tanstack/react-table'
import { Button } from '@/components/ui/button'
import { Trash2, UserCog, MoreHorizontal, Shield, User } from 'lucide-react'
import { organizationService, type OrganizationMemberDetailResponse, type OrganizationRole } from '@/services/organizationService'
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuTrigger,
    DropdownMenuSeparator,
} from "@/components/ui/dropdown-menu"
import { useMemo, useState } from 'react'
import { toast } from 'sonner'
import { Loader2 } from 'lucide-react'

interface OrganizationMembersTableProps {
    data: OrganizationMemberDetailResponse[];
    myRole: OrganizationRole;
    canManageUsers: boolean;
    currentUserEmail?: string;
    onRemove: (memberId: string) => void;
    onTransferAdminship: (memberId: string) => void;
    onRefresh: () => void;
    orgCode: string;
}

export function OrganizationMembersTable({ 
    data, 
    canManageUsers,
    currentUserEmail, 
    onRemove, 
    onTransferAdminship,
    onRefresh,
    orgCode
}: OrganizationMembersTableProps) {
    const [updatingRoleId, setUpdatingRoleId] = useState<string | null>(null);

    const handleRoleUpdate = async (memberId: string, newRole: OrganizationRole) => {
        setUpdatingRoleId(memberId);
        try {
            await organizationService.updateMemberRole(orgCode, memberId, newRole);
            toast.success("Rol başarıyla güncellendi.");
            onRefresh();
        } catch (error) {
            toast.error("Rol güncellenirken bir hata oluştu.");
        } finally {
            setUpdatingRoleId(null);
        }
    };

    const columns = useMemo<ColumnDef<OrganizationMemberDetailResponse>[]>(() => [
        {
            accessorKey: "email",
            header: "Üye",
            cell: ({ row }) => {
                const member = row.original;
                const name = member.firstName || member.lastName 
                    ? `${member.firstName || ''} ${member.lastName || ''}`.trim()
                    : null;
                return (
                    <div className="flex flex-col">
                        <span className="font-medium text-slate-800">{name || member.email}</span>
                        {name && <span className="text-xs text-slate-500 text-left truncate max-w-[200px]">{member.email}</span>}
                    </div>
                );
            },
        },
        {
            accessorKey: "role",
            header: "Rol",
            cell: ({ row }) => {
                const member = row.original;
                const role = member.role as string;
                const isUpdating = updatingRoleId === member.memberId;
                
                return (
                    <div className="flex items-center gap-1.5">
                        {isUpdating ? (
                            <Loader2 className="h-3.5 w-3.5 animate-spin text-primary" />
                        ) : role === 'ADMIN' ? (
                            <Shield className="h-3.5 w-3.5 text-amber-500" />
                        ) : (
                            <User className="h-3.5 w-3.5 text-slate-400" />
                        )}
                        <span className="text-sm text-slate-600 font-medium">
                            {role === 'ADMIN' ? 'Admin' : role === 'MANAGER' ? 'Yönetici' : 'Üye'}
                        </span>
                    </div>
                );
            },
        },
        {
            accessorKey: "status",
            header: "Durum",
            cell: ({ row }) => {
                const status = row.getValue("status") as string;
                const isAccepted = status === "ACCEPTED";
                const isPending = status === "PENDING";
                
                return (
                    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                        isAccepted ? 'bg-green-50 text-green-700 border border-green-100' : 
                        isPending ? 'bg-amber-50 text-amber-700 border border-amber-100' :
                        'bg-slate-50 text-slate-700 border border-slate-100'
                    }`}>
                        {isAccepted ? 'Aktif' : isPending ? 'Bekiyor' : 'Reddedildi'}
                    </span>
                );
            },
        },
        {
            accessorKey: "joinedAt",
            header: "Katılma Tarihi",
            cell: ({ row }) => {
                const dateStr = row.getValue("joinedAt") as string;
                if (!dateStr) return <span className="text-slate-400">--</span>;
                const date = new Date(dateStr);
                return <div className="text-sm text-slate-500">{date.toLocaleDateString('tr-TR')}</div>;
            },
        },
        {
            id: "actions",
            cell: ({ row }) => {
                const member = row.original;
                
                if (!canManageUsers || (currentUserEmail && member.email === currentUserEmail)) return null;

                return (
                    <div className="flex justify-end">
                        <DropdownMenu>
                            <DropdownMenuTrigger asChild>
                                <Button variant="ghost" className="h-8 w-8 p-0">
                                    <span className="sr-only">Menüyü aç</span>
                                    <MoreHorizontal className="h-4 w-4" />
                                </Button>
                            </DropdownMenuTrigger>
                            <DropdownMenuContent align="end">
                                {member.status === "ACCEPTED" && (
                                    <>
                                        <div className="px-2 py-1.5 text-xs font-semibold text-slate-500">Rolünü Değiştir</div>
                                        <DropdownMenuItem onClick={() => handleRoleUpdate(member.memberId, 'MANAGER')} className="cursor-pointer">
                                            <UserCog className="mr-2 h-4 w-4 text-blue-500" />
                                            <span>Yönetici Yap</span>
                                        </DropdownMenuItem>
                                        <DropdownMenuItem onClick={() => handleRoleUpdate(member.memberId, 'MEMBER')} className="cursor-pointer">
                                            <User className="mr-2 h-4 w-4 text-slate-500" />
                                            <span>Üye Yap</span>
                                        </DropdownMenuItem>
                                        <DropdownMenuSeparator />
                                        <DropdownMenuItem onClick={() => onTransferAdminship(member.memberId)} className="cursor-pointer">
                                            <UserCog className="mr-2 h-4 w-4 text-slate-500" />
                                            <span>Yönetimi Devret</span>
                                        </DropdownMenuItem>
                                    </>
                                )}
                                <DropdownMenuItem onClick={() => onRemove(member.memberId)} className="text-red-600 cursor-pointer focus:bg-red-50 focus:text-red-600">
                                    <Trash2 className="mr-2 h-4 w-4" />
                                    <span>Organizasyondan Çıkar</span>
                                </DropdownMenuItem>
                            </DropdownMenuContent>
                        </DropdownMenu>
                    </div>
                )
            },
        },
    ], [canManageUsers, currentUserEmail, onRemove, onTransferAdminship, updatingRoleId, orgCode]);

    return <DataTable columns={columns} data={data} />
}
