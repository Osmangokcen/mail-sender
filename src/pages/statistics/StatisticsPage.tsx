import { useQuery } from "@tanstack/react-query"
import { statisticsService } from "@/services/statisticsService"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Loader2, Mail, CalendarDays, Calendar, CalendarClock } from "lucide-react"
import { getErrorMessage } from "@/utils/errorHandler"

import {
    PieChart,
    Pie,
    Cell,
    BarChart,
    Bar,
    XAxis,
    YAxis,
    CartesianGrid,
    Tooltip as RechartsTooltip,
    ResponsiveContainer,
    Legend
} from "recharts"

export function StatisticsPage() {
    const { data: stats, isLoading, error } = useQuery({
        queryKey: ['statistics'],
        queryFn: statisticsService.getStatistics,
    });

    if (isLoading) {
        return (
            <div className="flex items-center justify-center p-12 min-h-[50vh]">
                <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
            </div>
        )
    }

    if (error || !stats) {
        const message = error ? getErrorMessage(error, "İstatistikler yüklenemedi.") : "Veri bulunamadı.";
        return (
            <div className="p-8 text-center text-red-500">
                {message}
            </div>
        )
    }

    // --- Graph 1 Data: Pie Chart (Template Dağılımı) ---
    // Record<string, number> tipindeki templateStats'ı Recharts formatına dönüştürüyoruz
    const COLORS = ['#3b82f6', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6', '#ec4899', '#14b8a6'];

    // Güvenlik kontrolü: stats.templateStats undefined ise boş array dön
    const templateStatsRaw = stats.templateStats || {};
    const pieData = Object.entries(templateStatsRaw).map(([name, value], index) => ({
        name: name,
        value: value,
        color: COLORS[index % COLORS.length]
    })).filter(item => item.value > 0);

    // --- Graph 2 Data: Bar Chart (Servis Dağılımı) ---
    const serviceStatsRaw = stats.serviceStats || {};
    const barData = Object.entries(serviceStatsRaw).map(([name, value]) => ({
        name: name,
        "Gönderim": value
    }));

    return (
        <div className="p-8 max-w-7xl mx-auto space-y-8">
            <div>
                <h1 className="text-3xl font-bold tracking-tight">Genel İstatistikler</h1>
                <p className="text-muted-foreground mt-2">
                    Uygulama üzerinden gönderilen tüm e-postaların dönemsel analiz ve dağılımları.
                </p>
            </div>

            {/* --- Summary Cards --- */}
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
                <Card>
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium">Toplam Gönderim</CardTitle>
                        <Mail className="h-4 w-4 text-primary" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold">{stats.totalSent || 0}</div>
                        <p className="text-xs text-muted-foreground">Tüm zamanların toplamı</p>
                    </CardContent>
                </Card>

                <Card>
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium">Haftalık Gönderim</CardTitle>
                        <CalendarDays className="h-4 w-4 text-emerald-500" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold text-emerald-600">{stats.weeklySent || 0}</div>
                        <p className="text-xs text-muted-foreground">Son 7 güne ait toplam</p>
                    </CardContent>
                </Card>

                <Card>
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium">Aylık Gönderim</CardTitle>
                        <Calendar className="h-4 w-4 text-blue-500" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold text-blue-600">{stats.monthlySent || 0}</div>
                        <p className="text-xs text-muted-foreground">Son 30 güne ait toplam</p>
                    </CardContent>
                </Card>

                <Card>
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium">Yıllık Gönderim</CardTitle>
                        <CalendarClock className="h-4 w-4 text-amber-500" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold text-amber-600">{stats.yearlySent || 0}</div>
                        <p className="text-xs text-muted-foreground">İçinde bulunduğumuz yıla ait</p>
                    </CardContent>
                </Card>
            </div>

            {/* --- Charts Section --- */}
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-2">

                {/* Chart 1: Pie Chart (Şablon Gönderim Dağılımı) */}
                <Card className="col-span-1 lg:col-span-1 border-slate-200 shadow-sm">
                    <CardHeader>
                        <CardTitle className="text-base">Şablon Dağılımı</CardTitle>
                        <CardDescription>Hangi şablonun ne kadar kullanıldığı.</CardDescription>
                    </CardHeader>
                    <CardContent>
                        <div className="h-[360px] w-full mt-4 flex items-center justify-center">
                            {pieData.length > 0 ? (
                                <ResponsiveContainer width="100%" height="100%">
                                    <PieChart>
                                        <Pie
                                            data={pieData}
                                            cx="50%"
                                            cy="45%"
                                            innerRadius={60}
                                            outerRadius={90}
                                            paddingAngle={4}
                                            dataKey="value"
                                        >
                                            {pieData.map((entry, index) => (
                                                <Cell key={`cell-${index}`} fill={entry.color} stroke="transparent" />
                                            ))}
                                        </Pie>
                                        <RechartsTooltip
                                            formatter={(value) => [value, 'Adet']}
                                            contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
                                        />
                                        <Legend
                                            verticalAlign="bottom"
                                            align="center"
                                            iconType="circle"
                                            wrapperStyle={{
                                                paddingTop: "20px",
                                                fontSize: "12px"
                                            }}
                                        />
                                    </PieChart>
                                </ResponsiveContainer>
                            ) : (
                                <div className="text-sm text-muted-foreground flex items-center h-full">
                                    Henüz yeterli şablon dağılım verisi bulunmuyor.
                                </div>
                            )}
                        </div>
                    </CardContent>
                </Card>

                {/* Chart 2: Bar Chart (Servislere Göre Karşılaştırma) */}
                <Card className="col-span-1 lg:col-span-1 border-slate-200 shadow-sm">
                    <CardHeader>
                        <CardTitle className="text-base">Servis Kullanımı</CardTitle>
                        <CardDescription>Kayıtlı e-posta servislerinin kullanım adetleri.</CardDescription>
                    </CardHeader>
                    <CardContent>
                        <div className="h-[360px] w-full mt-4 flex items-center justify-center">
                            {barData.length > 0 ? (
                                <ResponsiveContainer width="100%" height="100%">
                                    <BarChart data={barData} margin={{ top: 20, right: 30, left: 0, bottom: 5 }}>
                                        <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
                                        <XAxis dataKey="name" fontSize={12} tickLine={false} axisLine={false} tick={{ fill: '#64748b' }} />
                                        <YAxis fontSize={12} tickLine={false} axisLine={false} tick={{ fill: '#64748b' }} />
                                        <RechartsTooltip
                                            cursor={{ fill: '#f1f5f9' }}
                                            contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
                                        />
                                        <Bar dataKey="Gönderim" fill="#3b82f6" radius={[6, 6, 0, 0]} maxBarSize={50} />
                                    </BarChart>
                                </ResponsiveContainer>
                            ) : (
                                <div className="text-sm text-muted-foreground flex items-center h-full">
                                    Henüz yeterli servis kullanım verisi bulunmuyor.
                                </div>
                            )}
                        </div>
                    </CardContent>
                </Card>
            </div>
        </div>
    )
}
