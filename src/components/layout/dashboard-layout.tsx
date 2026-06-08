import { Link, useLocation, useNavigate } from '@tanstack/react-router'
import React, { useState, useEffect, type ReactNode } from 'react'
import { useAuth } from '@/components/common/AuthContext'
import { orgCookieHelpers, organizationService, type OrganizationEntity } from '@/services/organizationService'
import { SecureOrgLogo } from '@/components/common/SecureOrgLogo'
import {
    LayoutDashboard,
    FileText,
    History,
    Activity,
    BarChart,
    UserCircle,
    Settings,
    LogOut,
    Ban,
    Users
} from 'lucide-react'

interface NavItem {
    name: string;
    href: string;
    icon: React.ElementType;
    badge?: string;
}

const navigation: NavItem[] = [
    { name: 'Email Servisleri', href: '/mail-configs', icon: LayoutDashboard },
    { name: 'Email Şablonları', href: '/templates', icon: FileText },
    { name: 'Email Geçmişi', href: '/email-history', icon: History },
    { name: 'Engellenenler', href: '/suppressions', icon: Ban },
    { name: 'Rehber', href: '/contacts', icon: Users },
    { name: 'Olaylar', href: '/events', icon: Activity },
    { name: 'İstatistikler', href: '/statistics', icon: BarChart },
    { name: 'Organizasyon Üyeleri', href: '/organization', icon: UserCircle },
    { name: 'Ayarlar', href: '/settings', icon: Settings },
];

export function DashboardLayout({ children }: { children: ReactNode }) {
    const location = useLocation()
    const navigate = useNavigate()
    const { user, logout } = useAuth()
    const [isLogoutModalOpen, setIsLogoutModalOpen] = useState(false)
    const [selectedOrg] = useState(orgCookieHelpers.getSelectedOrg())
    const [fullOrgData, setFullOrgData] = useState<OrganizationEntity | null>(null)

    useEffect(() => {
        const fetchOrgDetails = async () => {
            try {
                const org = await organizationService.getActiveOrganization();
                setFullOrgData(org);
            } catch (err) {
                console.error("Failed to fetch active org", err);
            }
        };
        fetchOrgDetails();
    }, []);

    // useAuth içindeki user state'i artık otomatik güncelleniyor
    const username = user?.firstName || 'Kullanıcı'

    const isActive = (path: string) => location.pathname === path

    const handleLogout = () => {
        setIsLogoutModalOpen(true)
    }

    const confirmLogout = () => {
        setIsLogoutModalOpen(false)
        logout()
        navigate({ to: '/' })
    }

    const cancelLogout = () => {
        setIsLogoutModalOpen(false)
    }

    return (
        <div className="flex min-h-screen flex-col bg-gray-100">
            {/* Top Header */}
            <header className="sticky top-0 z-30 flex h-14 items-center justify-between border-b bg-white px-4 sm:px-6 shadow-sm">
                <div className="flex items-center gap-2 text-primary">
                    <div className="h-8 w-8 overflow-hidden rounded-md shadow-sm border border-border">
                        <SecureOrgLogo 
                            orgCode={selectedOrg?.orgCode || ''} 
                            orgName={selectedOrg?.name || ''} 
                            hasLogo={!!(fullOrgData?.logoPath || selectedOrg?.logoPath)}
                            className="h-full w-full object-contain"
                            fallbackClassName="h-full w-full flex items-center justify-center bg-primary/10 text-[10px] font-bold"
                        />
                    </div>
                    <div className="flex flex-col -space-y-1">
                        <span className="text-base font-bold tracking-tight text-slate-900">
                            MailSender
                        </span>
                        <span className="text-[10px] font-medium text-slate-500 uppercase tracking-widest">
                            {selectedOrg?.name || 'Aselsis'}
                        </span>
                    </div>
                </div>

                <div className="flex flex-1 items-center justify-end px-6 text-sm text-slate-600 font-medium">
                    <div className="flex items-center gap-6 ml-auto">
                        <div className="flex items-center gap-2 font-semibold">
                            <span className="w-2 h-2 rounded-full bg-green-500"></span>
                            Merhaba, {username}
                        </div>
                        <span className="cursor-pointer hover:text-primary transition-colors">Dökümanlar</span>
                        <Link to="/support" className="cursor-pointer hover:text-primary transition-colors">Destek</Link>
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
                                        to={item.href as React.ComponentProps<typeof Link>['to']}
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

            {/* Logout Modal */}
            {isLogoutModalOpen && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm">
                    <div className="w-full max-w-md rounded-lg bg-white p-6 shadow-xl">
                        <div className="flex flex-col items-center text-center">
                            <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-red-100">
                                <LogOut className="h-6 w-6 text-red-600" />
                            </div>
                            <h3 className="mb-2 text-lg font-semibold text-gray-900">
                                Çıkış Yapmak Üzeresiniz
                            </h3>
                            <p className="mb-6 text-sm text-gray-500">
                                Hesabınızdan çıkış yapmak istediğinize emin misiniz? Bu işlemden sonra oturumunuz sonlandırılacak.
                            </p>
                            <div className="flex w-full gap-3">
                                <button
                                    onClick={cancelLogout}
                                    className="flex-1 rounded-md border border-gray-300 bg-white px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-primary focus:ring-offset-2"
                                >
                                    İptal
                                </button>
                                <button
                                    onClick={confirmLogout}
                                    className="flex-1 rounded-md bg-red-600 px-4 py-2 text-sm font-medium text-white hover:bg-red-700 focus:outline-none focus:ring-2 focus:ring-red-500 focus:ring-offset-2"
                                >
                                    Evet, Çıkış Yap
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            )}
        </div>
    )
}
