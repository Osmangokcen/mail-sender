import { useState } from 'react';
import { organizationService } from '@/services/organizationService';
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

interface CreateOrganizationModalProps {
    isOpen: boolean;
    onClose: () => void;
    onSuccess: () => void;
}

export function CreateOrganizationModal({ isOpen, onClose, onSuccess }: CreateOrganizationModalProps) {
    const [name, setName] = useState('');
    const [isLoading, setIsLoading] = useState(false);

    const handleCreate = async (e: React.FormEvent) => {
        e.preventDefault();
        const trimmedName = name.trim();
        if (!trimmedName) {
            toast.error("Lütfen bir organizasyon adı girin.");
            return;
        }

        setIsLoading(true);
        try {
            await organizationService.createOrganization(trimmedName);
            toast.success("Organizasyon başarıyla oluşturuldu.");
            setName('');
            onSuccess();
        } catch (error) {
            toast.error(getErrorMessage(error, "Organizasyon oluşturulamadı."));
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <Dialog open={isOpen} onOpenChange={onClose}>
            <DialogContent className="sm:max-w-[425px]">
                <form onSubmit={handleCreate}>
                    <DialogHeader>
                        <DialogTitle>Yeni Organizasyon Oluştur</DialogTitle>
                        <DialogDescription>
                            Ekibinizle birlikte çalışmak için yeni bir organizasyon oluşturun.
                        </DialogDescription>
                    </DialogHeader>
                    <div className="grid gap-4 py-4">
                        <div className="grid gap-2">
                            <Label htmlFor="orgName">Organizasyon Adı</Label>
                            <Input
                                id="orgName"
                                type="text"
                                placeholder="Örn: Aselsis Pazarlama"
                                value={name}
                                onChange={(e) => setName(e.target.value)}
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
