import { useState, useEffect, useCallback } from 'react';
import { teamService, type TeamMemberResponse, type TeamResponse } from '@/services/teamService';
import { authService } from '@/services/authService';
import { Button } from '@/components/ui/button';
import { UserPlus } from 'lucide-react';
import { toast } from 'sonner';
import { getErrorMessage } from "@/utils/errorHandler";
import { TeamMembersTable } from './TeamMembersTable';
import { InviteMemberModal } from './InviteMemberModal';
import { CreateTeamModal } from './CreateTeamModal';
import { ConfirmActionModal } from './ConfirmActionModal';

type ConfirmDialogState = {
    isOpen: boolean;
    title: string;
    description: string;
    confirmText: string;
    isDestructive: boolean;
    onConfirm: () => Promise<void>;
};

export function TeamMembersPage() {
    const [team, setTeam] = useState<TeamResponse | null>(null);
    const [members, setMembers] = useState<TeamMemberResponse[]>([]);
    const [pendingInvites, setPendingInvites] = useState<TeamResponse[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [isActionLoading, setIsActionLoading] = useState(false);
    const [currentUserEmail, setCurrentUserEmail] = useState<string>('');

    // Modal states
    const [isInviteModalOpen, setIsInviteModalOpen] = useState(false);
    const [isCreateTeamModalOpen, setIsCreateTeamModalOpen] = useState(false);
    const [confirmDialog, setConfirmDialog] = useState<ConfirmDialogState>({
        isOpen: false,
        title: '',
        description: '',
        confirmText: '',
        isDestructive: false,
        onConfirm: async () => { }
    });

    const fetchData = useCallback(async () => {
        setIsLoading(true);
        try {
            // Fetch current user and teams
            const [account, teams] = await Promise.all([
                authService.getCurrentAccount(),
                teamService.getMyTeams()
            ]);
            
            setCurrentUserEmail(account.email);

            // Try fetching pending invites, gracefully handle errors (e.g. 404 from backend)
            let invites: TeamResponse[] = [];
            try {
                invites = await teamService.getMyPendingInvites();
            } catch (err) {
                console.warn("Bekleyen davetler alınamadı, API desteklenmiyor olabilir:", err);
            }

            setPendingInvites(invites || []);

            if (teams && teams.length > 0) {
                const activeTeam = teams[0];
                setTeam(activeTeam);
                const membersData = await teamService.getTeamMembers(activeTeam.id);
                setMembers(membersData);
            } else {
                setTeam(null);
                setMembers([]);
            }
        } catch (error) {
            setTeam(null);
            setMembers([]);
        } finally {
            setIsLoading(false);
        }
    }, []);

    useEffect(() => {
        fetchData();
    }, [fetchData]);

    const handleInviteSuccess = () => {
        setIsInviteModalOpen(false);
        fetchData(); // Refresh the list
    };

    const handleAcceptInvite = async (inviteId: number) => {
        setIsActionLoading(true);
        try {
            await teamService.acceptInvite(inviteId);
            toast.success("Davet kabul edildi, takıma katıldınız!");
            fetchData();
        } catch (error) {
            const message = getErrorMessage(error, "Davet kabul edilemedi.");
            toast.error(message);
        } finally {
            setIsActionLoading(false);
        }
    };

    const handleRejectInvite = async (inviteId: number) => {
        setIsActionLoading(true);
        try {
            await teamService.rejectInvite(inviteId);
            toast.success("Davet reddedildi.");
            fetchData();
        } catch (error) {
            const message = getErrorMessage(error, "Davet reddedilemedi.");
            toast.error(message);
        } finally {
            setIsActionLoading(false);
        }
    };

    const handleRemoveMember = (memberInviteId: number) => {
        if (!team) return;

        setConfirmDialog({
            isOpen: true,
            title: "Üyeyi Çıkar",
            description: "Bu üyeyi takımdan çıkarmak istediğinize emin misiniz? Kullanıcı artık takım verilerine erişemeyecektir.",
            confirmText: "Evet, Çıkar",
            isDestructive: true,
            onConfirm: async () => {
                setIsActionLoading(true);
                try {
                    await teamService.removeMember(team.id, memberInviteId);
                    toast.success("Üye başarıyla çıkarıldı.");
                    fetchData();
                } catch (error) {
                    const message = getErrorMessage(error, "Üye çıkarılamadı.");
                    toast.error(message);
                } finally {
                    setIsActionLoading(false);
                    closeConfirmDialog();
                }
            }
        });
    };

    const handleLeaveTeam = () => {
        if (!team) return;

        setConfirmDialog({
            isOpen: true,
            title: "Takımdan Ayrıl",
            description: "Bu takımdan ayrılmak istediğinize emin misiniz? Takım verilerine artık erişemeyeceksiniz.",
            confirmText: "Evet, Ayrıl",
            isDestructive: true,
            onConfirm: async () => {
                setIsActionLoading(true);
                try {
                    await teamService.leaveTeam(team.id);
                    toast.success("Takımdan başarıyla ayrıldınız.");

                    // State'i hemen temizle ki eski veriler görünmesin
                    setTeam(null);
                    setMembers([]);

                    // Güncel durumu çek
                    await fetchData();
                } catch (error) {
                    const message = getErrorMessage(error, "Takımdan ayrılamadınız.");
                    toast.error(message);
                } finally {
                    setIsActionLoading(false);
                    closeConfirmDialog();
                }
            }
        });
    };

    const handleTransferOwnership = (memberInviteId: number) => {
        if (!team) return;

        setConfirmDialog({
            isOpen: true,
            title: "Sahipliği Devret",
            description: "Takım sahipliğini bu kişiye devretmek istediğinize emin misiniz? Bu işlem geri alınamaz ve yetkilerinizi kaybedebilirsiniz.",
            confirmText: "Evet, Devret",
            isDestructive: true, // It's a critical action
            onConfirm: async () => {
                setIsActionLoading(true);
                try {
                    await teamService.transferOwnership(team.id, memberInviteId);
                    toast.success("Sahiplik başarıyla devredildi.");
                    fetchData();
                } catch (error) {
                    const message = getErrorMessage(error, "Yetki devredilemedi.");
                    toast.error(message);
                } finally {
                    setIsActionLoading(false);
                    closeConfirmDialog();
                }
            }
        });
    };

    const handleDeleteTeam = () => {
        if (!team) return;

        setConfirmDialog({
            isOpen: true,
            title: "Takımı Sil",
            description: "Bu takımı tamamen silmek istediğinize emin misiniz? Bu işlem geri alınamaz ve tüm veriler (şablonlar, geçmiş vb.) kaybolabilir.",
            confirmText: "Evet, Takımı Sil",
            isDestructive: true,
            onConfirm: async () => {
                setIsActionLoading(true);
                try {
                    await teamService.deleteTeam(team.id);
                    toast.success("Takım başarıyla silindi.");

                    // State'i temizle
                    setTeam(null);
                    setMembers([]);

                    // Verileri tazele
                    await fetchData();
                } catch (error) {
                    const message = getErrorMessage(error, "Takım silinemedi.");
                    toast.error(message);
                } finally {
                    setIsActionLoading(false);
                    closeConfirmDialog();
                }
            }
        });
    };

    const closeConfirmDialog = () => {
        setConfirmDialog(prev => ({ ...prev, isOpen: false }));
    };

    const handleCreateTeamClick = () => {
        setIsCreateTeamModalOpen(true);
    };

    const handleCreateTeamSuccess = () => {
        setIsCreateTeamModalOpen(false);
        fetchData(); // Refresh the list
    };

    return (
        <div className="p-6 max-w-7xl mx-auto h-full w-full">
            {Array.isArray(pendingInvites) && pendingInvites.length > 0 && (
                <div className="mb-8">
                    <h2 className="text-lg font-semibold text-slate-800 mb-4">Bekleyen Davetler</h2>
                    <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                        {pendingInvites.map(invite => (
                            <div key={invite.id} className="bg-blue-50 border border-blue-200 rounded-lg p-5 flex flex-col justify-between">
                                <div>
                                    <h3 className="font-semibold text-blue-900">{invite.name}</h3>
                                    <p className="text-sm text-blue-700 mt-1">
                                        <span className="font-medium">{invite.ownerName}</span> sizi bu takıma davet etti.
                                    </p>
                                </div>
                                <div className="mt-4 flex gap-2">
                                    <Button
                                        onClick={() => handleAcceptInvite(invite.inviteId!)}
                                        className="bg-blue-600 hover:bg-blue-700 text-white w-full"
                                        disabled={isActionLoading || !invite.inviteId}
                                    >
                                        Kabul Et
                                    </Button>
                                    <Button
                                        onClick={() => handleRejectInvite(invite.inviteId!)}
                                        variant="outline"
                                        className="w-full"
                                        disabled={isActionLoading || !invite.inviteId}
                                    >
                                        Reddet
                                    </Button>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            )}

            <div className="flex items-center justify-between mb-6">
                <div>
                    <h1 className="text-2xl font-bold text-slate-800 tracking-tight">Ekip Üyeleri</h1>
                    <p className="text-sm text-slate-500 mt-1">
                        Takımınızdaki üyeleri yönetin ve yeni üyeler davet edin.
                        {team && <span className="font-medium text-slate-700 ml-1">({team.name})</span>}
                    </p>
                </div>
                {team ? (
                    <div className="flex gap-2">
                        {team.myRole === 'OWNER' && (
                            <Button
                                onClick={handleDeleteTeam}
                                variant="outline"
                                className="border-red-200 text-red-600 hover:bg-red-50 hover:text-red-700"
                                disabled={isActionLoading}
                            >
                                Takımı Sil
                            </Button>
                        )}
                        {team.myRole !== 'OWNER' && (
                            <Button
                                onClick={handleLeaveTeam}
                                variant="outline"
                                className="border-red-200 text-red-600 hover:bg-red-50 hover:text-red-700"
                                disabled={isActionLoading}
                            >
                                Takımdan Ayrıl
                            </Button>
                        )}
                        <Button onClick={() => setIsInviteModalOpen(true)} className="bg-slate-900 hover:bg-slate-800 text-white">
                            <UserPlus className="mr-2 h-4 w-4" />
                            Üye Davet Et
                        </Button>
                    </div>
                ) : (
                    <Button onClick={handleCreateTeamClick} className="bg-slate-900 hover:bg-slate-800 text-white">
                        <UserPlus className="mr-2 h-4 w-4" />
                        Takım Oluştur
                    </Button>
                )}
            </div>

            <div className="bg-white border rounded-md shadow-sm">
                <div className="p-0">
                    {isLoading ? (
                        <div className="p-8 text-center text-slate-500">Yükleniyor...</div>
                    ) : team ? (
                        <TeamMembersTable
                            data={members}
                            myRole={team.myRole || 'USER'}
                            currentUserEmail={currentUserEmail}
                            onRemove={handleRemoveMember}
                            onTransferOwnership={handleTransferOwnership}
                        />
                    ) : (
                        <div className="p-12 text-center flex flex-col items-center justify-center">
                            <h3 className="text-lg font-medium text-slate-900 mb-2">Henüz Bir Takımınız Yok</h3>
                            <p className="text-slate-500 mb-6 max-w-sm">
                                Ekip üyelerini davet edebilmek ve birlikte çalışabilmek için önce bir takım oluşturmalısınız.
                            </p>
                            <Button onClick={handleCreateTeamClick} variant="outline" className="border-slate-300">
                                Takım Oluştur
                            </Button>
                        </div>
                    )}
                </div>
            </div>

            {team && (
                <InviteMemberModal
                    isOpen={isInviteModalOpen}
                    onClose={() => setIsInviteModalOpen(false)}
                    teamId={team.id}
                    onSuccess={handleInviteSuccess}
                />
            )}

            <CreateTeamModal
                isOpen={isCreateTeamModalOpen}
                onClose={() => setIsCreateTeamModalOpen(false)}
                onSuccess={handleCreateTeamSuccess}
            />

            <ConfirmActionModal
                isOpen={confirmDialog.isOpen}
                onClose={closeConfirmDialog}
                onConfirm={confirmDialog.onConfirm}
                title={confirmDialog.title}
                description={confirmDialog.description}
                confirmText={confirmDialog.confirmText}
                isDestructive={confirmDialog.isDestructive}
                isLoading={isActionLoading}
            />
        </div>
    );
}
