import { useState } from "react"
import { useQuery } from "@tanstack/react-query"
import { mailConfigService, type MailConfigResponse, type MailConfigRequest } from "@/services/mailConfigService"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Loader2, Plus, Server, Pencil, Trash2, Save, X, FlaskConical, CheckCircle2 } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { toast } from "sonner"
import { getErrorMessage } from "@/utils/errorHandler"
import { ConfirmActionModal } from "@/pages/organization/ConfirmActionModal"
import { useRole } from "@/components/common/RoleContext"

const emptyForm: MailConfigRequest = {
    title: "",
    type: "SMTP",
    host: "",
    port: 587,
    useSSL: false,
    username: "",
    password: "",
    default: false,
};

export function MailConfigsPage() {
    const { canEdit } = useRole();
    const { data: configs, isLoading, error, refetch } = useQuery({
        queryKey: ['mailConfigs'],
        queryFn: mailConfigService.getMailConfigs,
    });

    const [isAddModalOpen, setIsAddModalOpen] = useState(false);
    const [addForm, setAddForm] = useState<MailConfigRequest>(emptyForm);
    const [isViewModalOpen, setIsViewModalOpen] = useState(false);
    const [selectedConfig, setSelectedConfig] = useState<MailConfigResponse | null>(null);
    const [isEditMode, setIsEditMode] = useState(false);
    const [editForm, setEditForm] = useState<MailConfigRequest>(emptyForm);
    const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
    const [configToDelete, setConfigToDelete] = useState<number | null>(null);
    const [isDeleting, setIsDeleting] = useState(false);
    const [isTesting, setIsTesting] = useState(false);

    const handleOpenViewModal = (config: MailConfigResponse) => {
        setSelectedConfig(config);
        setEditForm({
            title: config.title,
            type: "SMTP",
            host: config.host || "",
            port: config.port || 587,
            useSSL: config.useSSL || false,
            username: config.username || "",
            password: "",
            default: config.default || false,
        });
        setIsEditMode(false);
        setIsViewModalOpen(true);
    };

    const validateForm = (form: MailConfigRequest) => {
        if (!form.title) {
            toast.error("Lütfen başlık alanını doldurun.");
            return false;
        }
        if (!form.host || !form.username || !form.password) {
            toast.error("Host, Kullanıcı Adı ve Şifre zorunludur.");
            return false;
        }
        return true;
    };

    const handleAddService = async () => {
        if (!validateForm(addForm)) return;
        setIsTesting(true);
        try {
            toast.info("Bağlantı test ediliyor...");
            await mailConfigService.testConnection(addForm);
            
            await mailConfigService.addService(addForm);
            toast.success("Servis başarıyla eklendi.");
            setIsAddModalOpen(false);
            setAddForm({ ...emptyForm });
            refetch();
        } catch (err: unknown) {
            const message = getErrorMessage(err, "İşlem başarısız.");
            toast.error(message);
        } finally {
            setIsTesting(false);
        }
    };

    const handleUpdateService = async () => {
        if (!selectedConfig?.id) return;
        if (!validateForm(editForm)) return;
        setIsTesting(true);
        try {
            toast.info("Bağlantı test ediliyor...");
            await mailConfigService.testConnection(editForm);

            await mailConfigService.updateService(selectedConfig.id, editForm);
            toast.success("Servis başarıyla güncellendi.");
            setIsEditMode(false);
            refetch();
            setSelectedConfig({ ...selectedConfig, ...editForm } as MailConfigResponse);
        } catch (err: unknown) {
            const message = getErrorMessage(err, "İşlem başarısız.");
            toast.error(message);
        } finally {
            setIsTesting(false);
        }
    };

    const confirmDeleteService = async () => {
        if (configToDelete === null) return;
        setIsDeleting(true);
        try {
            await mailConfigService.deleteService(configToDelete);
            toast.success("Servis başarıyla silindi.");
            setIsDeleteModalOpen(false);
            setConfigToDelete(null);
            setIsViewModalOpen(false);
            setSelectedConfig(null);
            refetch();
        } catch (err: unknown) {
            const message = getErrorMessage(err, "Servis silinemedi.");
            toast.error(message);
        } finally {
            setIsDeleting(false);
        }
    };

    const handleTestConnection = async (form: MailConfigRequest) => {
        if (!form.host || !form.username || !form.password) {
            toast.error("Test için Host, Kullanıcı Adı ve Şifre alanları doldurulmalıdır.");
            return;
        }
        setIsTesting(true);
        try {
            const result = await mailConfigService.testConnection(form);
            toast.success("Bağlantı başarılı: " + result);
        } catch (err: unknown) {
            const message = getErrorMessage(err, "Bağlantı testi başarısız.");
            toast.error(message);
        } finally {
            setIsTesting(false);
        }
    };

    if (isLoading) return <div className="flex items-center justify-center p-12"><Loader2 className="h-8 w-8 animate-spin text-muted-foreground" /></div>;
    if (error) return <div className="p-8 text-center text-red-500">Konfigürasyonlar yüklenirken bir hata oluştu.</div>;

    const renderFormFields = (form: MailConfigRequest, setForm: (val: MailConfigRequest) => void, isEdit: boolean) => {
        return (
            <div className="grid gap-4 py-4 px-1">
                <div className="grid gap-2">
                    <Label>Başlık <span className="text-red-500">*</span></Label>
                    <Input 
                        value={form.title} 
                        disabled={!canEdit}
                        onChange={(e) => setForm({ ...form, title: e.target.value })} 
                    />
                </div>

                <div className="grid grid-cols-2 gap-4">
                    <div className="grid gap-2">
                        <Label>Host <span className="text-red-500">*</span></Label>
                        <Input 
                            value={form.host} 
                            disabled={!canEdit}
                            onChange={(e) => setForm({ ...form, host: e.target.value })} 
                        />
                    </div>
                    <div className="grid gap-2">
                        <Label>Port</Label>
                        <Input 
                            type="number" 
                            value={form.port} 
                            disabled={!canEdit}
                            onChange={(e) => setForm({ ...form, port: Number(e.target.value) })} 
                        />
                    </div>
                </div>
                <div className="grid gap-2">
                    <Label>Kullanıcı Adı (E-posta) <span className="text-red-500">*</span></Label>
                    <Input 
                        value={form.username} 
                        disabled={!canEdit}
                        onChange={(e) => setForm({ ...form, username: e.target.value })} 
                    />
                </div>
                <div className="grid gap-2">
                    <Label>Şifre / Uygulama Anahtarı <span className="text-red-500">*</span></Label>
                    <Input 
                        type="password" 
                        value={form.password} 
                        disabled={!canEdit}
                        onChange={(e) => setForm({ ...form, password: e.target.value })} 
                    />
                </div>
                <div className="flex items-center gap-3">
                    <input
                        type="checkbox"
                        id={`ssl-${isEdit ? 'edit' : 'add'}`}
                        className="h-4 w-4 rounded accent-primary disabled:opacity-50"
                        checked={form.useSSL}
                        disabled={!canEdit}
                        onChange={(e) => setForm({ ...form, useSSL: e.target.checked })}
                    />
                    <Label htmlFor={`ssl-${isEdit ? 'edit' : 'add'}`} className={!canEdit ? 'opacity-50 cursor-not-allowed' : ''}>SSL Kullan</Label>
                </div>

                <div className="h-px bg-slate-100 my-2"></div>

                <div className={`flex items-center gap-3 p-3 rounded border mt-1 ${!canEdit ? 'bg-slate-50 border-slate-100' : 'bg-blue-50/50 border-blue-100'}`}>
                    <input
                        type="checkbox"
                        id={`default-${isEdit ? 'edit' : 'add'}`}
                        className="h-4 w-4 rounded accent-primary disabled:opacity-50"
                        checked={form.default}
                        disabled={!canEdit}
                        onChange={(e) => setForm({ ...form, default: e.target.checked })}
                    />
                    <Label htmlFor={`default-${isEdit ? 'edit' : 'add'}`} className={`${!canEdit ? 'text-slate-400 cursor-not-allowed' : 'text-blue-900 cursor-pointer'}`}>
                        Bu ayarı Varsayılan Servis olarak belirle
                    </Label>
                </div>
            </div>
        );
    };

    return (
        <div className="p-8 max-w-7xl mx-auto space-y-6">
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-3xl font-bold tracking-tight">Mail Servisleri</h1>
                    <p className="text-muted-foreground mt-2">
                        Uygulamanın e-posta gönderimi yaparken kullandığı sunucu ayarları.
                    </p>
                </div>
                <Dialog open={isAddModalOpen} onOpenChange={setIsAddModalOpen}>
                    <DialogTrigger asChild>
                        <Button className="gap-2" disabled={!canEdit}>
                            <Plus className="h-4 w-4" />
                            Yeni Servis Ekle
                        </Button>
                    </DialogTrigger>
                    <DialogContent className="sm:max-w-[500px]">
                        <DialogHeader>
                            <DialogTitle>Yeni Mail Servisi Ekle</DialogTitle>
                            <DialogDescription>SMTP sunucu ayarlarınızı tanımlayın.</DialogDescription>
                        </DialogHeader>
                        {renderFormFields(addForm, setAddForm, false)}
                        <DialogFooter className="flex flex-col sm:flex-row justify-between gap-2 sm:gap-0 mt-2">
                            <Button variant="outline" onClick={() => handleTestConnection(addForm)} disabled={isTesting} className="gap-2 w-full sm:w-auto">
                                {isTesting ? <Loader2 className="h-4 w-4 animate-spin" /> : <FlaskConical className="h-4 w-4" />}
                                Test Et
                            </Button>
                            <div className="flex gap-2 w-full sm:w-auto">
                                <Button variant="outline" onClick={() => setIsAddModalOpen(false)} className="w-full sm:w-auto">İptal</Button>
                                <Button onClick={handleAddService} disabled={!canEdit || isTesting} className="w-full sm:w-auto">Kaydet</Button>
                            </div>
                        </DialogFooter>
                    </DialogContent>
                </Dialog>

                <Dialog open={isViewModalOpen} onOpenChange={setIsViewModalOpen}>
                    <DialogContent className="sm:max-w-[500px]">
                        <DialogHeader>
                            <DialogTitle>{isEditMode ? "Servisi Düzenle" : "Servis Detayı"}</DialogTitle>
                            <DialogDescription>
                                {isEditMode ? "Bilgileri güncelleyebilirsiniz." : `${selectedConfig?.title} servis detayları.`}
                            </DialogDescription>
                        </DialogHeader>
                        {selectedConfig && (
                            <>
                                {isEditMode ? renderFormFields(editForm, setEditForm, true) : (
                                    <div className="grid gap-4 py-4 px-1">
                                        <div className="flex items-center gap-2 mb-2">
                                            {selectedConfig.default && (
                                                <span className="px-2 py-1 text-xs font-semibold bg-green-100 text-green-700 rounded-md flex items-center gap-1">
                                                    <CheckCircle2 className="h-3 w-3" /> Varsayılan
                                                </span>
                                            )}
                                        </div>
                                        <div className="grid gap-1">
                                            <Label className="text-muted-foreground text-xs">Başlık</Label>
                                            <p className="font-semibold text-base">{selectedConfig.title}</p>
                                        </div>
                                        <div className="grid grid-cols-2 gap-4">
                                            <div className="grid gap-1">
                                                <Label className="text-muted-foreground text-xs">Host</Label>
                                                <p className="text-sm">{selectedConfig.host}</p>
                                            </div>
                                            <div className="grid gap-1">
                                                <Label className="text-muted-foreground text-xs">Port</Label>
                                                <p className="text-sm">{selectedConfig.port}</p>
                                            </div>
                                        </div>
                                        <div className="grid gap-1">
                                            <Label className="text-muted-foreground text-xs">Kullanıcı Adı</Label>
                                            <p className="text-sm">{selectedConfig.username}</p>
                                        </div>
                                        <div className="grid gap-1 mt-1">
                                            <span className={`inline-flex items-center rounded-full px-2.5 py-1 text-xs font-medium w-max ${selectedConfig.useSSL ? 'bg-green-50 text-green-700 ring-1 ring-inset ring-green-600/20' : 'bg-gray-100 text-gray-700'}`}>
                                                SSL: {selectedConfig.useSSL ? "Aktif" : "Pasif"}
                                            </span>
                                        </div>
                                    </div>
                                )}
                                <DialogFooter className="flex flex-col sm:flex-row justify-between gap-2 sm:gap-0 mt-2">
                                    {!isEditMode ? (
                                        <>
                                            <Button 
                                                variant="outline" 
                                                onClick={() => { if (selectedConfig?.id !== undefined) { setConfigToDelete(selectedConfig.id); setIsDeleteModalOpen(true); } }} 
                                                className="gap-2 text-red-600 hover:text-red-700 hover:bg-red-50 border-gray-300 w-full sm:w-auto"
                                                disabled={!canEdit}
                                            >
                                                <Trash2 className="h-4 w-4" /> Servisi Sil
                                            </Button>
                                            <div className="flex gap-2 w-full sm:w-auto">
                                                <Button 
                                                    onClick={() => setIsEditMode(true)} 
                                                    className="gap-2 w-full sm:w-auto"
                                                    disabled={!canEdit}
                                                >
                                                    <Pencil className="h-4 w-4" /> Düzenle
                                                </Button>
                                                <Button variant="outline" onClick={() => setIsViewModalOpen(false)} className="w-full sm:w-auto">Kapat</Button>
                                            </div>
                                        </>
                                    ) : (
                                        <>
                                            <div className="hidden sm:block"></div>
                                            <div className="flex gap-2 w-full sm:w-auto">
                                                <Button variant="outline" onClick={() => handleTestConnection(editForm)} disabled={isTesting} className="gap-2 w-full sm:w-auto">
                                                    {isTesting ? <Loader2 className="h-4 w-4 animate-spin" /> : <FlaskConical className="h-4 w-4" />}
                                                    Test Et
                                                </Button>
                                                <Button variant="outline" onClick={() => setIsEditMode(false)} className="gap-2 w-full sm:w-auto">
                                                    <X className="h-4 w-4" /> İptal
                                                </Button>
                                                <Button onClick={handleUpdateService} className="gap-2 w-full sm:w-auto">
                                                    <Save className="h-4 w-4" /> Kaydet
                                                </Button>
                                            </div>
                                        </>
                                    )}
                                </DialogFooter>
                            </>
                        )}
                    </DialogContent>
                </Dialog>
            </div>

            <Card>
                <CardHeader>
                    <CardTitle>Mevcut Konfigürasyonlar</CardTitle>
                    <CardDescription>
                        Eklediğiniz SMTP sunucu ayarlarını buradan yönetebilirsiniz.
                    </CardDescription>
                </CardHeader>
                <CardContent>
                    <Table>
                        <TableHeader>
                            <TableRow>
                                <TableHead>Başlık</TableHead>
                                <TableHead>Bağlantı Adresi (Host)</TableHead>
                                <TableHead>Kullanıcı Adı</TableHead>
                                <TableHead className="text-right">Durum</TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {configs?.length === 0 && (
                                <TableRow>
                                    <TableCell colSpan={4} className="text-center text-muted-foreground py-10">
                                        Henüz kayıtlı bir servis bulunmuyor.
                                    </TableCell>
                                </TableRow>
                            )}
                            {configs?.map((config) => (
                                <TableRow
                                    key={config.id || config.title}
                                    className="cursor-pointer hover:bg-slate-50 transition-colors"
                                    onClick={() => handleOpenViewModal(config)}
                                >
                                    <TableCell className="font-medium">
                                        <div className="flex items-center gap-2">
                                            <Server className="h-4 w-4 text-slate-400" />
                                            {config.title}
                                        </div>
                                    </TableCell>
                                    <TableCell className="text-muted-foreground">{config.host}</TableCell>
                                    <TableCell className="text-sm">
                                        {config.username}
                                    </TableCell>
                                    <TableCell className="text-right">
                                        {config.default ? (
                                            <span className="inline-flex items-center gap-1 bg-green-100 text-green-700 px-2 py-1 rounded-md text-xs font-semibold">
                                                <CheckCircle2 className="h-3 w-3" /> Varsayılan
                                            </span>
                                        ) : (
                                            <span className="text-muted-foreground text-xs">-</span>
                                        )}
                                    </TableCell>
                                </TableRow>
                            ))}
                        </TableBody>
                    </Table>
                </CardContent>
            </Card>

            <ConfirmActionModal
                isOpen={isDeleteModalOpen}
                onClose={() => !isDeleting && setIsDeleteModalOpen(false)}
                onConfirm={confirmDeleteService}
                title="Servisi Sil"
                description="Bu servis kalıcı olarak veritabanından silinecek. Silmek istediğinize emin misiniz?"
                confirmText="Sil"
                isDestructive={true}
                isLoading={isDeleting}
            />
        </div>
    )
}
