import { apiClient } from "./axiosClient";

export interface TeamCreateRequest {
    name: string;
}

export interface TeamResponse {
    id: number;
    inviteId?: number;
    name: string;
    ownerName: string;
    myRole: string;
    createdAt: string;
}

/** Swagger: InviteRequest → { teamId, email, role, canManageServices, canManageTemplates, canManageAccount } */
export interface InviteRequest {
    teamId: number;
    email: string;
    role?: string;
    canManageServices?: boolean;
    canManageTemplates?: boolean;
    canManageAccount?: boolean;
}

/** Swagger: TeamMemberResponse → { inviteId, email, status, role, invitedAt, canManageServices, canManageTemplates, canManageAccount, is2faEnabled } */
export interface TeamMemberResponse {
    inviteId: number;
    email: string;
    status: string;
    role?: string;
    invitedAt: string;
    canManageServices?: boolean;
    canManageTemplates?: boolean;
    canManageAccount?: boolean;
    is2faEnabled?: boolean;
}

export const teamService = {
    /** 1. Dahil Olduğum Tüm Takımları Getir */
    getMyTeams: async (): Promise<TeamResponse[]> => {
        return await apiClient.get<TeamResponse[]>("/teams");
    },

    /** 2. Yeni Bir Takım Oluştur */
    createTeam: async (data: TeamCreateRequest): Promise<TeamResponse> => {
        return await apiClient.post<TeamResponse>("/teams", { data });
    },

    /** 3. Belirli Bir Takıma Kullanıcı Davet Et */
    inviteUser: async (data: InviteRequest): Promise<string> => {
        return await apiClient.post<string>("/teams/invites", { data });
    },

    /** 4. Bana Gelen (Bekleyen) Takım Davetlerini Getir */
    getMyPendingInvites: async (): Promise<TeamResponse[]> => {
        return await apiClient.get<TeamResponse[]>("/teams/invites/pending");
    },

    /** 5. Gelen Takım Davetini Kabul Et */
    acceptInvite: async (inviteId: number): Promise<string> => {
        return await apiClient.post<string>(`/teams/invites/${inviteId}/acceptances`);
    },

    /** 6. Gelen Takım Davetini Reddet */
    rejectInvite: async (inviteId: number): Promise<string> => {
        return await apiClient.post<string>(`/teams/invites/${inviteId}/rejections`);
    },

    /** 7. Belirli Bir Takımın Mevcut Üyelerini Listele */
    getTeamMembers: async (teamId: number): Promise<TeamMemberResponse[]> => {
        return await apiClient.get<TeamMemberResponse[]>(`/teams/${teamId}/members`);
    },

    /** 8. Takımdan Üye Çıkar (Sadece Takım Sahibi) */
    removeMember: async (teamId: number, memberId: number): Promise<string> => {
        return await apiClient.delete<string>(`/teams/${teamId}/members/${memberId}`);
    },

    /** 9. Takım Sahipliğini Başka Bir Üyeye Devret */
    transferOwnership: async (teamId: number, memberId: number): Promise<string> => {
        return await apiClient.put<string>(`/teams/${teamId}/ownership-transfers/${memberId}`);
    },

    /** 10. Dahil Olduğun Takımdan Kendi İsteğinle Ayrıl */
    leaveTeam: async (teamId: number): Promise<string> => {
        return await apiClient.delete<string>(`/teams/${teamId}/memberships`);
    },

    /** 11. Takımı Tamamen Sistemden Sil (Sadece Takım Sahibi) */
    deleteTeam: async (teamId: number): Promise<string> => {
        return await apiClient.delete<string>(`/teams/${teamId}`);
    },

    /** 12. Takım Üyesinin İzinlerini Güncelle — PUT /teams/{teamId}/members/{memberId}/permissions */
    updateMemberPermissions: async (teamId: number, memberId: number, data: Omit<InviteRequest, 'teamId' | 'email'>): Promise<string> => {
        return await apiClient.put<string>(`/teams/${teamId}/members/${memberId}/permissions`, { data });
    }
};
