import { createContext, useContext, useState, useEffect, type ReactNode } from 'react';
import Cookies from 'js-cookie';

interface User {
    firstName: string;
    lastName: string;
    email?: string;
    role?: string;
}

interface AuthContextType {
    user: User | null;
    isAuthenticated: boolean;
    isLoading: boolean;
    login: (token: string, user: User) => void;
    logout: () => void;
    updateUser: (user: Partial<User>) => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider = ({ children }: { children: ReactNode }) => {
    const [user, setUser] = useState<User | null>(null);
    const [isLoading, setIsLoading] = useState(true);

    useEffect(() => {
        // Uygulama yüklendiğinde çerezlerden kullanıcıyı oku
        const token = Cookies.get('token');
        const username = Cookies.get('username');

        if (token && username) {
            const nameParts = username.split(' ');
            // eslint-disable-next-line
            setUser({
                firstName: nameParts[0] || '',
                lastName: nameParts.slice(1).join(' ') || ''
            });
        }
        setIsLoading(false);
    }, []);

    const login = (token: string, userData: User) => {
        // Çerezleri ayarla (Mentorün isteği üzerine veri burada saklanmaya devam ediyor)
        Cookies.set('token', token, { expires: 7, secure: true, sameSite: 'strict' });
        
        const fullName = `${userData.firstName} ${userData.lastName}`.trim();
        Cookies.set('username', fullName, { expires: 7, secure: true, sameSite: 'strict' });
        
        setUser(userData);
    };

    const logout = () => {
        Cookies.remove('token');
        Cookies.remove('username');
        Cookies.remove('selectedOrgId');
        Cookies.remove('selectedOrgCode');
        Cookies.remove('selectedOrgName');
        setUser(null);
    };

    const updateUser = (userData: Partial<User>) => {
        setUser(prev => {
            if (!prev) return null;
            const updated = { ...prev, ...userData };
            
            // Çerezi de senkronize et
            const fullName = `${updated.firstName} ${updated.lastName}`.trim();
            Cookies.set('username', fullName, { expires: 7, secure: true, sameSite: 'strict' });
            
            return updated;
        });
    };

    return (
        <AuthContext.Provider value={{ 
            user, 
            isAuthenticated: !!user, 
            isLoading, 
            login, 
            logout, 
            updateUser 
        }}>
            {children}
        </AuthContext.Provider>
    );
};

export const useAuth = () => {
    const context = useContext(AuthContext);
    if (context === undefined) {
        throw new Error('useAuth must be used within an AuthProvider');
    }
    return context;
};
