import { useState } from 'react';
import { User, Key, Shield } from 'lucide-react';
import { ProfileSettings } from './ProfileSettings';
import { PasswordSettings } from './PasswordSettings';
import { SecuritySettings } from './SecuritySettings';

type Tab = 'profile' | 'password' | 'security';

export function SettingsPage() {
    const [activeTab, setActiveTab] = useState<Tab>('profile');

    return (
        <div className="p-6 max-w-7xl mx-auto w-full h-full flex flex-col md:flex-row gap-6">
            <div className="md:w-64 flex-shrink-0">
                <div className="sticky top-6">
                    <h1 className="text-2xl font-bold text-slate-900 mb-6 tracking-tight">Ayarlar</h1>
                    <nav className="flex flex-col space-y-1">
                        <button
                            onClick={() => setActiveTab('profile')}
                            className={`flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all ${activeTab === 'profile'
                                ? 'bg-primary/10 text-primary'
                                : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
                                }`}
                        >
                            <User className="h-4 w-4" />
                            Profil Bilgileri
                        </button>
                        <button
                            onClick={() => setActiveTab('password')}
                            className={`flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all ${activeTab === 'password'
                                ? 'bg-primary/10 text-primary'
                                : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
                                }`}
                        >
                            <Key className="h-4 w-4" />
                            Şifre Değiştir
                        </button>
                        <button
                            onClick={() => setActiveTab('security')}
                            className={`flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all ${activeTab === 'security'
                                ? 'bg-primary/10 text-primary'
                                : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
                                }`}
                        >
                            <Shield className="h-4 w-4" />
                            Güvenlik ve API
                        </button>
                    </nav>
                </div>
            </div>

            <div className="flex-1 max-w-3xl">
                <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
                    {activeTab === 'profile' && <ProfileSettings />}
                    {activeTab === 'password' && <PasswordSettings />}
                    {activeTab === 'security' && <SecuritySettings />}
                </div>
            </div>
        </div>
    );
}
