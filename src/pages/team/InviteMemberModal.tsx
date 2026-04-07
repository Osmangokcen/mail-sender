import { useState } from 'react';
import { teamService } from '@/services/teamService';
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
    teamId: number;
    onSuccess: () => void;
}

export function InviteMemberModal({ isOpen, onClose, teamId, onSuccess }: InviteMemberModalProps) {
    const [email, setEmail] = useState('');
    const [isLoading, setIsLoading] = useState(false);

    const handleInvite = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!email) {
            toast.error("Lütfen bir e-posta adresi girin.");
            return;
        }

        setIsLoading(true);
        try {
            await teamService.inviteUser({ teamId, email });
            toast.success("Davet başarıyla gönderildi.");
            setEmail('');
            onSuccess();
        } catch (error) {
            console.error("Davet gönderilirken hata:", error);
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
                            Ekibinize katılmasını istediğiniz kişinin e-posta adresini girin.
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
