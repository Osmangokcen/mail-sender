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

interface CreateTeamModalProps {
    isOpen: boolean;
    onClose: () => void;
    onSuccess: () => void;
}

export function CreateTeamModal({ isOpen, onClose, onSuccess }: CreateTeamModalProps) {
    const [teamName, setTeamName] = useState('');
    const [isLoading, setIsLoading] = useState(false);

    const handleCreate = async (e: React.FormEvent) => {
        e.preventDefault();
        const trimmedName = teamName.trim();
        if (!trimmedName) {
            toast.error("Lütfen bir takım adı girin.");
            return;
        }

        setIsLoading(true);
        try {
            await teamService.createTeam({ name: trimmedName });
            toast.success("Takım başarıyla oluşturuldu.");
            setTeamName('');
            onSuccess();
        } catch (error) {
            console.error("Takım oluşturulurken hata:", error);
            toast.error(getErrorMessage(error, "Takım oluşturulamadı."));
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <Dialog open={isOpen} onOpenChange={onClose}>
            <DialogContent className="sm:max-w-[425px]">
                <form onSubmit={handleCreate}>
                    <DialogHeader>
                        <DialogTitle>Yeni Takım Oluştur</DialogTitle>
                        <DialogDescription>
                            Birlikte çalışmak üzere yeni bir takım oluşturun.
                        </DialogDescription>
                    </DialogHeader>
                    <div className="grid gap-4 py-4">
                        <div className="grid gap-2">
                            <Label htmlFor="teamName">Takım Adı</Label>
                            <Input
                                id="teamName"
                                type="text"
                                placeholder="Örn: Aselsis Ekibi"
                                value={teamName}
                                onChange={(e) => setTeamName(e.target.value)}
                                autoFocus
                            />
                        </div>
                    </div>
                    <DialogFooter>
                        <Button type="button" variant="outline" onClick={onClose} disabled={isLoading}>
                            İptal
                        </Button>
                        <Button type="submit" disabled={isLoading} className="bg-slate-900 hover:bg-slate-800 text-white">
                            {isLoading ? 'Oluşturuluyor...' : 'Oluştur'}
                        </Button>
                    </DialogFooter>
                </form>
            </DialogContent>
        </Dialog>
    );
}
