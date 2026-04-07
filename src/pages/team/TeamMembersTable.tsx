import { DataTable } from '@/components/data-table'
import { type ColumnDef } from '@tanstack/react-table'
import { Button } from '@/components/ui/button'
import { Trash2, UserCog, MoreHorizontal } from 'lucide-react'
import { type TeamMemberResponse } from '@/services/teamService'
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { useMemo } from 'react'

interface TeamMembersTableProps {
    data: TeamMemberResponse[];
    myRole: string; // To determine if current user can remove others
    currentUserEmail?: string;
    onRemove: (memberId: number) => void;
    onTransferOwnership: (memberId: number) => void;
}

export function TeamMembersTable({ data, myRole, currentUserEmail, onRemove, onTransferOwnership }: TeamMembersTableProps) {

    const columns = useMemo<ColumnDef<TeamMemberResponse>[]>(() => [
        {
            accessorKey: "email",
            header: "E-posta",
            cell: ({ row }) => <div className="font-medium text-slate-700">{row.getValue("email")}</div>,
        },
        {
            accessorKey: "status",
            header: "Durum",
            cell: ({ row }) => {
                const status = row.getValue("status") as string;
                const isAccepted = status === "ACCEPTED";
                return (
                    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${isAccepted ? 'bg-green-100 text-green-800' : 'bg-yellow-100 text-yellow-800'
                        }`}>
                        {isAccepted ? 'Aktif' : 'Bekliyor'}
                    </span>
                );
            },
        },
        {
            accessorKey: "invitedAt",
            header: "Davet Tarihi",
            cell: ({ row }) => {
                const dateStr = row.getValue("invitedAt") as string;
                if (!dateStr) return <span className="text-slate-500">--</span>;
                const date = new Date(dateStr);
                return <div className="text-slate-500">{date.toLocaleDateString('tr-TR')}</div>;
            },
        },
        {
            id: "actions",
            cell: ({ row }) => {
                const member = row.original;
                // Only OWNER should see the destructive actions usually
                if (myRole !== 'OWNER') return null;
                
                // Do not show action menu for the user themselves
                if (currentUserEmail && member.email === currentUserEmail) return null;

                return (
                    <div className="flex justify-end pr-4">
                        <DropdownMenu>
                            <DropdownMenuTrigger asChild>
                                <Button variant="ghost" className="h-8 w-8 p-0">
                                    <span className="sr-only">Menüyü aç</span>
                                    <MoreHorizontal className="h-4 w-4" />
                                </Button>
                            </DropdownMenuTrigger>
                            <DropdownMenuContent align="end">
                                {member.status === "ACCEPTED" && (
                                    <DropdownMenuItem onClick={() => onTransferOwnership(member.inviteId)} className="cursor-pointer">
                                        <UserCog className="mr-2 h-4 w-4 text-slate-500" />
                                        <span>Sahipliği Devret</span>
                                    </DropdownMenuItem>
                                )}
                                <DropdownMenuItem onClick={() => onRemove(member.inviteId)} className="text-red-600 cursor-pointer focus:bg-red-50 focus:text-red-600">
                                    <Trash2 className="mr-2 h-4 w-4" />
                                    <span>Takımdan Çıkar</span>
                                </DropdownMenuItem>
                            </DropdownMenuContent>
                        </DropdownMenu>
                    </div>
                )
            },
        },
    ], [myRole, currentUserEmail, onRemove, onTransferOwnership]);

    return <DataTable columns={columns} data={data} />
}
