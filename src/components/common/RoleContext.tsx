import { createContext, useContext, useState, useEffect, type ReactNode } from 'react';
import { organizationService, orgCookieHelpers, type OrganizationRole } from '@/services/organizationService';
import { authService } from '@/services/authService';
import Cookies from 'js-cookie';

interface RoleContextType {
    role: OrganizationRole | null;
    canEdit: boolean;
    canManageUsers: boolean;
    isMember: boolean;
    isLoading: boolean;
    refreshRole: () => Promise<void>;
    checkPermission: () => Promise<boolean>; // Yedek kontrol için
}

const RoleContext = createContext<RoleContextType | undefined>(undefined);

export const RoleProvider = ({ children }: { children: ReactNode }) => {
    const [role, setRole] = useState<OrganizationRole | null>(null);
    const [isLoading, setIsLoading] = useState(true);

    const refreshRole = async () => {
        setIsLoading(true);
        const selectedOrg = orgCookieHelpers.getSelectedOrg();
        
        if (!selectedOrg) {
            setRole(null);
            setIsLoading(false);
            return;
        }

        try {
            // 0. Mevcut kullanıcıyı alalım (email eşleşmesi için)
            const currentAccount = await authService.getCurrentAccount();

            // 1. Üye listesini çekip kendimizi bulalım
            const [members, settingsAccess] = await Promise.all([
                organizationService.getOrganizationMembers(selectedOrg.orgCode).catch(() => []),
                organizationService.checkSettingsAccess(selectedOrg.orgCode).catch(() => false)
            ]);

            // Üyeler listesinde KENDİMİZİ bulalım
            const myEntry = members.find(m => m.email === currentAccount.email && m.status === 'ACCEPTED');

            if (myEntry) {
                setRole(myEntry.role);
            } else if (settingsAccess) {
                // Eğer listede yoksak ama settingsAccess varsa en azından MANAGER'dır
                setRole('MANAGER');
            } else {
                setRole('MEMBER');
            }
        } catch (error) {
            console.error("Role fetch error:", error);
            setRole(null);
        } finally {
            setIsLoading(false);
        }
    };

    const checkPermission = async () => {
        const selectedOrg = orgCookieHelpers.getSelectedOrg();
        if (!selectedOrg) return false;
        try {
            return await organizationService.checkSettingsAccess(selectedOrg.orgCode);
        } catch {
            return false;
        }
    };

    const selectedOrgCode = Cookies.get('selectedOrgCode');

    useEffect(() => {
        refreshRole();
        // eslint-disable-next-line
    }, [selectedOrgCode]);

    const canEdit = role === 'ADMIN' || role === 'MANAGER';
    const canManageUsers = role === 'ADMIN';
    const isMember = role === 'MEMBER';

    return (
        <RoleContext.Provider value={{
            role,
            canEdit,
            canManageUsers,
            isMember,
            isLoading,
            refreshRole,
            checkPermission
        }}>
            {children}
        </RoleContext.Provider>
    );
};

export const useRole = () => {
    const context = useContext(RoleContext);
    if (context === undefined) {
        throw new Error('useRole must be used within a RoleProvider');
    }
    return context;
};
