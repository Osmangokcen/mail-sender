import { apiClient, api } from "./axiosClient";
import Cookies from 'js-cookie';

// ─── Tipler ────────────────────────────────────────────────────────────────────

export type OrganizationRole = "ADMIN" | "MANAGER" | "MEMBER";

export interface OrganizationEntity {
  id: string;
  createdAt: string;
  name: string;
  orgCode: string;
  ownerId: string;
  myRole: OrganizationRole;
  logoPath?: string;
}

export interface OrganizationInvitationResponse {
  id: string;
  organizationName: string;
  orgCode: string;
  role: OrganizationRole;
  invitedAt: string;
}

export interface OrganizationMemberDetailResponse {
  memberId: string;
  email: string;
  firstName?: string;
  lastName?: string;
  role: OrganizationRole;
  status: "PENDING" | "ACCEPTED" | "REJECTED";
  joinedAt: string;
}

// ─── Cookie Yardımcıları ───────────────────────────────────────────────────────

const COOKIE_OPTIONS = { expires: 7, secure: true, sameSite: 'strict' as const };

export const orgCookieHelpers = {
  /** Seçilen organizasyonu cookie'ye kaydet */
  setSelectedOrg: (org: Pick<OrganizationEntity, 'id' | 'orgCode' | 'name' | 'logoPath'>) => {
    Cookies.set('selectedOrgId', org.id, COOKIE_OPTIONS);
    Cookies.set('selectedOrgCode', org.orgCode, COOKIE_OPTIONS);
    Cookies.set('selectedOrgName', org.name, COOKIE_OPTIONS);
    if (org.logoPath) {
      Cookies.set('selectedOrgLogo', org.logoPath, COOKIE_OPTIONS);
    } else {
      Cookies.remove('selectedOrgLogo');
    }
  },

  /** Cookie'den seçili organizasyonu oku */
  getSelectedOrg: (): { id: string; orgCode: string; name: string; logoPath?: string } | null => {
    const id = Cookies.get('selectedOrgId');
    const orgCode = Cookies.get('selectedOrgCode');
    const name = Cookies.get('selectedOrgName');
    const logoPath = Cookies.get('selectedOrgLogo');

    if (id && orgCode && name) {
      return { id, orgCode, name, logoPath };
    }
    return null;
  },

  /** Seçili organizasyon cookie'lerini temizle */
  clearSelectedOrg: () => {
    Cookies.remove('selectedOrgId');
    Cookies.remove('selectedOrgCode');
    Cookies.remove('selectedOrgName');
    Cookies.remove('selectedOrgLogo');
  }
};

// ─── Servis ────────────────────────────────────────────────────────────────────

export const organizationService = {
  /** 1. Kullanıcının üye olduğu organizasyonları listele */
  getMyOrganizations: async (): Promise<OrganizationEntity[]> => {
    return await apiClient.get<OrganizationEntity[]>("/organization/my");
  },

  /** 2. Aktif (seçili) organizasyonu getir */
  getActiveOrganization: async (): Promise<OrganizationEntity> => {
    return await apiClient.get<OrganizationEntity>("/organization/active");
  },

  /** 3. Kullanıcıya gelen bekleyen davetleri listele */
  getPendingInvitations: async (): Promise<OrganizationInvitationResponse[]> => {
    return await apiClient.get<OrganizationInvitationResponse[]>("/organization/invitations/pending");
  },

  /** 4. Yeni organizasyon oluştur */
  createOrganization: async (name: string): Promise<OrganizationEntity> => {
    return await apiClient.post<OrganizationEntity>("/organization", null, {
      params: { name }
    });
  },

  /** 5. Organizasyona kullanıcı davet et */
  inviteUser: async (orgCode: string, email: string, role: OrganizationRole): Promise<string> => {
    return await apiClient.post<string>("/organization/invite", null, {
      params: { orgCode, email, role }
    });
  },

  /** 6. Daveti kabul et */
  acceptInvite: async (id: string): Promise<string> => {
    return await apiClient.post<string>(`/organization/invite/${id}/accept`);
  },

  /** 7. Daveti reddet */
  rejectInvite: async (id: string): Promise<string> => {
    return await apiClient.post<string>(`/organization/invite/${id}/reject`);
  },

  /** 8. Organizasyon üyelerini listele */
  getOrganizationMembers: async (orgCode: string): Promise<OrganizationMemberDetailResponse[]> => {
    return await apiClient.get<OrganizationMemberDetailResponse[]>(`/organization/${orgCode}/members`);
  },

  /** 9. Üyeyi organizasyondan çıkar */
  removeMember: async (orgCode: string, memberId: string): Promise<void> => {
    await apiClient.delete(`/organization/${orgCode}/members/${memberId}`);
  },

  /** 10. Yönetimi devret */
  transferAdminship: async (orgCode: string, memberId: string): Promise<void> => {
    await apiClient.put(`/organization/${orgCode}/transfer-adminship/${memberId}`);
  },

  /** 11. Organizasyon adını güncelle */
  updateOrganizationName: async (orgCode: string, name: string): Promise<void> => {
    await apiClient.put(`/organization/${orgCode}/name`, null, {
      params: { name }
    });
  },

  /** 11b. Üye rolünü güncelle (Yeni) */
  updateMemberRole: async (orgCode: string, memberId: string, role: OrganizationRole): Promise<void> => {
    await apiClient.put(`/organization/${orgCode}/members/${memberId}/role`, null, {
      params: { role }
    });
  },

  /** 11c. Ayarlara erişim kontrolü (Yeni) */
  checkSettingsAccess: async (orgCode: string): Promise<boolean> => {
    const response = await apiClient.get<boolean>(`/organization/${orgCode}/check-settings-access`);
    return response;
  },

  /** 12. Organizasyonu sil */
  deleteOrganization: async (orgCode: string): Promise<void> => {
    await apiClient.delete(`/organization/${orgCode}`);
  },

  /** 13. Organizasyondan ayrıl */
  leaveOrganization: async (orgCode: string): Promise<void> => {
    await apiClient.post(`/organization/${orgCode}/leave`);
  },

  /** 14. Organizasyon logosunu güncelle */
  updateOrganizationLogo: async (orgCode: string, file: File): Promise<string> => {
    const formData = new FormData();
    formData.append("file", file);
    
    return await apiClient.post<string>(`/organization/${orgCode}/logo`, formData, {
      headers: {
        "Content-Type": "multipart/form-data"
      }
    });
  },

  /** 15. Organizasyon logo URL'sini al */
  getOrganizationLogoUrl: (orgCode: string): string => {
    return `https://shaunna-gainful-kimberely.ngrok-free.dev/api/v1/organization/${orgCode}/logo`;
  },

  /** 16. Organizasyon logosunu Blob olarak al (Yetkilendirme ile) */
  getOrganizationLogoBlob: async (orgCode: string): Promise<Blob> => {
    const response = await api.get(`/organization/${orgCode}/logo`, {
      responseType: 'blob'
    });
    return response.data;
  },

  /** 17. Organizasyon logosunu kaldır */
  removeOrganizationLogo: async (orgCode: string): Promise<void> => {
    await apiClient.delete(`/organization/${orgCode}/logo`);
  }
};
