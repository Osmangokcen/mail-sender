
import { useState, useMemo, useEffect } from "react"
import { useQuery } from "@tanstack/react-query"
import { mailService } from "@/services/mailService"
import { templateService } from "@/services/templateService"
import { mailConfigService } from "@/services/mailConfigService"
import { settingsService } from "@/services/settingsService"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { toast } from "sonner"
import { Loader2, Mail, Send, Settings, FileText, User, X } from "lucide-react"
import { getErrorMessage } from "@/utils/errorHandler"

export function SendMailPage() {
    const [isSending, setIsSending] = useState(false)
    const [emails, setEmails] = useState<string[]>([])
    const [emailInput, setEmailInput] = useState("")
    const [formData, setFormData] = useState({
        mailConfigId: 0,
        templateId: "",
        subject: "",
        variables: {} as Record<string, string>
    })

    // Fetch Templates
    const { data: templates, isLoading: templatesLoading } = useQuery({
        queryKey: ['templates'],
        queryFn: templateService.getTemplates
    })

    // Fetch Mail Configs (Services)
    const { data: configs, isLoading: configsLoading } = useQuery({
        queryKey: ['mailConfigs'],
        queryFn: mailConfigService.getMailConfigs
    })

    useEffect(() => {
        if (configs && formData.mailConfigId === 0) {
            const defaultConfig = configs.find(c => c.default);
            if (defaultConfig?.id) {
                setFormData(prev => ({ ...prev, mailConfigId: defaultConfig.id as number }));
            }
        }
    }, [configs, formData.mailConfigId]);

    const selectedTemplate = templates?.find(t => t.id === formData.templateId);

    const activeVariables = useMemo(() => {
        if (!selectedTemplate?.content) return [];
        // {{degisken_adi}} formatını arayan regex
        const regex = /\{\{\s*([a-zA-Z0-9_.-]+)\s*\}\}/g;
        const matches = Array.from(selectedTemplate.content.matchAll(regex));
        const vars = matches.map(m => m[1]);
        return Array.from(new Set(vars)); // Benzersiz (unique) değişkenler
    }, [selectedTemplate]);

    const handleSendMail = async (e: React.FormEvent) => {
        e.preventDefault()

        if (!formData.mailConfigId) {
            toast.error("Lütfen bir mail servisi seçin.")
            return
        }
        if (!formData.templateId) {
            toast.error("Lütfen bir şablon seçin.")
            return
        }

        const finalEmails = [...emails]
        const pendingEmail = emailInput.trim()

        if (pendingEmail) {
            if (/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(pendingEmail)) {
                if (!finalEmails.includes(pendingEmail)) {
                    finalEmails.push(pendingEmail)
                }
            } else {
                toast.error("Girilen e-posta adresi geçersiz («" + pendingEmail + "»)")
                return
            }
        }

        if (finalEmails.length === 0 && !selectedTemplate?.toEmail) {
            toast.error("Lütfen en az bir alıcı e-posta adresi girin veya sabit alıcısı (toEmail) tanımlı bir şablon seçin.")
            return
        }

        setIsSending(true)
        try {
            // API Key'i doğrudan settingsService'den çekiyoruz
            const apiKey = await settingsService.getApiKey();

            const template_params: Record<string, string> = { ...formData.variables };
            if (finalEmails.length > 0) {
                template_params["email"] = finalEmails.join(",");
            }
            
            await mailService.sendMailAselsend({
                service_id: String(formData.mailConfigId),
                template_id: String(formData.templateId),
                api_key: String(apiKey || ""),
                to: finalEmails.join(","),
                template_params
            });
            toast.success("E-posta başarıyla sıraya alındı.")
            setEmails([])
            setEmailInput("")
            setFormData({
                ...formData,
                subject: "",
                variables: {}
            })
        } catch (err) {
            const message = getErrorMessage(err, "E-posta gönderilemedi.")
            toast.error(message)
        } finally {
            setIsSending(false)
        }
    }

    const handleEmailKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
        if (e.key === 'Enter' || e.key === ',') {
            e.preventDefault()
            const newEmail = emailInput.trim().replace(/,$/, "") // Remove comma if entered
            if (newEmail && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(newEmail)) {
                if (!emails.includes(newEmail)) {
                    setEmails([...emails, newEmail])
                }
                setEmailInput("")
            } else if (newEmail) {
                toast.error("Geçerli bir e-posta adresi giriniz.")
            }
        }
    }

    const removeEmail = (emailToRemove: string) => {
        setEmails(emails.filter(e => e !== emailToRemove))
    }

    const isLoading = templatesLoading || configsLoading

    if (isLoading) {
        return (
            <div className="flex items-center justify-center p-12">
                <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
            </div>
        )
    }

    return (
        <div className="p-8 max-w-4xl mx-auto space-y-6">
            <div className="flex items-center gap-3 mb-2">
                <div className="p-2 bg-primary/10 rounded-lg">
                    <Mail className="h-6 w-6 text-primary" />
                </div>
                <div>
                    <h1 className="text-3xl font-bold tracking-tight">Yeni E-posta Gönder</h1>
                    <p className="text-muted-foreground mt-1">
                        Kayıtlı servislerinizi ve şablonlarınızı kullanarak hızlıca e-posta gönderin.
                    </p>
                </div>
            </div>

            <form onSubmit={handleSendMail} className="grid gap-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    {/* Servis Seçimi */}
                    <Card className="shadow-sm border-slate-200">
                        <CardHeader className="pb-3">
                            <CardTitle className="text-lg flex items-center gap-2">
                                <Settings className="h-4 w-4 text-slate-500" />
                                Mail Servisi
                            </CardTitle>
                            <CardDescription>Gönderim için kullanılacak SMTP servisi</CardDescription>
                        </CardHeader>
                        <CardContent>
                            <div className="grid gap-2">
                                <Label htmlFor="mailConfig">Servis Seçin</Label>
                                <select
                                    id="mailConfig"
                                    className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
                                    value={formData.mailConfigId}
                                    onChange={(e) => setFormData({ ...formData, mailConfigId: Number(e.target.value) })}
                                >
                                    <option value={0}>Seçiniz...</option>
                                    {configs?.map(config => (
                                        <option key={config.id} value={config.id}>
                                            {config.title} {config.default ? '(Varsayılan)' : ''}
                                        </option>
                                    ))}
                                </select>
                            </div>
                        </CardContent>
                    </Card>

                    {/* Şablon Seçimi */}
                    <Card className="shadow-sm border-slate-200">
                        <CardHeader className="pb-3">
                            <CardTitle className="text-lg flex items-center gap-2">
                                <FileText className="h-4 w-4 text-slate-500" />
                                Email Şablonu
                            </CardTitle>
                            <CardDescription>Gönderilecek içeriğin taslağı</CardDescription>
                        </CardHeader>
                        <CardContent>
                            <div className="grid gap-2">
                                <Label htmlFor="template">Şablon Seçin</Label>
                                <select
                                    id="template"
                                    className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
                                    value={formData.templateId}
                                    onChange={(e) => setFormData({ ...formData, templateId: e.target.value })}
                                >
                                    <option value="">Seçiniz...</option>
                                    {templates?.map(template => (
                                        <option key={template.id} value={template.id}>
                                            {template.name}
                                        </option>
                                    ))}
                                </select>
                            </div>
                        </CardContent>
                    </Card>
                </div>

                {/* Alıcı ve Bilgiler */}
                <Card className="shadow-sm border-slate-200">
                    <CardHeader>
                        <CardTitle className="text-lg flex items-center gap-2">
                            <User className="h-4 w-4 text-slate-500" />
                            Alıcı Bilgileri
                        </CardTitle>
                    </CardHeader>
                    <CardContent className="grid gap-4">
                        <div className="grid gap-3">
                            <Label htmlFor="to">
                                Alıcı E-posta(lar)
                                {selectedTemplate?.toEmail ? (
                                    <span className="text-muted-foreground font-normal ml-2">(Şablonda sabit alıcı tanımlı, boş bırakabilirsiniz)</span>
                                ) : (
                                    <span className="text-red-500 ml-1">*</span>
                                )}
                            </Label>
                            <div className="flex flex-col gap-2">
                                {emails.length > 0 && (
                                    <div className="flex flex-wrap gap-2 mb-1">
                                        {emails.map(email => (
                                            <div key={email} className="flex items-center gap-1.5 bg-primary/10 text-primary px-3 py-1.5 rounded-full text-sm font-medium">
                                                <span>{email}</span>
                                                <button
                                                    type="button"
                                                    onClick={() => removeEmail(email)}
                                                    className="text-primary hover:text-primary/70 focus:outline-none"
                                                >
                                                    <X className="h-3.5 w-3.5" />
                                                </button>
                                            </div>
                                        ))}
                                    </div>
                                )}
                                <Input
                                    id="to"
                                    type="text"
                                    placeholder="ornek@alanadi.com (Eklemek için Enter veya Virgül'e basın)"
                                    value={emailInput}
                                    onChange={(e) => setEmailInput(e.target.value)}
                                    onKeyDown={handleEmailKeyDown}
                                    onBlur={() => {
                                        const newEmail = emailInput.trim().replace(/,$/, "")
                                        if (newEmail && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(newEmail) && !emails.includes(newEmail)) {
                                            setEmails([...emails, newEmail])
                                            setEmailInput("")
                                        }
                                    }}
                                />
                                <p className="text-xs text-muted-foreground">
                                    Birden fazla alıcı eklemek için aralarına virgül koyun veya Enter tuşuna basın.
                                </p>
                            </div>
                        </div>
                        <div className="grid gap-2">
                            <Label>Dinamik Değişkenler</Label>
                            {activeVariables.length === 0 ? (
                                <div className="text-sm text-muted-foreground p-4 bg-slate-50 rounded-md border border-slate-100 flex items-center justify-center text-center">
                                    {formData.templateId
                                        ? "Seçili şablonda {{degisken}} formatında bir dinamik alan bulunamadı."
                                        : "Değişkenleri görmek için önce üst kısımdan bir şablon seçin."}
                                </div>
                            ) : (
                                <div className="grid gap-3 p-4 bg-slate-50/50 rounded-md border border-slate-100">
                                    <p className="text-xs text-muted-foreground mb-1">
                                        Seçili şablondaki değişkenler otomatik olarak listelendi. Lütfen değerlerini girin:
                                    </p>
                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                        {activeVariables.map(variable => (
                                            <div key={variable} className="grid gap-1.5">
                                                <Label htmlFor={`var-${variable}`} className="text-xs font-semibold text-slate-700 capitalize">
                                                    {variable.replace(/_/g, " ")}
                                                </Label>
                                                <Input
                                                    id={`var-${variable}`}
                                                    placeholder={`${variable} değeri...`}
                                                    value={formData.variables?.[variable] || ""}
                                                    onChange={(e) => {
                                                        setFormData({
                                                            ...formData,
                                                            variables: {
                                                                ...formData.variables,
                                                                [variable]: e.target.value
                                                            }
                                                        })
                                                    }}
                                                    className="h-9 bg-white"
                                                />
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            )}
                        </div>
                    </CardContent>
                </Card>

                <div className="flex justify-end pt-2">
                    <Button
                        type="submit"
                        size="lg"
                        className="w-full md:w-auto gap-2 text-base px-8 h-12"
                        disabled={isSending}
                    >
                        {isSending ? (
                            <Loader2 className="h-5 w-5 animate-spin" />
                        ) : (
                            <Send className="h-5 w-5" />
                        )}
                        {isSending ? "Gönderiliyor..." : "E-posta Gönder"}
                    </Button>
                </div>
            </form>
        </div >
    )
}
