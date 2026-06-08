import { useState } from 'react';
import { organizationService, type OrganizationRole } from '@/services/organizationService';
import { toast } from 'sonner';
import { getErrorMessage } from "@/utils/errorHandler";
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"

interface InviteMemberModalProps {
    isOpen: boolean;
    onClose: () => void;
    orgCode: string;
    onSuccess: () => void;
}

export function InviteMemberModal({ isOpen, onClose, orgCode, onSuccess }: InviteMemberModalProps) {
    const [email, setEmail] = useState('');
    const [role, setRole] = useState<OrganizationRole>('MEMBER');
    const [isLoading, setIsLoading] = useState(false);

    const handleInvite = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!email) {
            toast.error("Lütfen bir e-posta adresi girin.");
            return;
        }

        setIsLoading(true);
        try {
            await organizationService.inviteUser(orgCode, email, role);
            toast.success("Davet başarıyla gönderildi.");
            setEmail('');
            onSuccess();
        } catch (error) {
            toast.error(getErrorMessage(error, "Davet gönderilemedi."));
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <Dialog open={isOpen} onOpenChange={onClose}>
            <DialogContent className="sm:max-w-[425px]">
                <form onSubmit={handleInvite}>
                    <DialogHeader>
                        <DialogTitle>Yeni Üye Davet Et</DialogTitle>
                        <DialogDescription>
                            Organizasyonunuza katılmasını istediğiniz kişinin e-posta adresini ve rolünü belirleyin.
                        </DialogDescription>
                    </DialogHeader>
                    <div className="grid gap-4 py-4">
                        <div className="grid gap-2">
                            <Label htmlFor="email">E-posta Adresi</Label>
                            <Input
                                id="email"
                                type="email"
                                placeholder="ornek@sirket.com"
                                value={email}
                                onChange={(e) => setEmail(e.target.value)}
                                autoFocus
                            />
                        </div>
                        <div className="grid gap-2">
                            <Label htmlFor="role">Rol</Label>
                            <select 
                                id="role"
                                className="flex h-10 w-full rounded-md border border-slate-200 bg-white px-3 py-2 text-sm ring-offset-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-950 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
                                value={role} 
                                onChange={(e) => setRole(e.target.value as OrganizationRole)}
                            >
                                <option value="MEMBER">Üye</option>
                                <option value="MANAGER">Yönetici</option>
                            </select>
                            <p className="text-[11px] text-slate-500">
                                Yöneticiler organizasyon ayarlarını düzenleyebilir. Üyeler temel özellikleri kullanabilir.
                            </p>
                        </div>
                    </div>
                    <DialogFooter>
                        <Button type="button" variant="outline" onClick={onClose} disabled={isLoading}>
                            İptal
                        </Button>
                        <Button type="submit" disabled={isLoading} className="bg-slate-900 hover:bg-slate-800 text-white">
                            {isLoading ? 'Gönderiliyor...' : 'Davet Gönder'}
                        </Button>
                    </DialogFooter>
                </form>
            </DialogContent>
        </Dialog>
    );
}
