import { Link, useLocation, useNavigate } from '@tanstack/react-router'
import { useState, useEffect, type ReactNode } from 'react'
import Cookies from 'js-cookie'
import {
    LayoutDashboard,
    Mail,
    FileText,
    History,
    Activity,
    BarChart,
    UserCircle,
    Settings
} from 'lucide-react'

interface NavItem {
    name: string;
    href: string;
    icon: React.ElementType;
    badge?: string;
}

const navigation: NavItem[] = [
    { name: 'Email Servisleri', href: '/services', icon: LayoutDashboard },
    { name: 'Email Şablonları', href: '/templates', icon: FileText },
    { name: 'Email Geçmişi', href: '/email-history', icon: History },
    { name: 'Olaylar', href: '/events', icon: Activity },
    { name: 'İstatistikler', href: '/statistics', icon: BarChart },
    { name: 'Takım Üyeleri', href: '/team', icon: UserCircle },
    { name: 'Hesap', href: '/account', icon: Settings },
    { name: 'Kişisel Ayarlar', href: '/settings', icon: Settings },
];

export function DashboardLayout({ children }: { children: ReactNode }) {
    const location = useLocation()
    const navigate = useNavigate()
    const [username, setUsername] = useState('Kullanıcı')

    useEffect(() => {
        const storedName = localStorage.getItem('username')
        if (storedName) {
            setUsername(storedName)
        }
    }, [])

    const isActive = (path: string) => location.pathname === path

    const handleLogout = () => {
        Cookies.remove('token')
        localStorage.removeItem('username')
        navigate({ to: '/login' })
    }

    return (
        <div className="flex min-h-screen flex-col bg-gray-100">
            {/* Top Header */}
            <header className="sticky top-0 z-30 flex h-14 items-center justify-between border-b bg-white px-4 sm:px-6 shadow-sm">
                <div className="flex items-center gap-2 text-primary">
                    <Mail className="h-6 w-6" />
                    <span className="text-xl font-bold tracking-tight">Aselsis MailSender</span>
                </div>

                <div className="flex flex-1 items-center justify-end px-6 text-sm text-slate-600 font-medium">
                    <div className="flex items-center gap-6 ml-auto">
                        <div className="flex items-center gap-2 font-semibold">
                            <span className="w-2 h-2 rounded-full bg-green-500"></span>
                            Merhaba, {username}
                        </div>
                        <span className="cursor-pointer hover:text-primary transition-colors">Dökümanlar</span>
                        <span className="cursor-pointer hover:text-primary transition-colors">Destek</span>
                        <span onClick={handleLogout} className="cursor-pointer hover:text-red-500 transition-colors">Çıkış Yap</span>
                    </div>
                </div>
            </header>

            <div className="flex flex-1 overflow-hidden">
                {/* Sidebar */}
                <aside className="hidden w-64 flex-col border-r bg-white md:flex">
                    <div className="flex-1 overflow-auto py-4">
                        <nav className="grid items-start px-2 text-sm font-medium">
                            {navigation.map((item, index) => {
                                const isNavActive = isActive(item.href)
                                return (
                                    <Link
                                        key={index}
                                        to={item.href as any}
                                        className={`flex items-center gap-3 rounded-md px-3 py-2.5 transition-all mb-1 ${isNavActive
                                            ? "bg-primary/10 text-primary font-semibold border-l-4 border-primary"
                                            : "text-slate-600 hover:bg-slate-100 hover:text-slate-900 border-l-4 border-transparent"
                                            }`}
                                    >
                                        <item.icon className="h-4 w-4" />
                                        {item.name}
                                        {item.badge && (
                                            <span className="ml-auto rounded-sm bg-primary px-1.5 py-0.5 text-[10px] font-bold text-white uppercase">
                                                {item.badge}
                                            </span>
                                        )}
                                    </Link>
                                )
                            })}
                        </nav>
                    </div>
                </aside>

                {/* Main Content */}
                <main className="flex-1 overflow-y-auto">
                    {children}
                </main>
            </div>
        </div>
    )
}
