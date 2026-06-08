import { useState, useEffect, useCallback } from 'react';
import { organizationService, type OrganizationMemberDetailResponse, orgCookieHelpers, type OrganizationEntity } from '@/services/organizationService';
import { SecureOrgLogo, clearLogoCache } from '@/components/common/SecureOrgLogo';
import { authService } from '@/services/authService';
import { Button } from '@/components/ui/button';
import { UserPlus, LogOut, Trash2, Settings, Upload, Save, Loader2 } from 'lucide-react';
import { toast } from 'sonner';
import { getErrorMessage } from "@/utils/errorHandler";
import { OrganizationMembersTable } from './OrganizationMembersTable';
import { InviteMemberModal } from './InviteMemberModal';
import { CreateOrganizationModal } from './CreateOrganizationModal';
import { ConfirmActionModal } from './ConfirmActionModal';
import { useNavigate } from '@tanstack/react-router';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from '@/components/ui/dialog';
import { Label } from '@/components/ui/label';
import { useRole } from '@/components/common/RoleContext';

type ConfirmDialogState = {
    isOpen: boolean;
    title: string;
    description: string;
    confirmText: string;
    isDestructive: boolean;
    onConfirm: () => Promise<void>;
};

export function OrganizationMembersPage() {
    const navigate = useNavigate();
    const [selectedOrg, setSelectedOrg] = useState(orgCookieHelpers.getSelectedOrg());
    const [members, setMembers] = useState<OrganizationMemberDetailResponse[]>([]);
    const [fullOrgData, setFullOrgData] = useState<OrganizationEntity | null>(null);
    const [isLoading, setIsLoading] = useState(true);
    const [isActionLoading, setIsActionLoading] = useState(false);
    const { role: myRole, canEdit, canManageUsers } = useRole();
    const [currentUserEmail, setCurrentUserEmail] = useState<string>('');
    const [isSettingsOpen, setIsSettingsOpen] = useState(false);
    const [editOrgName, setEditOrgName] = useState('');
    const [editLogo, setEditLogo] = useState<File | null>(null);
    const [editLogoPreview, setEditLogoPreview] = useState<string | null>(null);
    const [isUpdatingOrg, setIsUpdatingOrg] = useState(false);
    const [isTransferLeaveModalOpen, setIsTransferLeaveModalOpen] = useState(false);
    const [selectedSuccessorId, setSelectedSuccessorId] = useState<string>('');

    // Modal states
    const [isInviteModalOpen, setIsInviteModalOpen] = useState(false);
    const [isCreateOrgModalOpen, setIsCreateOrgModalOpen] = useState(false);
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
            const currentOrg = orgCookieHelpers.getSelectedOrg();
            setSelectedOrg(currentOrg);

            const [account, activeOrg] = await Promise.all([
                authService.getCurrentAccount(),
                organizationService.getActiveOrganization().catch(() => null)
            ]);
            
            setCurrentUserEmail(account.email);

            if (activeOrg) {
                setFullOrgData(activeOrg);
                setEditOrgName(activeOrg.name);
            }

            if (currentOrg) {
                const membersData = await organizationService.getOrganizationMembers(currentOrg.orgCode);
                setMembers(membersData);
            } else {
                setMembers([]);
            }
        } catch (err) {
            console.error("Veri çekme hatası:", err);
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
        fetchData();
    };


    const handleRemoveMember = (memberId: string) => {
        if (!selectedOrg) return;

        setConfirmDialog({
            isOpen: true,
            title: "Üyeyi Çıkar",
            description: "Bu üyeyi organizasyondan çıkarmak istediğinize emin misiniz?",
            confirmText: "Evet, Çıkar",
            isDestructive: true,
            onConfirm: async () => {
                setIsActionLoading(true);
                try {
                    await organizationService.removeMember(selectedOrg.orgCode, memberId);
                    toast.success("Üye başarıyla çıkarıldı.");
                    fetchData();
                } catch (error) {
                    toast.error(getErrorMessage(error, "Üye çıkarılamadı."));
                } finally {
                    setIsActionLoading(false);
                    closeConfirmDialog();
                }
            }
        });
    };

    const handleLeaveOrg = () => {
        if (!selectedOrg) return;

        if (myRole === 'ADMIN') {
            const otherMembers = members.filter(m => m.status === 'ACCEPTED' && m.email !== currentUserEmail);
            if (otherMembers.length === 0) {
                toast.error("Organizasyonda sizden başka üye bulunmuyor. Ayrılmak için organizasyonu silmeli veya yeni birini davet etmelisiniz.");
                return;
            }
            setSelectedSuccessorId('');
            setIsTransferLeaveModalOpen(true);
            return;
        }

        setConfirmDialog({
            isOpen: true,
            title: "Organizasyondan Ayrıl",
            description: "Bu organizasyondan ayrılmak istediğinize emin misiniz?",
            confirmText: "Evet, Ayrıl",
            isDestructive: true,
            onConfirm: async () => {
                setIsActionLoading(true);
                try {
                    await organizationService.leaveOrganization(selectedOrg.orgCode);
                    toast.success("Organizasyondan başarıyla ayrıldınız.");
                    orgCookieHelpers.clearSelectedOrg();
                    navigate({ to: '/organization-select' });
                } catch (error) {
                    toast.error(getErrorMessage(error, "Organizasyondan ayrılamadınız."));
                } finally {
                    setIsActionLoading(false);
                    closeConfirmDialog();
                }
            }
        });
    };

    const handleTransferAndLeave = async () => {
        if (!selectedOrg || !selectedSuccessorId) {
            toast.error("Lütfen yetkiyi devredeceğiniz bir üye seçin.");
            return;
        }

        setIsActionLoading(true);
        try {
            await organizationService.transferAdminship(selectedOrg.orgCode, selectedSuccessorId);
            await organizationService.leaveOrganization(selectedOrg.orgCode);
            
            toast.success("Yönetim devredildi ve organizasyondan başarıyla ayrıldınız.");
            orgCookieHelpers.clearSelectedOrg();
            navigate({ to: '/organization-select' });
        } catch (error) {
            toast.error(getErrorMessage(error, "İşlem sırasında bir hata oluştu."));
        } finally {
            setIsActionLoading(false);
            setIsTransferLeaveModalOpen(false);
        }
    };

    const handleTransferAdminship = (memberId: string) => {
        if (!selectedOrg) return;

        setConfirmDialog({
            isOpen: true,
            title: "Yönetimi Devret",
            description: "Organizasyonun ADMIN yetkisini bu kişiye devretmek istediğinize emin misiniz? Bu işlem sonucunda rolünüz MANAGER olarak güncellenebilir.",
            confirmText: "Evet, Devret",
            isDestructive: true,
            onConfirm: async () => {
                setIsActionLoading(true);
                try {
                    await organizationService.transferAdminship(selectedOrg.orgCode, memberId);
                    toast.success("Yetki başarıyla devredildi.");
                    fetchData();
                } catch (error) {
                    toast.error(getErrorMessage(error, "Yetki devredilemedi."));
                } finally {
                    setIsActionLoading(false);
                    closeConfirmDialog();
                }
            }
        });
    };

    const handleDeleteOrg = () => {
        if (!selectedOrg) return;

        setConfirmDialog({
            isOpen: true,
            title: "Organizasyonu Sil",
            description: "Bu organizasyonu silmek istediğinize emin misiniz? DİKKAT: Bu işlem sonucunda organizasyona ait tüm üyeler, ayarlar ve veriler KALICI OLARAK silinecektir. Bu işlem geri alınamaz.",
            confirmText: "Evet, Her Şeyi Sil",
            isDestructive: true,
            onConfirm: async () => {
                setIsActionLoading(true);
                try {
                    await organizationService.deleteOrganization(selectedOrg.orgCode);
                    toast.success("Organizasyon başarıyla silindi.");
                    orgCookieHelpers.clearSelectedOrg();
                    navigate({ to: '/organization-select' });
                } catch (error) {
                    toast.error(getErrorMessage(error, "Organizasyon silinemedi."));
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

    const handleUpdateOrgName = async () => {
        if (!selectedOrg || !editOrgName.trim()) return;
        setIsUpdatingOrg(true);
        try {
            await organizationService.updateOrganizationName(selectedOrg.orgCode, editOrgName.trim());
            toast.success("Organizasyon adı güncellendi.");
            const updated = { ...selectedOrg, name: editOrgName.trim() };
            orgCookieHelpers.setSelectedOrg(updated);
            setSelectedOrg(updated);
            fetchData();
        } catch (error) {
            toast.error(getErrorMessage(error, "İsim güncellenemedi."));
        } finally {
            setIsUpdatingOrg(false);
        }
    };

    const handleLogoChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (file) {
            if (file.size > 2 * 1024 * 1024) {
                toast.error("Logo 2MB'dan küçük olmalıdır.");
                return;
            }
            setEditLogo(file);
            const reader = new FileReader();
            reader.onloadend = () => setEditLogoPreview(reader.result as string);
            reader.readAsDataURL(file);
        }
    };

    const handleUpdateLogo = async () => {
        if (!selectedOrg || !editLogo) return;
        setIsUpdatingOrg(true);
        try {
            const logoPath = await organizationService.updateOrganizationLogo(selectedOrg.orgCode, editLogo);
            clearLogoCache(selectedOrg.orgCode);
            orgCookieHelpers.setSelectedOrg({
                ...selectedOrg,
                logoPath: logoPath
            });

            toast.success("Organizasyon logosu güncellendi.");
            setEditLogo(null);
            setEditLogoPreview(null);
            fetchData();
        } catch (error) {
            toast.error(getErrorMessage(error, "Logo güncellenemedi."));
        } finally {
            setIsUpdatingOrg(false);
        }
    };

    const handleRemoveLogo = async () => {
        if (!selectedOrg) return;

        setConfirmDialog({
            isOpen: true,
            title: "Logoyu Kaldır",
            description: "Organizasyon logosunu kaldırmak istediğinize emin misiniz?",
            confirmText: "Evet, Kaldır",
            isDestructive: true,
            onConfirm: async () => {
                setIsActionLoading(true);
                try {
                    await organizationService.removeOrganizationLogo(selectedOrg.orgCode);
                    clearLogoCache(selectedOrg.orgCode);
                    const updatedOrg = { ...selectedOrg, logoPath: undefined };
                    orgCookieHelpers.setSelectedOrg(updatedOrg);
                    setSelectedOrg(updatedOrg);
                    toast.success("Logo başarıyla kaldırıldı.");
                    fetchData();
                } catch (error) {
                    toast.error(getErrorMessage(error, "Logo kaldırılamadı."));
                } finally {
                    setIsActionLoading(false);
                    closeConfirmDialog();
                }
            }
        });
    };

    return (
        <div className="p-6 max-w-7xl mx-auto h-full w-full">
            <div className="flex items-center justify-between mb-6">
                <div>
                    <h1 className="text-2xl font-bold text-slate-800 tracking-tight">
                        {isSettingsOpen ? 'Organizasyon Ayarları' : 'Organizasyon Üyeleri'}
                    </h1>
                    <p className="text-sm text-slate-500 mt-1">
                        {isSettingsOpen 
                            ? 'Organizasyon bilgilerinizi buradan güncelleyebilirsiniz.' 
                            : 'Üyeleri yönetin ve yeni üyeler davet edin.'}
                        {selectedOrg && <span className="font-medium text-slate-700 ml-1">({selectedOrg.name})</span>}
                    </p>
                </div>
                
                <div className="flex gap-2">
                    {selectedOrg ? (
                        <>
                            <Button
                                onClick={handleLeaveOrg}
                                variant="outline"
                                className="border-red-200 text-red-600 hover:bg-red-50"
                                disabled={isActionLoading}
                            >
                                <LogOut className="mr-2 h-4 w-4" />
                                Ayrıl
                            </Button>
                            {canManageUsers && (
                                <Button
                                    onClick={handleDeleteOrg}
                                    variant="outline"
                                    className="border-red-200 text-red-600 hover:bg-red-50"
                                    disabled={isActionLoading}
                                >
                                    <Trash2 className="mr-2 h-4 w-4" />
                                    Sil
                                </Button>
                            )}
                            {canEdit && (
                                <Button 
                                    onClick={() => setIsInviteModalOpen(true)} 
                                    className="bg-slate-900 text-white disabled:opacity-50 disabled:cursor-not-allowed"
                                    disabled={!canManageUsers}
                                >
                                    <UserPlus className="mr-2 h-4 w-4" />
                                    Üye Davet Et
                                </Button>
                            )}
                            <Button 
                                variant="outline" 
                                onClick={() => setIsSettingsOpen(!isSettingsOpen)}
                                className={isSettingsOpen ? 'bg-slate-100' : ''}
                            >
                                <Settings className="mr-2 h-4 w-4" />
                                {isSettingsOpen ? 'Üyeleri Gör' : 'Ayarlar'}
                            </Button>
                        </>
                    ) : (
                        <Button onClick={() => setIsCreateOrgModalOpen(true)} className="bg-slate-900 text-white">
                            <UserPlus className="mr-2 h-4 w-4" />
                            Organizasyon Oluştur
                        </Button>
                    )}
                </div>
            </div>

            <div className="bg-white border rounded-md shadow-sm">
                {isLoading ? (
                    <div className="p-8 text-center text-slate-500">Yükleniyor...</div>
                ) : isSettingsOpen && selectedOrg ? (
                    <div className="p-8 max-w-2xl">
                        <div className="space-y-8">
                            <div className="space-y-4 text-slate-800">
                                <div>
                                    <h3 className="text-lg font-semibold">Organizasyon İsmi</h3>
                                    <p className="text-sm text-slate-500">Organizasyonunuzun görünen ismini değiştirin.</p>
                                </div>
                                <div className="flex gap-3">
                                    <input 
                                        type="text" 
                                        value={editOrgName}
                                        onChange={(e) => setEditOrgName(e.target.value)}
                                        disabled={!canEdit || isUpdatingOrg}
                                        className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
                                        placeholder="Organizasyon İsmi"
                                    />
                                    <Button 
                                        onClick={handleUpdateOrgName} 
                                        disabled={!canEdit || isUpdatingOrg || !editOrgName.trim() || editOrgName === selectedOrg.name}
                                        className="shrink-0"
                                    >
                                        {isUpdatingOrg ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4 mr-2" />}
                                        Güncelle
                                    </Button>
                                </div>
                            </div>

                            <hr className="border-slate-100" />

                            <div className="space-y-4 text-slate-800">
                                <div>
                                    <h3 className="text-lg font-semibold">Organizasyon Logosu</h3>
                                    <p className="text-sm text-slate-500">Organizasyonunuzun her yerde görünen logosunu güncelleyin.</p>
                                </div>
                                
                                <div className="flex items-center gap-6">
                                    <div className="relative w-24 h-24 rounded-2xl overflow-hidden border-2 border-slate-100 bg-slate-50 flex items-center justify-center group/logo">
                                        {editLogoPreview ? (
                                            <img 
                                                src={editLogoPreview} 
                                                alt="Logo Preview" 
                                                className="w-full h-full object-cover" 
                                            />
                                        ) : (
                                            <SecureOrgLogo 
                                                orgCode={fullOrgData?.orgCode || ''} 
                                                orgName={selectedOrg.name}
                                                hasLogo={!!fullOrgData?.logoPath}
                                                className="w-full h-full object-cover"
                                                fallbackClassName="w-full h-full flex items-center justify-center bg-slate-50 text-3xl font-bold text-slate-300"
                                            />
                                        )}
                                        
                                        <label className={`absolute inset-0 bg-black/40 flex items-center justify-center opacity-0 group-hover/logo:opacity-100 transition-opacity ${canEdit ? 'cursor-pointer' : 'cursor-not-allowed'}`}>
                                            <Upload className="w-6 h-6 text-white" />
                                            {canEdit && <input type="file" className="hidden" accept="image/*" onChange={handleLogoChange} disabled={!canEdit} />}
                                        </label>
                                    </div>

                                    <div className="flex-1 space-y-3">
                                        <p className="text-xs text-slate-500">
                                            PNG, JPG veya WebP formatında. Maksimum dosya boyutu 2MB.
                                        </p>
                                        <div className="flex gap-2">
                                            {editLogo && canEdit && (
                                                <>
                                                    <Button size="sm" onClick={handleUpdateLogo} disabled={isUpdatingOrg}>
                                                        {isUpdatingOrg ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4 mr-2" />}
                                                        Logoyu Kaydet
                                                    </Button>
                                                    <Button size="sm" variant="ghost" onClick={() => { setEditLogo(null); setEditLogoPreview(null); }}>
                                                        İptal
                                                    </Button>
                                                </>
                                            )}
                                            {!editLogo && fullOrgData?.logoPath && canEdit && (
                                                <Button 
                                                    size="sm" 
                                                    variant="outline" 
                                                    onClick={handleRemoveLogo} 
                                                    disabled={isUpdatingOrg || isActionLoading}
                                                    className="border-red-200 text-red-600 hover:bg-red-50 hover:text-red-700"
                                                >
                                                    <Trash2 className="w-4 h-4 mr-2" />
                                                    Logoyu Kaldır
                                                </Button>
                                            )}
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                ) : selectedOrg ? (
                    <OrganizationMembersTable
                        data={members}
                        myRole={myRole || 'MEMBER'}
                        canManageUsers={canManageUsers}
                        currentUserEmail={currentUserEmail}
                        onRemove={handleRemoveMember}
                        onTransferAdminship={handleTransferAdminship}
                        onRefresh={fetchData}
                        orgCode={selectedOrg.orgCode}
                    />
                ) : (
                    <div className="p-12 text-center flex flex-col items-center justify-center">
                        <h3 className="text-lg font-medium text-slate-900 mb-2">Henüz Bir Organizasyonunuz Yok</h3>
                        <p className="text-slate-500 mb-6 max-w-sm">
                            Üyeleri yönetebilmek için önce bir organizasyon oluşturmalı veya davet kabul etmelisiniz.
                        </p>
                        <Button onClick={() => navigate({ to: '/organization-select' })} variant="outline">
                            Organizasyon Seç / Oluştur
                        </Button>
                    </div>
                )}
            </div>

            {selectedOrg && (
                <InviteMemberModal
                    isOpen={isInviteModalOpen}
                    onClose={() => setIsInviteModalOpen(false)}
                    orgCode={selectedOrg.orgCode}
                    onSuccess={handleInviteSuccess}
                />
            )}

            <CreateOrganizationModal
                isOpen={isCreateOrgModalOpen}
                onClose={() => setIsCreateOrgModalOpen(false)}
                onSuccess={() => {
                    setIsCreateOrgModalOpen(false);
                    fetchData();
                }}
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

            <Dialog open={isTransferLeaveModalOpen} onOpenChange={setIsTransferLeaveModalOpen}>
                <DialogContent className="sm:max-w-[450px]">
                    <DialogHeader>
                        <DialogTitle>Yetkiyi Devret ve Ayrıl</DialogTitle>
                        <DialogDescription>
                            Organizasyon ADMIN'i olduğunuz için ayrılmadan önce yetkiyi başka bir üyeye devretmelisiniz.
                        </DialogDescription>
                    </DialogHeader>

                    <div className="py-4 space-y-4">
                        <Label>Yeni ADMIN'i Seçin</Label>
                        <div className="max-h-[200px] overflow-y-auto border rounded-md divide-y">
                            {members
                                .filter(m => m.status === 'ACCEPTED' && m.email !== currentUserEmail)
                                .map((member) => (
                                    <div 
                                        key={member.memberId}
                                        onClick={() => setSelectedSuccessorId(member.memberId)}
                                        className={`p-3 flex items-center justify-between cursor-pointer transition-colors hover:bg-slate-50 ${selectedSuccessorId === member.memberId ? 'bg-primary/5 border-primary/20' : ''}`}
                                    >
                                        <div className="flex flex-col">
                                            <span className="text-sm font-medium text-slate-900">
                                                {member.firstName} {member.lastName}
                                            </span>
                                            <span className="text-xs text-slate-500">{member.email}</span>
                                        </div>
                                        {selectedSuccessorId === member.memberId && (
                                            <div className="w-2 h-2 rounded-full bg-primary" />
                                        )}
                                    </div>
                                ))
                            }
                        </div>
                    </div>

                    <DialogFooter>
                        <Button 
                            variant="outline" 
                            onClick={() => setIsTransferLeaveModalOpen(false)}
                            disabled={isActionLoading}
                        >
                            İptal
                        </Button>
                        <Button 
                            variant="destructive" 
                            onClick={handleTransferAndLeave}
                            disabled={isActionLoading || !selectedSuccessorId}
                        >
                            {isActionLoading ? (
                                <Loader2 className="w-4 h-4 animate-spin mr-2" />
                            ) : (
                                <LogOut className="w-4 h-4 mr-2" />
                            )}
                            Devret ve Ayrıl
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>
        </div>
    );
}
