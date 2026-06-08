import { useState, useEffect, } from "react"
import { useSearch, Link } from "@tanstack/react-router"
import { suppressionService } from "@/services/suppressionService"
import { getErrorMessage } from "@/utils/errorHandler"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Loader2, CheckCircle2, AlertCircle, Mail, ChevronRight } from "lucide-react"
import { toast } from "sonner"

const REASONS = [
    { id: "too_many", label: "Çok sık e-posta alıyorum" },
    { id: "not_interested", label: "İçerikler artık ilgimi çekmiyor" },
    { id: "unwanted", label: "Bu e-postalara abone olduğumu hatırlamıyorum" },
    { id: "spam", label: "İçerikleri spam olarak görüyorum" },
    { id: "other", label: "Diğer nedenler" }
];

export function UnsubscribePage() {
    const search = useSearch({ from: '/unsubscribe' }) as { email?: string, token?: string, templateId?: string };
    const [selectedReason, setSelectedReason] = useState<string>("");
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [isSuccess, setIsSuccess] = useState(false);
    const [isVerifying, setIsVerifying] = useState(true);
    const [isValid, setIsValid] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const email = search.email || "";
    const token = search.token || "";
    const templateId = search.templateId || "";

    // Yükleme anında doğrulama yapmak yerine ("shifting the verification and action to the form submission stage" kuralına göre)
    // Eğer linkte token ve email varsa sayfayı baştan geçerli kabul edip doğrudan onay formunu gösteriyoruz.
    // Asıl token doğrulama işlemi (backend 400 hatası) AddSuppression (POST) sırasında yapılacaktır.
    useEffect(() => {
        if (!email || !token) {
            setIsValid(false);
            setError("Gerekli parametreler eksik (email veya token).");
        } else {
            setIsValid(true);
        }
        setIsVerifying(false);
    }, [email, token]);

    const handleSubmit = async () => {
        if (!email) {
            toast.error("E-posta adresi bulunamadı.");
            return;
        }
        if (!selectedReason) {
            toast.error("Lütfen bir neden seçin.");
            return;
        }

        setIsSubmitting(true);
        setError(null);
        try {
            await suppressionService.confirmUnsubscribe({ 
                email, 
                templateId, 
                reason: selectedReason, 
                token 
            });
            setIsSuccess(true);
            toast.success("Abonelikten başarıyla ayrıldınız.");
        } catch (err: unknown) {
            console.error(err);
            const errorMessage = getErrorMessage(err, "İşlem sırasında bir hata oluştu. Lütfen daha sonra tekrar deneyin.");
            setError(errorMessage);
            toast.error(errorMessage);
        } finally {
            setIsSubmitting(false);
        }
    };

    if (isVerifying) {
        return (
            <div className="min-h-screen flex items-center justify-center bg-slate-50">
                <div className="flex flex-col items-center gap-4">
                    <Loader2 className="h-10 w-10 text-primary animate-spin" />
                    <p className="text-slate-500 font-medium animate-pulse">Bağlantı doğrulanıyor...</p>
                </div>
            </div>
        );
    }

    if (!isValid) {
        return (
            <div className="min-h-screen flex items-center justify-center bg-slate-50 p-6 animate-in fade-in zoom-in duration-500">
                <Card className="w-full max-w-md text-center border-none shadow-xl bg-white p-8">
                    <div className="flex justify-center mb-6">
                        <div className="h-20 w-20 bg-red-100 rounded-full flex items-center justify-center">
                            <AlertCircle className="h-10 w-10 text-red-600" />
                        </div>
                    </div>
                    <CardTitle className="text-2xl font-bold text-slate-900 mb-2">Bağlantı Geçersiz</CardTitle>
                    <CardDescription className="text-slate-600 mb-8 text-base leading-relaxed">
                        {error || "Bu abonelikten ayrılma bağlantısı geçersiz veya süresi dolmuş olabilir. Lütfen e-postanızdaki bağlantıyı kontrol edin."}
                    </CardDescription>
                    <Button asChild variant="outline" className="w-full py-6 text-base font-semibold rounded-xl border-slate-200 hover:bg-slate-50">
                        <Link to="/">Ana Sayfaya Dön</Link>
                    </Button>
                </Card>
            </div>
        );
    }

    if (isSuccess) {
        return (
            <div className="min-h-screen flex items-center justify-center bg-slate-50 p-6 animate-in fade-in zoom-in duration-500">
                <Card className="w-full max-w-md text-center border-none shadow-xl bg-white p-8">
                    <div className="flex justify-center mb-6">
                        <div className="h-20 w-20 bg-green-100 rounded-full flex items-center justify-center animate-bounce">
                            <CheckCircle2 className="h-10 w-10 text-green-600" />
                        </div>
                    </div>
                    <CardTitle className="text-2xl font-bold text-slate-900 mb-2">Başarılı!</CardTitle>
                    <CardDescription className="text-slate-600 mb-8 text-base">
                        Abonelik tercihleriniz başarıyla güncellendi. Artık bu gönderim listesinden e-posta almayacaksınız.
                    </CardDescription>
                    <div className="h-1 w-full bg-slate-100 rounded-full overflow-hidden mb-8">
                        <div className="h-full bg-green-500 w-full animate-in slide-in-from-left duration-1000"></div>
                    </div>
                    <p className="text-sm text-slate-400">Tekrar görüşmek üzere.</p>
                </Card>
            </div>
        );
    }

    return (
        <div className="min-h-screen flex items-center justify-center bg-slate-50 p-6">
            <Card className="w-full max-w-md border-none shadow-2xl bg-white overflow-hidden">
                <div className="h-2 bg-primary w-full"></div>
                <CardHeader className="pt-8 pb-4 text-center">
                    <div className="flex justify-center mb-4">
                        <div className="p-3 bg-primary/10 rounded-xl text-primary">
                            <Mail className="h-8 w-8" />
                        </div>
                    </div>
                    <CardTitle className="text-2xl font-bold text-slate-900">Abonelikten Ayrıl</CardTitle>
                    <CardDescription className="text-slate-500 text-sm mt-2">
                        {email ? (
                            <span className="font-medium text-slate-700">{email}</span>
                        ) : (
                            "E-posta"
                        )} adresi için abonelik tercihlerini yönetin.
                    </CardDescription>
                </CardHeader>
                <CardContent className="space-y-6 pt-2 pb-8">
                    <div className="space-y-4">
                        <p className="text-sm font-semibold text-slate-700 mb-1 px-1">Neden ayrılmak istiyorsunuz?</p>
                        <div className="grid gap-2">
                            {REASONS.map((reason) => (
                                <div
                                    key={reason.id}
                                    onClick={() => setSelectedReason(reason.id)}
                                    className={`group flex items-center justify-between p-3 rounded-xl border-2 transition-all cursor-pointer ${selectedReason === reason.id
                                            ? "border-primary bg-primary/5 ring-1 ring-primary/20"
                                            : "border-slate-100 hover:border-slate-200 hover:bg-slate-50"
                                        }`}
                                >
                                    <span className={`text-sm font-medium ${selectedReason === reason.id ? "text-primary" : "text-slate-600"
                                        }`}>
                                        {reason.label}
                                    </span>
                                    <div className={`h-5 w-5 rounded-full border-2 flex items-center justify-center transition-all ${selectedReason === reason.id
                                            ? "border-primary bg-primary"
                                            : "border-slate-200 group-hover:border-slate-300"
                                        }`}>
                                        {selectedReason === reason.id && (
                                            <div className="h-2 w-2 rounded-full bg-white shadow-sm"></div>
                                        )}
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>

                    {error && (
                        <div className="flex items-center gap-3 p-4 bg-red-50 text-red-700 rounded-xl border border-red-100 animate-in slide-in-from-top-2">
                            <AlertCircle className="h-5 w-5 flex-shrink-0" />
                            <p className="text-xs font-medium">{error}</p>
                        </div>
                    )}

                    <Button
                        onClick={handleSubmit}
                        disabled={isSubmitting || !selectedReason}
                        className="w-full h-12 text-base font-semibold rounded-xl transition-all shadow-lg shadow-primary/20 hover:shadow-xl hover:shadow-primary/30 active:scale-[0.98]"
                    >
                        {isSubmitting ? (
                            <>
                                <Loader2 className="mr-2 h-5 w-5 animate-spin" />
                                İşleniyor...
                            </>
                        ) : (
                            <>
                                Onayla ve Ayrıl
                                <ChevronRight className="ml-2 h-5 w-5 opacity-50" />
                            </>
                        )}
                    </Button>

                    <p className="text-[11px] text-center text-slate-400 px-4">
                        Abonelikten ayrıldığınızda bu gönderim listesinden artık e-posta almayacaksınız. Bu işlemi istediğiniz zaman geri alamazsınız.
                    </p>
                </CardContent>
            </Card>
        </div>
    );
}
