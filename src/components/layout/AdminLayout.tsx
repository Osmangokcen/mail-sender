import React, { useState, type ReactNode } from 'react';
import { Link, useLocation, useNavigate } from '@tanstack/react-router';
import {
    LayoutDashboard,
    Users,
    Settings,
    LogOut,
    Shield
} from 'lucide-react';
import Cookies from 'js-cookie';

interface NavItem {
    name: string;
    href: string;
    icon: React.ElementType;
}

const navigation: NavItem[] = [
    { name: 'Dashboard', href: '/admin/dashboard', icon: LayoutDashboard },
    { name: 'Kullanıcılar', href: '/admin/users', icon: Users },
    { name: 'Güvenlik', href: '/admin/security', icon: Settings },
];

export function AdminLayout({ children }: { children: ReactNode }) {
    const location = useLocation();
    const navigate = useNavigate();
    const [isLogoutModalOpen, setIsLogoutModalOpen] = useState(false);

    const isActive = (path: string) => location.pathname.startsWith(path);

    const handleLogout = () => {
        setIsLogoutModalOpen(true);
    };

    const confirmLogout = () => {
        setIsLogoutModalOpen(false);
        Cookies.remove('admin_token');
        navigate({ to: '/admin' });
    };

    const cancelLogout = () => {
        setIsLogoutModalOpen(false);
    };

    return (
        <div className="flex min-h-screen flex-col bg-slate-50">
            {/* Top Header */}
            <header className="sticky top-0 z-30 flex h-16 items-center justify-between border-b bg-white px-4 sm:px-6 shadow-sm">
                <div className="flex items-center gap-3">
                    <img src="/logo.png" alt="Aselsis Logo" className="h-10 w-10 object-contain" />
                    <span className="text-xl font-bold tracking-tight text-primary">MailSender Admin</span>
                </div>

                <div className="flex flex-1 items-center justify-end px-6 text-sm font-medium text-slate-600">
                    <div className="flex items-center gap-4 ml-auto">
                        <Link to="/" className="cursor-pointer hover:text-primary transition-colors">Ana Uygulama</Link>
                        <span onClick={handleLogout} className="cursor-pointer text-red-500 hover:text-red-600 transition-colors">Admin Çıkış</span>
                    </div>
                </div>
            </header>

            <div className="flex flex-1 overflow-hidden">
                {/* Sidebar */}
                <aside className="hidden w-64 flex-col border-r bg-white md:flex shadow-sm">
                    <div className="flex-1 overflow-auto py-6">
                        <nav className="grid items-start px-3 text-sm font-medium">
                            {navigation.map((item, index) => {
                                const isNavActive = isActive(item.href);
                                return (
                                    <Link
                                        key={index}
                                        to={item.href as React.ComponentProps<typeof Link>['to']}
                                        className={`flex items-center gap-3 rounded-md px-3 py-2.5 transition-all mb-1 ${isNavActive
                                            ? "bg-primary text-white font-semibold shadow-sm"
                                            : "text-slate-600 hover:bg-slate-100 hover:text-slate-900"
                                            }`}
                                    >
                                        <item.icon className={`h-4 w-4 ${isNavActive ? 'text-white' : 'text-slate-500'}`} />
                                        {item.name}
                                    </Link>
                                );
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
                    <div className="w-full max-w-sm rounded-lg bg-white p-6 shadow-xl">
                        <div className="flex flex-col items-center text-center">
                            <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-red-100">
                                <LogOut className="h-6 w-6 text-red-600" />
                            </div>
                            <h3 className="mb-2 text-lg font-semibold text-slate-900">
                                Çıkış Yap
                            </h3>
                            <p className="mb-6 text-sm text-slate-500">
                                Admin panelinden çıkış yapmak istiyor musunuz?
                            </p>
                            <div className="flex w-full gap-3">
                                <button
                                    onClick={cancelLogout}
                                    className="flex-1 rounded-md border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
                                >
                                    İptal
                                </button>
                                <button
                                    onClick={confirmLogout}
                                    className="flex-1 rounded-md bg-red-600 px-4 py-2 text-sm font-medium text-white hover:bg-red-700"
                                >
                                    Çıkış Yap
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}
