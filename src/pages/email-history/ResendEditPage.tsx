import { useState, useMemo, useEffect } from "react"
import { useQuery } from "@tanstack/react-query"
import { useNavigate } from "@tanstack/react-router"
import { mailService } from "@/services/mailService"
import { templateService } from "@/services/templateService"
import { mailConfigService } from "@/services/mailConfigService"

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { toast } from "sonner"
import { Loader2, Mail, Send, Settings, FileText, User, X, ArrowLeft } from "lucide-react"
import { getErrorMessage } from "@/utils/errorHandler"

interface ResendEditPageProps {
    historyId: number
}

export function ResendEditPage({ historyId }: ResendEditPageProps) {
    const navigate = useNavigate()
    const [isSending, setIsSending] = useState(false)
    const [emails, setEmails] = useState<string[]>([])
    const [emailInput, setEmailInput] = useState("")
    const [formData, setFormData] = useState({
        mailConfigId: 0,
        templateId: "",
        variables: {} as Record<string, string>
    })
    const [isFormReady, setIsFormReady] = useState(false)

    // Mevcut geçmiş kaydını, liste endpoint'inden çekip ID ile filtrele
    const { data: historyPage, isLoading: historyLoading, error: historyError } = useQuery({
        queryKey: ['historyById', historyId],
        queryFn: () => mailService.getHistory({ page: 0, size: 200 }),
        retry: 1,
    })

    const historyRecord = historyPage?.data?.find(r => r.id === historyId)

    // Şablonları çek
    const { data: templates, isLoading: templatesLoading } = useQuery({
        queryKey: ['templates'],
        queryFn: templateService.getTemplates
    })

    // Mail konfigürasyonlarını çek
    const { data: configs, isLoading: configsLoading } = useQuery({
        queryKey: ['mailConfigs'],
        queryFn: mailConfigService.getMailConfigs
    })

    // Geçmiş kaydı gelince formu doldur
    useEffect(() => {
        if (historyRecord && templates && configs && !isFormReady) {
            // Alıcı e-posta
            if (historyRecord.receiverEmail) {
                const receiverEmails = historyRecord.receiverEmail
                    .split(",")
                    .map(e => e.trim())
                    .filter(Boolean)
                setEmails(receiverEmails)
            }

            // Şablon ID'sini bul (şablon adına göre)
            const matchedTemplate = templates.find(
                t => t.name === historyRecord.templateName
            )

            // Servis ID'sini bul (servis adına göre)
            const matchedConfig = configs.find(
                c => c.title === historyRecord.serviceName
            )

            setFormData(prev => ({
                ...prev,
                templateId: matchedTemplate?.id ?? "",
                mailConfigId: matchedConfig?.id ?? (configs.find(c => c.default)?.id ?? 0),
            }))

            setIsFormReady(true)
        }
    }, [historyRecord, templates, configs, isFormReady])

    const selectedTemplate = templates?.find(t => t.id === formData.templateId)

    const activeVariables = useMemo(() => {
        if (!selectedTemplate?.content) return []
        const regex = /\{\{\s*([a-zA-Z0-9_.-]+)\s*\}\}/g
        const matches = Array.from(selectedTemplate.content.matchAll(regex))
        const vars = matches.map(m => m[1])
        return Array.from(new Set(vars))
    }, [selectedTemplate])

    const handleSend = async (e: React.FormEvent) => {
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
            toast.error("Lütfen en az bir alıcı e-posta adresi girin veya sabit alıcısı tanımlı bir şablon seçin.")
            return
        }

        setIsSending(true)
        try {
            const template_params: Record<string, string> = { ...formData.variables }
            if (finalEmails.length > 0) {
                template_params["email"] = finalEmails.join(",")
            }

            await mailService.sendMail({
                mailConfigId: formData.mailConfigId,
                templateId: formData.templateId,
                to: finalEmails.join(","),
                variables: template_params
            })

            toast.success("E-posta başarıyla sıraya alındı.")
            navigate({ to: "/email-history" })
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
            const newEmail = emailInput.trim().replace(/,$/, "")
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

    const isLoading = historyLoading || templatesLoading || configsLoading

    if (historyError) {
        return (
            <div className="p-8 max-w-4xl mx-auto">
                <div className="flex flex-col items-center justify-center gap-4 p-12 text-center">
                    <p className="text-red-500 font-medium">Geçmiş kaydı yüklenemedi.</p>
                    <p className="text-sm text-muted-foreground">{getErrorMessage(historyError, "Bilinmeyen hata.")}</p>
                    <Button variant="outline" onClick={() => navigate({ to: "/email-history" })}>
                        <ArrowLeft className="mr-2 h-4 w-4" />
                        Geçmişe Dön
                    </Button>
                </div>
            </div>
        )
    }

    if (isLoading) {
        return (
            <div className="flex items-center justify-center p-12">
                <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
            </div>
        )
    }

    return (
        <div className="p-8 max-w-4xl mx-auto space-y-6">
            {/* Başlık */}
            <div className="flex items-center gap-3 mb-2">
                <Button
                    variant="ghost"
                    size="icon"
                    className="h-9 w-9 shrink-0"
                    onClick={() => navigate({ to: "/email-history" })}
                >
                    <ArrowLeft className="h-5 w-5" />
                </Button>
                <div className="p-2 bg-primary/10 rounded-lg">
                    <Mail className="h-6 w-6 text-primary" />
                </div>
                <div>
                    <h1 className="text-3xl font-bold tracking-tight">E-posta Düzenle &amp; Tekrar Gönder</h1>
                    <p className="text-muted-foreground mt-1">
                        Geçmiş kaydı #{historyId} — alanları düzenleyip gönderin.
                    </p>
                </div>
            </div>

            {/* Geçmişten gelen bilgi kartı */}
            {historyRecord && (
                <div className="bg-amber-50 border border-amber-200 rounded-md px-4 py-3 text-sm text-amber-800">
                    <span className="font-semibold">Orijinal gönderim: </span>
                    {new Date(historyRecord.createdAt).toLocaleString('tr-TR')} •{" "}
                    Durum: <span className={historyRecord.status === "OK" ? "text-green-700 font-medium" : "text-red-600 font-medium"}>{historyRecord.status}</span>
                    {historyRecord.errorMessage && (
                        <span className="ml-2 text-red-600">— {historyRecord.errorMessage}</span>
                    )}
                </div>
            )}

            <form onSubmit={handleSend} className="grid gap-6">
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
                                    className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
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
                                    className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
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

                <div className="flex items-center justify-between pt-2">
                    <Button
                        type="button"
                        variant="outline"
                        onClick={() => navigate({ to: "/email-history" })}
                    >
                        <ArrowLeft className="mr-2 h-4 w-4" />
                        İptal
                    </Button>
                    <Button
                        type="submit"
                        size="lg"
                        className="gap-2 text-base px-8 h-12"
                        disabled={isSending}
                    >
                        {isSending ? (
                            <Loader2 className="h-5 w-5 animate-spin" />
                        ) : (
                            <Send className="h-5 w-5" />
                        )}
                        {isSending ? "Gönderiliyor..." : "Gönder"}
                    </Button>
                </div>
            </form>
        </div>
    )
}
