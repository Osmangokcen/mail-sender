import { useQuery } from "@tanstack/react-query"
import { templateService, type TemplateResponse } from "@/services/templateService"
import { mailConfigService } from "@/services/mailConfigService"
import { mailService } from "@/services/mailService"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Loader2, FileText, Plus, Trash2, Pencil, Save, X, Mail, Send, Settings2, Play, Link as LinkIcon } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { useMemo, useEffect, useState } from "react"
import { toast } from "sonner"
import { getErrorMessage } from "@/utils/errorHandler"
import { ConfirmActionModal } from "@/pages/organization/ConfirmActionModal"
import { useRole } from "@/components/common/RoleContext"


type TabType = "email" | "autoreply" | "settings" | "test";

export function TemplatesPage() {
    const { canEdit } = useRole();
    const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
    const [activeTab, setActiveTab] = useState<TabType>("email");

    // Main Template Create States
    const [name, setName] = useState("");
    const [subject, setSubject] = useState("");
    const [toEmail, setToEmail] = useState("");
    const [toName, setToName] = useState("");
    const [fromName, setFromName] = useState("");
    const [fromEmail, setFromEmail] = useState("");
    const [replyTo, setReplyTo] = useState("");
    const [bcc, setBcc] = useState("");
    const [cc, setCc] = useState("");
    const [content, setContent] = useState("");
    const [domainsInput, setDomainsInput] = useState("");

    // Auto-Reply Create State
    const [autoReplyTemplateId, setAutoReplyTemplateId] = useState<string>("");

    const [selectedTemplate, setSelectedTemplate] = useState<TemplateResponse | null>(null);
    const [isViewModalOpen, setIsViewModalOpen] = useState(false);

    // Edit states (Main)
    const [isEditMode, setIsEditMode] = useState(false);
    const [editName, setEditName] = useState("");
    const [editSubject, setEditSubject] = useState("");
    const [editToEmail, setEditToEmail] = useState("");
    const [editToName, setEditToName] = useState("");
    const [editFromName, setEditFromName] = useState("");
    const [editFromEmail, setEditFromEmail] = useState("");
    const [editReplyTo, setEditReplyTo] = useState("");
    const [editBcc, setEditBcc] = useState("");
    const [editCc, setEditCc] = useState("");
    const [editContent, setEditContent] = useState("");
    const [editDomainsInput, setEditDomainsInput] = useState("");

    // Edit states (Auto Reply)
    const [editAutoReplyTemplateId, setEditAutoReplyTemplateId] = useState<string>("");

    // Test states
    const [testMailConfigId, setTestMailConfigId] = useState<number>(0);
    const [testEmail, setTestEmail] = useState("");
    const [testVariables, setTestVariables] = useState<Record<string, string>>({});
    const [isTesting, setIsTesting] = useState(false);
    const [testResult, setTestResult] = useState<string | null>(null);
    const [testStatus, setTestStatus] = useState<"success" | "warning" | "error" | null>(null);

    // Email preview toggle
    const [showEmailPreview, setShowEmailPreview] = useState(false);

    // Custom delete modal states
    const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
    const [templateToDelete, setTemplateToDelete] = useState<string | null>(null);
    const [isDeleting, setIsDeleting] = useState(false);

    const { data: templates, isLoading, error, refetch } = useQuery({
        queryKey: ['templates'],
        queryFn: templateService.getTemplates,
    });

    const { data: configs } = useQuery({
        queryKey: ['mailConfigs'],
        queryFn: mailConfigService.getMailConfigs,
    });

    useEffect(() => {
        if (configs && testMailConfigId === 0) {
            const defaultConfig = configs.find(c => c.default);
            if (defaultConfig?.id) setTestMailConfigId(defaultConfig.id as number);
        }
    }, [configs, testMailConfigId]);

    const activeVariables = useMemo(() => {
        if (!selectedTemplate?.content) return [];

        const regex = /\{\{\s*([a-zA-Z0-9_.-]+)\s*\}\}/g;

        // Scan main template
        const mainMatches = Array.from(selectedTemplate.content.matchAll(regex));
        let vars = mainMatches.map(m => m[1]);

        // Scan auto-reply template if linked
        if (selectedTemplate.autoReplyTemplateId && templates) {
            const autoReplyTemplate = templates.find(t => t.id === selectedTemplate.autoReplyTemplateId);
            if (autoReplyTemplate?.content) {
                const autoReplyMatches = Array.from(autoReplyTemplate.content.matchAll(regex));
                const autoReplyVars = autoReplyMatches.map(m => m[1]);
                vars = [...vars, ...autoReplyVars];
            }
        }

        return Array.from(new Set(vars));
    }, [selectedTemplate, templates]);

    const resetCreateState = () => {
        setName(""); setSubject(""); setToEmail(""); setToName("");
        setFromName(""); setFromEmail(""); setReplyTo(""); setBcc("");
        setCc(""); setContent(""); setDomainsInput("");
        setAutoReplyTemplateId("");
        setActiveTab("email");
    }

    const handleInsertUnsubscribeLink = (currentStr: string, setStr: (val: string) => void) => {
        if (!canEdit) return;
        const baseUrl = window.location.origin;
        // Kullanıcıların uygulamayı test/prod ortamında farklı URL'lerde çalıştırabileceğini hesaba katarak
        // window.location.origin ile dinamik alıyoruz. Backend'deki Unsubscribe API'si {{email}}, {{token}} ve {{templateId}} kullanacak.
        const unsubscribeHtml = `\n<br><br>\n<div style="text-align: center; margin-top: 30px; padding-top: 20px; border-top: 1px solid #eee; font-size: 12px; color: #777;">\n  Bu tür e-postaları artık almak istemiyorsanız <a href="${baseUrl}/unsubscribe?email={{email}}&token={{token}}&templateId={{templateId}}" style="color: #666; text-decoration: underline;">buraya tıklayarak abonelikten ayrılabilirsiniz</a>.\n</div>`;
        setStr(currentStr + unsubscribeHtml);
        toast.success("Abonelikten ayrılma bağlantısı eklendi.");
    };

    const handleCreateTemplate = async () => {
        if (!name) {
            toast.error("Lütfen şablona bir isim verin (Ayarlar sekmesi).");
            setActiveTab("settings");
            return;
        }
        if (!subject) {
            toast.error("Lütfen e-posta konusunu doldurun (Email sekmesi).");
            setActiveTab("email");
            return;
        }
        if (!content) {
            toast.error("Lütfen HTML içeriğini doldurun (Email sekmesi).");
            setActiveTab("email");
            return;
        }

        const allowedDomains = domainsInput.split(",").map(d => d.trim()).filter(d => d.length > 0);

        try {
            const mainTemplateResult = await templateService.createTemplate({
                name, subject, content, allowedDomains,
                toEmail: toEmail || undefined, toName: toName || undefined,
                fromName: fromName || undefined, fromEmail: fromEmail || undefined,
                replyTo: replyTo || undefined, bcc: bcc || undefined, cc: cc || undefined,
            });

            if (autoReplyTemplateId) {
                await templateService.updateAutoReply(mainTemplateResult.id, autoReplyTemplateId);
            }

            toast.success("Şablon başarıyla oluşturuldu.");
            setIsCreateModalOpen(false);
            resetCreateState();
            refetch();
        } catch (err: unknown) {
            const message = getErrorMessage(err, "Şablon oluşturulamadı.");
            toast.error(message);
        }
    };

    const confirmDeleteTemplate = async () => {
        if (!templateToDelete) return;

        setIsDeleting(true);
        try {
            await templateService.deleteTemplate(templateToDelete);
            toast.success("Şablon başarıyla silindi.");
            setIsDeleteModalOpen(false);
            setTemplateToDelete(null);
            setIsViewModalOpen(false);
            setSelectedTemplate(null);
            refetch();
        } catch (err: unknown) {
            const message = getErrorMessage(err, "Şablon silinemedi.");
            toast.error(message);
        } finally {
            setIsDeleting(false);
        }
    };

    const handleDeleteClick = (templateId: string) => {
        setTemplateToDelete(templateId);
        setIsDeleteModalOpen(true);
    };

    const handleOpenViewModal = (template: TemplateResponse) => {
        setSelectedTemplate(template);
        setEditName(template.name || "");
        setEditSubject(template.subject || "");
        setEditToEmail(template.toEmail || "");
        setEditToName(template.toName || "");
        setEditFromName(template.fromName || "");
        setEditFromEmail(template.fromEmail || "");
        setEditReplyTo(template.replyTo || "");
        setEditBcc(template.bcc || "");
        setEditCc(template.cc || "");
        setEditContent(template.content || "");
        setEditDomainsInput(template.allowedDomains ? template.allowedDomains.join(", ") : "");
        setEditAutoReplyTemplateId(template.autoReplyTemplateId || "");

        // Reset test states
        setTestEmail("");
        setTestVariables({});
        setTestResult(null);
        setTestStatus(null);
        if (configs) {
            const defaultConfig = configs.find(c => c.default);
            if (defaultConfig?.id) setTestMailConfigId(defaultConfig.id as number);
        }

        setActiveTab("email");
        setIsEditMode(false);
        setIsViewModalOpen(true);
    };

    const handleUpdateTemplate = async () => {
        if (!selectedTemplate) return;
        if (!editName || !editSubject || !editContent) {
            toast.error("Lütfen şablon adı, konusu ve içeriğini doldurun.");
            setActiveTab("email");
            return;
        }

        const allowedDomains = editDomainsInput.split(",").map(d => d.trim()).filter(d => d.length > 0);

        try {
            await templateService.updateTemplate(selectedTemplate.id, {
                name: editName, subject: editSubject, content: editContent, allowedDomains,
                toEmail: editToEmail || undefined, toName: editToName || undefined,
                fromName: editFromName || undefined, fromEmail: editFromEmail || undefined,
                replyTo: editReplyTo || undefined, bcc: editBcc || undefined, cc: editCc || undefined,
            });

            if (editAutoReplyTemplateId !== (selectedTemplate.autoReplyTemplateId || "")) {
                await templateService.updateAutoReply(selectedTemplate.id, editAutoReplyTemplateId || null);
            }

            toast.success("Şablon başarıyla güncellendi.");
            setIsEditMode(false);
            refetch();
            setSelectedTemplate({ ...selectedTemplate, name: editName, subject: editSubject, toEmail: editToEmail || undefined, toName: editToName || undefined, fromName: editFromName || undefined, fromEmail: editFromEmail || undefined, replyTo: editReplyTo || undefined, bcc: editBcc || undefined, cc: editCc || undefined, content: editContent, allowedDomains, autoReplyTemplateId: editAutoReplyTemplateId || undefined });
        } catch (err: unknown) {
            const message = getErrorMessage(err, "Şablon güncellenemedi.");
            toast.error(message);
        }
    };

    const handleTestEmail = async () => {
        if (!testMailConfigId) {
            toast.error("Lütfen test için bir mail servisi (Use Service) seçin.");
            return;
        }

        let finalToEmail = testEmail.trim();

        if (!finalToEmail && testVariables["email"]) {
            finalToEmail = testVariables["email"].trim();
        }

        if (!finalToEmail && selectedTemplate?.toEmail) {
            finalToEmail = selectedTemplate.toEmail;
        }

        if (!finalToEmail) {
            toast.error("Alıcı adresi belirlenemedi. Lütfen 'Alıcı (To)' alanını doldurun veya şablona bir alıcı email adresi tanımlayın.");
            return;
        }

        setIsTesting(true);
        try {

            const template_params: Record<string, string> = { ...testVariables };
            if (finalToEmail) {
                template_params["email"] = finalToEmail;
            }

            if (activeVariables.includes("token") && !template_params["token"]) {
                const randomId = Math.random().toString(36).substring(2, 10);
                template_params["token"] = `test_sub_${randomId}`;
            }

            const response = await mailService.sendMail({
                mailConfigId: testMailConfigId,
                templateId: selectedTemplate!.id,
                to: finalToEmail,
                variables: template_params
            });

            // DispatchSummary: { total, success, suppressed, failed, status, suppressedEmails }
            const isSuppressed = response.status === "SUPPRESSED" || response.suppressed > 0;
            const resultMsg = isSuppressed
                ? `Bu e-posta adresi engelleme listesinde. (Engellenen: ${response.suppressedEmails?.join(", ") || "-"})`
                : `Gönderim tamamlandı. Başarılı: ${response.success}/${response.total}`;
            setTestStatus(isSuppressed ? "warning" : "success");
            setTestResult(resultMsg);

            if (isSuppressed) {
                toast.warning(resultMsg, {
                    duration: 5000
                });
            } else {
                toast.success("E-posta başarılı bir şekilde gönderildi");
            }
        } catch (err: unknown) {
            const message = getErrorMessage(err, "Test gönderimi başarısız oldu.");
            setTestStatus("error");
            setTestResult(message);
            toast.error(message);
        } finally {
            setIsTesting(false);
        }
    };

    const getTemplateNameById = (id: string) => {
        return templates?.find(t => t.id === id)?.name || "Bilinmeyen Şablon";
    };

    const renderTabsNav = (isEdit: boolean) => (
        <div className="flex space-x-1 bg-slate-100 p-1 rounded-lg mb-6 w-full sm:max-w-md">
            <button
                type="button"
                onClick={() => setActiveTab("email")}
                className={`flex-1 flex justify-center items-center gap-2 py-1.5 text-sm font-medium rounded-md transition-all ${activeTab === 'email' ? 'bg-white text-primary shadow-sm' : 'text-slate-500 hover:text-slate-700'}`}
            >
                <Mail className="h-4 w-4" />
                Email
            </button>
            <button
                type="button"
                onClick={() => setActiveTab("autoreply")}
                className={`flex-1 flex justify-center items-center gap-2 py-1.5 text-sm font-medium rounded-md transition-all ${activeTab === 'autoreply' ? 'bg-white text-primary shadow-sm' : 'text-slate-500 hover:text-slate-700'}`}
            >
                <Send className="h-4 w-4" />
                Auto-Reply
            </button>
            <button
                type="button"
                onClick={() => setActiveTab("settings")}
                className={`flex-1 flex justify-center items-center gap-2 py-1.5 text-sm font-medium rounded-md transition-all ${activeTab === 'settings' ? 'bg-white text-primary shadow-sm' : 'text-slate-500 hover:text-slate-700'}`}
            >
                <Settings2 className="h-4 w-4" />
                Ayarlar
            </button>
            {isEdit && (
                <button
                    type="button"
                    onClick={() => setActiveTab("test")}
                    className={`flex-1 flex justify-center items-center gap-2 py-1.5 text-sm font-medium rounded-md transition-all ${activeTab === 'test' ? 'bg-indigo-50 text-indigo-700 border border-indigo-200 shadow-sm' : 'text-slate-500 hover:text-indigo-600'}`}
                >
                    <Play className="h-4 w-4" />
                    Test Et
                </button>
            )}
        </div>
    );



    if (isLoading) {
        return (
            <div className="flex items-center justify-center p-12">
                <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
            </div>
        )
    }

    if (error) {
        return (
            <div className="p-8 text-center text-red-500">
                Şablonlar yüklenirken bir hata oluştu.
            </div>
        )
    }

    return (
        <div className="p-8 max-w-7xl mx-auto space-y-6">
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-3xl font-bold tracking-tight">E-posta Şablonları</h1>
                    <p className="text-muted-foreground mt-2">
                        Sistem tarafından gönderilen otomatik mesajların (hoş geldin, şifre sıfırlama vb.) HTML şablonları.
                    </p>
                </div>

                <Dialog open={isCreateModalOpen} onOpenChange={(open) => {
                    setIsCreateModalOpen(open);
                    if (!open) resetCreateState();
                }}>
                    <DialogTrigger asChild>
                        <Button className="gap-2" disabled={!canEdit}>
                            <Plus className="h-4 w-4" />
                            Yeni Şablon Ekle
                        </Button>
                    </DialogTrigger>
                    <DialogContent className="sm:max-w-[700px] max-h-[90vh] overflow-y-auto">
                        <DialogHeader>
                            <DialogTitle>Yeni Şablon Oluştur</DialogTitle>
                            <DialogDescription>
                                E-posta formunuz için bağlantılı şablonları (Email ve Otomatik Yanıt) ayarlayın.
                            </DialogDescription>
                        </DialogHeader>

                        {renderTabsNav(false)}

                        {/* EMAIL TAB (CREATE) */}
                        {activeTab === "email" && (
                            <div className="grid gap-4 py-2 animate-in fade-in">
                                <div className="grid gap-2">
                                    <Label htmlFor="subject">E-posta Konusu (Subject) *</Label>
                                    <Input id="subject" value={subject} onChange={(e) => setSubject(e.target.value)} />
                                </div>
                                <div className="grid grid-cols-2 gap-4">
                                    <div className="grid gap-2">
                                        <Label htmlFor="toName">Alıcı Adı</Label>
                                        <Input id="toName" value={toName} onChange={(e) => setToName(e.target.value)} />
                                    </div>
                                    <div className="grid gap-2">
                                        <Label htmlFor="toEmail">Alıcı Email</Label>
                                        <Input id="toEmail" value={toEmail} onChange={(e) => setToEmail(e.target.value)} />
                                    </div>
                                </div>
                                <div className="grid grid-cols-2 gap-4">
                                    <div className="grid gap-2">
                                        <Label htmlFor="fromName">Gönderen Adı</Label>
                                        <Input id="fromName" value={fromName} onChange={(e) => setFromName(e.target.value)} />
                                    </div>
                                    <div className="grid gap-2">
                                        <Label htmlFor="fromEmail">Gönderen Email</Label>
                                        <Input id="fromEmail" value={fromEmail} onChange={(e) => setFromEmail(e.target.value)} />
                                    </div>
                                </div>
                                <div className="grid grid-cols-2 gap-4">
                                    <div className="grid gap-2">
                                        <Label htmlFor="replyTo">Yanıt Adresi</Label>
                                        <Input id="replyTo" value={replyTo} onChange={(e) => setReplyTo(e.target.value)} />
                                    </div>
                                    <div className="grid gap-2">
                                        <Label htmlFor="cc">CC</Label>
                                        <Input id="cc" value={cc} onChange={(e) => setCc(e.target.value)} />
                                    </div>
                                </div>
                                <div className="grid gap-2">
                                    <div className="flex justify-between items-center mb-1">
                                        <Label htmlFor="content">HTML İçerik & Değişkenler *</Label>
                                        <Button
                                            type="button"
                                            variant="outline"
                                            size="sm"
                                            onClick={() => handleInsertUnsubscribeLink(content, setContent)}
                                            className="h-7 text-xs bg-slate-50 hover:bg-slate-100"
                                        >
                                            <LinkIcon className="h-3 w-3 mr-1.5" />
                                            Abonelikten Ayrıl (Unsubscribe) Linki Ekle
                                        </Button>
                                    </div>

                                    <Textarea
                                        id="content"
                                        className="min-h-[150px] font-mono text-sm"
                                        value={content}
                                        onChange={(e) => setContent(e.target.value)}
                                    />
                                </div>
                            </div>
                        )}

                        {/* AUTO-REPLY TAB (CREATE) */}
                        {activeTab === "autoreply" && (
                            <div className="grid gap-4 py-2 animate-in fade-in">
                                <div className="grid gap-2 border rounded-lg p-5 bg-slate-50">
                                    <h3 className="font-semibold text-lg text-slate-800">Otomatik Yanıt Ayarları</h3>
                                    <p className="text-sm text-slate-500 mb-2">
                                        Kullanıcı formu doldurduğunda ona geri dönecek şablonu seçin.
                                    </p>

                                    <Label htmlFor="autoReplySelect" className="mt-2 font-medium">Auto-Reply Şablonu</Label>
                                    <select
                                        id="autoReplySelect"
                                        className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
                                        value={autoReplyTemplateId}
                                        onChange={(e) => setAutoReplyTemplateId(e.target.value)}
                                    >
                                        <option value="">-- Otomatik Yanıt Yok --</option>
                                        {templates?.map(t => (
                                            <option key={t.id} value={t.id}>{t.name}</option>
                                        ))}
                                    </select>
                                </div>
                            </div>
                        )}

                        {/* SETTINGS TAB (CREATE) */}
                        {activeTab === "settings" && (
                            <div className="grid gap-4 py-2 animate-in fade-in">
                                <div className="grid gap-2">
                                    <Label htmlFor="name">Şablon Adı *</Label>
                                    <Input
                                        id="name"
                                        value={name}
                                        onChange={(e) => setName(e.target.value)}
                                        placeholder="Projeyi temsil eden bir isim"
                                    />
                                </div>
                                <div className="grid gap-2">
                                    <Label htmlFor="domains">İzin Verilen Domainler (CORS)</Label>
                                    <Input
                                        id="domains"
                                        value={domainsInput}
                                        onChange={(e) => setDomainsInput(e.target.value)}
                                        placeholder="example.com, localhost"
                                    />
                                </div>
                            </div>
                        )}

                        <DialogFooter>
                            <Button variant="outline" onClick={() => setIsCreateModalOpen(false)}>İptal</Button>
                            <Button onClick={handleCreateTemplate} disabled={!canEdit}>Kaydet</Button>
                        </DialogFooter>
                    </DialogContent>
                </Dialog>

                {/* View/Edit Template Dialog */}
                <Dialog open={isViewModalOpen} onOpenChange={setIsViewModalOpen}>
                    <DialogContent className="sm:max-w-[700px] max-h-[90vh] overflow-y-auto">
                        <DialogHeader>
                            <DialogTitle>
                                {isEditMode ? "Şablonu Düzenle" : (selectedTemplate ? selectedTemplate.name : "Şablon Detayı")}
                            </DialogTitle>
                            <DialogDescription>
                                {isEditMode ? "Şablon ayarlarını değiştirebilirsiniz." : (activeTab === 'test' ? "Şablonunuza gönderim testi yapabilirsiniz." : "Şablon detayları salt okunur gösterilir.")}
                            </DialogDescription>
                        </DialogHeader>

                        {renderTabsNav(true)}

                        {selectedTemplate && (
                            <div className="py-2 animate-in fade-in">
                                {/* EMAIL TAB (VIEW/EDIT) */}
                                {activeTab === "email" && (
                                    <div className="grid gap-4">
                                        <div className="grid grid-cols-2 gap-4">
                                            <div className="space-y-1 col-span-2 sm:col-span-1">
                                                <p className="text-sm font-medium text-muted-foreground">E-posta Konusu</p>
                                                {isEditMode ? (
                                                    <Input value={editSubject} onChange={(e) => setEditSubject(e.target.value)} />
                                                ) : (
                                                    <p className="text-sm">{selectedTemplate.subject}</p>
                                                )}
                                            </div>
                                            <div className="space-y-1 col-span-2 sm:col-span-1">
                                                <p className="text-sm font-medium text-muted-foreground">Yanıt Adresi (replyTo)</p>
                                                {isEditMode ? (
                                                    <Input value={editReplyTo} onChange={(e) => setEditReplyTo(e.target.value)} />
                                                ) : (
                                                    <p className="text-sm">{selectedTemplate.replyTo || "-"}</p>
                                                )}
                                            </div>
                                            <div className="space-y-1 col-span-2 sm:col-span-1">
                                                <p className="text-sm font-medium text-muted-foreground">Gönderen Adı</p>
                                                {isEditMode ? (
                                                    <Input value={editFromName} onChange={(e) => setEditFromName(e.target.value)} />
                                                ) : (
                                                    <p className="text-sm">{selectedTemplate.fromName || "-"}</p>
                                                )}
                                            </div>
                                            <div className="space-y-1 col-span-2 sm:col-span-1">
                                                <p className="text-sm font-medium text-muted-foreground">Gönderen Email</p>
                                                {isEditMode ? (
                                                    <Input value={editFromEmail} onChange={(e) => setEditFromEmail(e.target.value)} />
                                                ) : (
                                                    <p className="text-sm">{selectedTemplate.fromEmail || "-"}</p>
                                                )}
                                            </div>
                                            <div className="space-y-1 col-span-2 sm:col-span-1">
                                                <p className="text-sm font-medium text-muted-foreground">Alıcı Adı</p>
                                                {isEditMode ? (
                                                    <Input value={editToName} onChange={(e) => setEditToName(e.target.value)} />
                                                ) : (
                                                    <p className="text-sm">{selectedTemplate.toName || "-"}</p>
                                                )}
                                            </div>
                                            <div className="space-y-1 col-span-2 sm:col-span-1">
                                                <p className="text-sm font-medium text-muted-foreground">Alıcı Email</p>
                                                {isEditMode ? (
                                                    <Input value={editToEmail} onChange={(e) => setEditToEmail(e.target.value)} />
                                                ) : (
                                                    <p className="text-sm">{selectedTemplate.toEmail || "-"}</p>
                                                )}
                                            </div>
                                        </div>
                                        <div className="space-y-2 mt-2 border-t pt-4">
                                            <div className="flex justify-between items-center mb-1">
                                                <Label>HTML İçerik</Label>
                                                <div className="flex items-center gap-2">
                                                    {isEditMode && (
                                                        <Button
                                                            type="button"
                                                            variant="outline"
                                                            size="sm"
                                                            onClick={() => handleInsertUnsubscribeLink(editContent, setEditContent)}
                                                            className="h-7 text-xs bg-slate-50 hover:bg-slate-100"
                                                        >
                                                            <LinkIcon className="h-3 w-3 mr-1.5" />
                                                            Abonelikten Ayrıl Linki Ekle
                                                        </Button>
                                                    )}
                                                    <button
                                                        type="button"
                                                        onClick={() => setShowEmailPreview(v => !v)}
                                                        className={`h-7 px-3 text-xs rounded-md border font-medium transition-all ${
                                                            showEmailPreview
                                                                ? 'bg-indigo-600 text-white border-indigo-600 shadow-sm'
                                                                : 'bg-white text-slate-600 border-slate-300 hover:bg-slate-50'
                                                        }`}
                                                    >
                                                        {showEmailPreview ? '✕ Önizlemeyi Kapat' : '👁 Önizle'}
                                                    </button>
                                                </div>
                                            </div>

                                            <div className={showEmailPreview ? 'grid grid-cols-1 md:grid-cols-2 gap-3' : ''}>
                                                <Textarea
                                                    readOnly={!isEditMode}
                                                    className={`font-mono text-sm ${showEmailPreview ? 'min-h-[300px]' : 'min-h-[200px]'} ${!isEditMode ? "bg-slate-50 cursor-default" : ""}`}
                                                    value={isEditMode ? editContent : (selectedTemplate.content || "İçerik bulunamadı.")}
                                                    onChange={(e) => setEditContent(e.target.value)}
                                                />
                                                {showEmailPreview && (
                                                    <div className="relative rounded-lg overflow-hidden border border-slate-200 shadow-inner bg-white" style={{ minHeight: 300 }}>
                                                        <div className="absolute top-0 left-0 right-0 flex items-center gap-1.5 px-3 py-1.5 bg-slate-100 border-b border-slate-200 z-10">
                                                            <div className="w-2.5 h-2.5 rounded-full bg-[#ff5f56]"></div>
                                                            <div className="w-2.5 h-2.5 rounded-full bg-[#ffbd2e]"></div>
                                                            <div className="w-2.5 h-2.5 rounded-full bg-[#27c93f]"></div>
                                                            <span className="ml-2 text-[10px] font-mono text-slate-400 uppercase tracking-widest">HTML Önizleme</span>
                                                        </div>
                                                        <iframe
                                                            sandbox="allow-same-origin"
                                                            srcDoc={isEditMode ? editContent : (selectedTemplate.content || '')}
                                                            title="HTML Önizleme"
                                                            className="w-full border-0"
                                                            style={{ height: 300, marginTop: 32 }}
                                                        />
                                                    </div>
                                                )}
                                            </div>
                                        </div>
                                    </div>
                                )}

                                {/* AUTO-REPLY TAB (VIEW/EDIT) */}
                                {activeTab === "autoreply" && (
                                    <div className="grid gap-4 mt-2">
                                        <div className="flex flex-col space-y-4 border rounded-lg p-5 bg-slate-50">
                                            <h3 className="font-semibold text-lg text-slate-800">Otomatik Yanıt Ayarları</h3>
                                            <p className="text-sm text-slate-500">
                                                Önceden oluşturduğunuz bir "otomatik yanıt şablonunu" açılır listeden seçerek atayabilirsiniz.
                                            </p>

                                            {isEditMode ? (
                                                <div className="mt-2">
                                                    <Label htmlFor="editAutoReplySelect" className="font-medium text-slate-700 block mb-2">Auto-Reply Şablonu</Label>
                                                    <select
                                                        id="editAutoReplySelect"
                                                        className="flex h-10 w-full rounded-md border border-input bg-white px-3 py-2 text-sm ring-offset-background file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
                                                        value={editAutoReplyTemplateId}
                                                        onChange={(e) => setEditAutoReplyTemplateId(e.target.value)}
                                                    >
                                                        <option value="">-- Otomatik Yanıt Yok --</option>
                                                        {templates?.filter(t => t.id !== selectedTemplate.id).map(t => (
                                                            <option key={t.id} value={t.id}>{t.name}</option>
                                                        ))}
                                                    </select>
                                                </div>
                                            ) : (
                                                <div className="mt-2">
                                                    <p className="text-sm font-medium text-muted-foreground mb-1">Şu anki Auto-Reply Şablonu</p>
                                                    {selectedTemplate.autoReplyTemplateId ? (
                                                        <div className="flex items-center gap-2 mt-1">
                                                            <Send className="h-4 w-4 text-green-600" />
                                                            <span className="font-semibold text-green-700 bg-green-50 px-3 py-1.5 rounded-md border border-green-200">
                                                                {getTemplateNameById(selectedTemplate.autoReplyTemplateId)}
                                                            </span>
                                                        </div>
                                                    ) : (
                                                        <div className="flex items-center gap-2 mt-1 text-slate-500">
                                                            <span className="font-medium bg-slate-100 px-3 py-1.5 rounded-md border border-slate-200">
                                                                -- Herhangi bir şablon seçili değil --
                                                            </span>
                                                        </div>
                                                    )}
                                                </div>
                                            )}
                                        </div>
                                    </div>
                                )}

                                {/* SETTINGS TAB (VIEW/EDIT) */}
                                {activeTab === "settings" && (
                                    <div className="grid gap-4">
                                        <div className="space-y-1">
                                            <p className="text-sm font-medium text-muted-foreground">Şablon Adı</p>
                                            {isEditMode ? (
                                                <Input value={editName} onChange={(e) => setEditName(e.target.value)} />
                                            ) : (
                                                <p className="font-semibold">{selectedTemplate.name}</p>
                                            )}
                                        </div>
                                        <div className="space-y-1">
                                            <p className="text-sm font-medium text-muted-foreground">Oluşturulma Tarihi</p>
                                            <p className="text-sm">{selectedTemplate.createdAt ? new Date(selectedTemplate.createdAt).toLocaleDateString("tr-TR") : "-"}</p>
                                        </div>
                                        <div className="space-y-1">
                                            <p className="text-sm font-medium text-muted-foreground mb-1">İzin Verilen Domainler</p>
                                            {isEditMode ? (
                                                <Input value={editDomainsInput} onChange={(e) => setEditDomainsInput(e.target.value)} />
                                            ) : (
                                                <>
                                                    {selectedTemplate.allowedDomains && selectedTemplate.allowedDomains.length > 0 ? (
                                                        <div className="flex flex-wrap gap-1">
                                                            {selectedTemplate.allowedDomains.map((d: string) => (
                                                                <span key={d} className="inline-flex items-center rounded-md bg-blue-50 px-2 py-1 text-xs font-medium text-blue-700 ring-1 ring-inset ring-blue-700/10">
                                                                    {d}
                                                                </span>
                                                            ))}
                                                        </div>
                                                    ) : (
                                                        <p className="text-sm text-muted-foreground">Kısıtlama Yok</p>
                                                    )}
                                                </>
                                            )}
                                        </div>
                                    </div>
                                )}

                                {/* TEST TAB (VIEW/EDIT) */}
                                {activeTab === "test" && (
                                    <div className="grid grid-cols-1 gap-6 mt-2 animate-in fade-in slide-in-from-bottom-2 duration-300">

                                        {/* HTML PREVIEW PANEL */}
                                        <div className="rounded-xl overflow-hidden border border-slate-200 shadow-md bg-white">
                                            <div className="flex items-center justify-between px-4 py-2.5 bg-gradient-to-r from-slate-100 to-slate-50 border-b border-slate-200">
                                                <div className="flex items-center gap-2">
                                                    <div className="flex gap-1.5">
                                                        <div className="w-2.5 h-2.5 rounded-full bg-[#ff5f56]"></div>
                                                        <div className="w-2.5 h-2.5 rounded-full bg-[#ffbd2e]"></div>
                                                        <div className="w-2.5 h-2.5 rounded-full bg-[#27c93f]"></div>
                                                    </div>
                                                    <span className="text-[11px] font-mono font-semibold uppercase tracking-widest text-slate-400 ml-1">HTML Önizleme</span>
                                                </div>
                                                <span className="text-[10px] text-slate-400 italic">İçerik değiştikçe otomatik güncellenir</span>
                                            </div>
                                            {(isEditMode ? editContent : selectedTemplate.content) ? (
                                                <iframe
                                                    sandbox="allow-same-origin"
                                                    srcDoc={isEditMode ? editContent : (selectedTemplate.content || '')}
                                                    title="E-posta HTML Önizlemesi"
                                                    className="w-full border-0 block"
                                                    style={{ height: 420 }}
                                                />
                                            ) : (
                                                <div className="flex flex-col items-center justify-center gap-3 py-16 text-slate-400">
                                                    <Mail className="h-10 w-10 opacity-20" />
                                                    <p className="text-sm italic">HTML içerik bulunamadı.</p>
                                                </div>
                                            )}
                                        </div>

                                        {/* BOTTOM ROW: SETTINGS & CODE & RESULTS */}
                                        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                                        {/* LEFT COLUMN: SETTINGS & PARAMS */}
                                        <div className="space-y-6">
                                            <div className="flex flex-col space-y-4 border border-slate-200 rounded-lg p-5 bg-white shadow-sm">
                                                <h3 className="font-semibold text-lg flex items-center gap-2 text-slate-800">
                                                    <Settings2 className="h-5 w-5 text-indigo-500" />
                                                    Test Yapılandırması
                                                </h3>
                                                
                                                <div className="space-y-4">
                                                    <div className="space-y-1.5">
                                                        <Label htmlFor="testConfig" className="text-slate-700 font-medium">Kullanılacak Servis (Service)</Label>
                                                        <select
                                                            id="testConfig"
                                                            className="flex h-10 w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-sm ring-offset-background transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500"
                                                            value={testMailConfigId}
                                                            onChange={(e) => {
                                                                setTestMailConfigId(Number(e.target.value));
                                                                setTestResult(null);
                                                                setTestStatus(null);
                                                            }}
                                                        >
                                                            <option value={0}>Servis Seçiniz...</option>
                                                            {configs?.map(config => (
                                                                <option key={config.id} value={config.id}>
                                                                    {config.title} {config.default ? '(Vars.)' : ''}
                                                                </option>
                                                            ))}
                                                        </select>
                                                    </div>

                                                    <div className="space-y-1.5">
                                                        <Label htmlFor="testEmail" className="text-slate-700 font-medium whitespace-nowrap">
                                                            Alıcı Email (To)
                                                        </Label>
                                                        <Input
                                                            id="testEmail"
                                                            placeholder="test@ornek.com"
                                                            value={testEmail}
                                                            onChange={(e) => {
                                                                setTestEmail(e.target.value);
                                                                setTestResult(null);
                                                                setTestStatus(null);
                                                            }}
                                                            className="bg-white border-slate-300 focus:border-indigo-400 transition-all"
                                                        />
                                                        <p className="text-[11px] text-slate-400 italic">Eğer boş bırakılırsa 'email' değişkeni veya şablon varsayılanı kullanılır.</p>
                                                    </div>
                                                </div>
                                            </div>

                                            <div className="flex flex-col space-y-4 border border-slate-200 rounded-lg p-5 bg-white shadow-sm">
                                                <h3 className="font-semibold text-lg flex items-center gap-2 text-slate-800">
                                                    <FileText className="h-5 w-5 text-indigo-500" />
                                                    Şablon Parametreleri
                                                </h3>
                                                
                                                {activeVariables.length === 0 ? (
                                                    <div className="text-sm text-slate-400 bg-slate-50 border border-dashed rounded-md p-8 text-center">
                                                        Bu şablonda hiç {'{{değişken}}'} parametresi bulunamadı.
                                                    </div>
                                                ) : (
                                                    <div className="grid grid-cols-1 gap-4">
                                                        {activeVariables.map(variable => (
                                                            <div key={variable} className="space-y-1.5">
                                                                <Label htmlFor={`var-${variable}`} className="text-xs text-slate-500 font-semibold uppercase tracking-wider">{variable}</Label>
                                                                <Input
                                                                    id={`var-${variable}`}
                                                                    placeholder={`${variable} değeri...`}
                                                                    value={testVariables[variable] || ""}
                                                                    onChange={(e) => {
                                                                        setTestVariables({ ...testVariables, [variable]: e.target.value });
                                                                        setTestResult(null);
                                                                        setTestStatus(null);
                                                                    }}
                                                                    className="h-9 bg-slate-50 border-slate-200 focus:bg-white focus:border-indigo-400 transition-all"
                                                                />
                                                            </div>
                                                        ))}
                                                    </div>
                                                )}
                                            </div>
                                        </div>

                                        {/* RIGHT COLUMN: CODE PREVIEW & RESULTS */}
                                        <div className="space-y-6">
                                            <div className="flex flex-col space-y-4 border border-slate-800 rounded-lg p-5 bg-[#1e293b] text-slate-300 shadow-xl overflow-hidden group">
                                                <div className="flex justify-between items-center">
                                                    <h3 className="font-semibold text-[11px] font-mono uppercase tracking-widest text-slate-500">Javascript Code</h3>
                                                    <div className="flex gap-1.5">
                                                        <div className="w-2.5 h-2.5 rounded-full bg-[#ff5f56]"></div>
                                                        <div className="w-2.5 h-2.5 rounded-full bg-[#ffbd2e]"></div>
                                                        <div className="w-2.5 h-2.5 rounded-full bg-[#27c93f]"></div>
                                                    </div>
                                                </div>
                                                
                                                <div className="font-mono text-[13px] leading-relaxed overflow-x-auto pb-2 scrollbar-none">
                                                    <div className="text-slate-500 select-none">// Aselsend integration example</div>
                                                    <div className="mt-2 text-slate-300">
                                                        <span className="text-[#c678dd]">aselsend</span>.<span className="text-[#61afef]">send</span>(
                                                        <span className="text-[#98c379]">"{configs?.find(c => c.id === testMailConfigId)?.title || 'service_id'}"</span>, 
                                                        <span className="text-[#98c379]">"{selectedTemplate.id}"</span>, {"{"}
                                                    </div>
                                                    {Object.entries({ ...testVariables, ...(testEmail ? { email: testEmail } : {}) }).length > 0 ? (
                                                        Object.entries({ ...testVariables, ...(testEmail ? { email: testEmail } : {}) }).map(([key, val], idx, arr) => (
                                                            <div key={key} className="pl-6 border-l border-slate-700/50">
                                                                <span className="text-slate-400">"{key}"</span>: <span className="text-[#d19a66]">"{val || '...'}"</span>{idx < arr.length - 1 ? ',' : ''}
                                                            </div>
                                                        ))
                                                    ) : (
                                                        <div className="pl-6 border-l border-slate-700/50 text-slate-600 italic">// No parameters</div>
                                                    )}
                                                    <div className="text-slate-300">{"});"}</div>
                                                </div>
                                                
                                                <Button
                                                    onClick={handleTestEmail}
                                                    disabled={isTesting || !testMailConfigId || !canEdit}
                                                    className="mt-4 gap-2 bg-indigo-600 hover:bg-indigo-700 text-white font-semibold transition-all shadow-lg active:scale-95 disabled:opacity-50 disabled:grayscale"
                                                >
                                                    {isTesting ? <Loader2 className="w-4 h-4 animate-spin" /> : <Play className="w-4 h-4" />}
                                                    {isTesting ? "Gönderiliyor..." : "Send Test Email"}
                                                </Button>
                                            </div>

                                            <div className={`flex flex-col space-y-3 border rounded-lg p-5 shadow-sm transition-all duration-500 transform ${
                                                testStatus === "success" ? 'border-green-200 bg-green-50 translate-y-0 opacity-100' : 
                                                testStatus === "warning" ? 'border-amber-200 bg-amber-50 translate-y-0 opacity-100' : 
                                                testStatus === "error" ? 'border-red-200 bg-red-50 translate-y-0 opacity-100' : 
                                                'border-slate-200 bg-slate-50/50 opacity-80'
                                            }`}>
                                                <h3 className="font-semibold text-[11px] font-mono uppercase tracking-widest text-slate-500">Result</h3>
                                                
                                                <div className="min-h-[80px] flex items-center justify-center p-4 bg-white/70 backdrop-blur-sm rounded-md border border-slate-200/50">
                                                    {testResult ? (
                                                        <div className="flex gap-4 items-start w-full animate-in zoom-in-95 duration-200">
                                                            {testStatus === "success" ? (
                                                                <div className="p-1.5 rounded-full bg-green-500 text-white shadow-md shadow-green-200">
                                                                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M5 13l4 4L19 7"></path></svg>
                                                                </div>
                                                            ) : testStatus === "warning" ? (
                                                                <div className="p-1.5 rounded-full bg-amber-500 text-white shadow-md shadow-amber-200">
                                                                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"></path>
                                                                    </svg>
                                                                </div>
                                                            ) : (
                                                                <div className="p-1.5 rounded-full bg-red-500 text-white shadow-md shadow-red-200">
                                                                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M6 18L18 6M6 6l12 12"></path></svg>
                                                                </div>
                                                            )}
                                                            <div className="space-y-1">
                                                                <p className={`text-sm font-bold ${
                                                                    testStatus === "success" ? 'text-green-800' : 
                                                                    testStatus === "warning" ? 'text-amber-800' : 
                                                                    'text-red-800'
                                                                }`}>
                                                                    {testStatus === "success" ? 'Başarılı!' : 
                                                                     testStatus === "warning" ? 'Engellendi!' : 
                                                                     'Hata Oluştu!'}
                                                                </p>
                                                                <p className={`text-xs font-medium leading-relaxed ${
                                                                    testStatus === "success" ? 'text-green-700/80' : 
                                                                    testStatus === "warning" ? 'text-amber-700/80' : 
                                                                    'text-red-700/80'
                                                                }`}>
                                                                    {testResult}
                                                                </p>
                                                            </div>
                                                        </div>
                                                    ) : (
                                                        <div className="flex flex-col items-center gap-2 text-slate-400">
                                                            <Mail className="h-6 w-6 opacity-20" />
                                                            <p className="text-[13px] italic">Test sonuçları burada görünecektir.</p>
                                                        </div>
                                                    )}
                                                </div>
                                            </div>
                                        </div>
                                        </div>
                                    </div>
                                )}
                            </div>
                        )}

                        <DialogFooter className="flex flex-col sm:flex-row justify-between items-center w-full gap-2 sm:gap-0 mt-4">
                            {activeTab !== "test" && (
                                !isEditMode ? (
                                    <>
                                        <Button
                                            variant="outline"
                                            onClick={() => handleDeleteClick(selectedTemplate?.id || '')}
                                            className="gap-2 text-red-600 hover:text-red-700 hover:bg-red-50 border-gray-300 w-full sm:w-auto"
                                            disabled={!canEdit}
                                        >
                                            <Trash2 className="h-4 w-4" />
                                            Şablonu Sil
                                        </Button>
                                        <div className="flex gap-2 w-full sm:w-auto">
                                            <Button 
                                                onClick={() => setIsEditMode(true)} 
                                                className="w-full sm:w-auto gap-2"
                                                disabled={!canEdit}
                                            >
                                                <Pencil className="h-4 w-4" />
                                                Düzenle
                                            </Button>
                                            <Button variant="outline" onClick={() => setIsViewModalOpen(false)} className="w-full sm:w-auto">Kapat</Button>
                                        </div>
                                    </>
                                ) : (
                                    <>
                                        <div className="hidden sm:block"></div>
                                        <div className="flex gap-2 w-full sm:w-auto">
                                            <Button variant="outline" onClick={() => setIsEditMode(false)} className="w-full sm:w-auto gap-2">
                                                <X className="h-4 w-4" />
                                                İptal
                                            </Button>
                                            <Button onClick={handleUpdateTemplate} className="w-full sm:w-auto gap-2">
                                                <Save className="h-4 w-4" />
                                                Değişiklikleri Kaydet
                                            </Button>
                                        </div>
                                    </>
                                )
                            )}
                            {activeTab === "test" && (
                                <>
                                    <div className="hidden sm:block"></div>
                                    <Button variant="outline" onClick={() => setIsViewModalOpen(false)} className="w-full sm:w-auto font-medium border-slate-300 text-slate-700 hover:bg-slate-50">Kapat</Button>
                                </>
                            )}
                        </DialogFooter>
                    </DialogContent>
                </Dialog>
            </div>

            <Card>
                <CardHeader>
                    <CardTitle>Mevcut Şablonlar</CardTitle>
                    <CardDescription>
                        Kayıtlı tüm şablonları listeleyebilir ve içeriklerini inceleyebilirsiniz.
                    </CardDescription>
                </CardHeader>
                <CardContent>
                    <Table>
                        <TableHeader>
                            <TableRow>
                                <TableHead>Şablon Adı</TableHead>
                                <TableHead>Konu</TableHead>
                                <TableHead>Otomatik Yanıt Şablonu</TableHead>
                                <TableHead>Oluşturulma Tarihi</TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {templates?.length === 0 && (
                                <TableRow>
                                    <TableCell colSpan={4} className="text-center text-muted-foreground py-6">
                                        Henüz kayıtlı bir şablon bulunmuyor.
                                    </TableCell>
                                </TableRow>
                            )}
                            {templates?.map((template: TemplateResponse) => (
                                <TableRow
                                    key={template.id || template.name}
                                    className="cursor-pointer hover:bg-slate-50 transition-colors"
                                    onClick={() => handleOpenViewModal(template)}
                                >
                                    <TableCell className="font-medium flex items-center gap-2">
                                        <FileText className="h-4 w-4 text-muted-foreground" />
                                        {template.name}
                                    </TableCell>
                                    <TableCell className="text-sm text-slate-600">
                                        {template.subject}
                                    </TableCell>
                                    <TableCell>
                                        {template.autoReplyTemplateId ? (
                                            <span className="inline-flex items-center rounded-md bg-green-50 px-2 py-1 text-xs font-medium text-green-700 ring-1 ring-inset ring-green-600/20" title={getTemplateNameById(template.autoReplyTemplateId)}>
                                                Açık ({getTemplateNameById(template.autoReplyTemplateId)})
                                            </span>
                                        ) : (
                                            <span className="inline-flex items-center rounded-md bg-gray-50 px-2 py-1 text-xs font-medium text-gray-600 ring-1 ring-inset ring-gray-500/10">
                                                Kapalı
                                            </span>
                                        )}
                                    </TableCell>
                                    <TableCell>
                                        {template.createdAt ? new Date(template.createdAt).toLocaleDateString("tr-TR") : "-"}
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
                onConfirm={confirmDeleteTemplate}
                title="Şablonu Sil"
                description="Bu şablon kalıcı olarak veritabanından silinecek. Silmek istediğinize emin misiniz?"
                confirmText="Sil"
                isDestructive={true}
                isLoading={isDeleting}
            />
        </div>
    )
}
