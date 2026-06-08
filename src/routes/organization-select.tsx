import { createFileRoute, useNavigate } from '@tanstack/react-router';
import { useState, useEffect, useCallback } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from '@/components/ui/dialog';
import { Loader2, Plus, Building2, CheckCircle2, XCircle, AlertTriangle, Upload, X, Mail } from 'lucide-react';
import { toast } from 'sonner';
import { getErrorMessage } from '@/utils/errorHandler';
import {
  organizationService,
  orgCookieHelpers,
  type OrganizationEntity,
  type OrganizationInvitationResponse
} from '@/services/organizationService';
import { SecureOrgLogo } from '@/components/common/SecureOrgLogo';
import { useAuth } from '@/components/common/AuthContext';
import { LogOut } from 'lucide-react';

export const Route = createFileRoute('/organization-select')({
  component: OrganizationSelectPage,
});

function OrganizationSelectPage() {
  const navigate = useNavigate();
  const { logout } = useAuth();

  // ─── State ─────────────────────────────────────────────────────────────────
  const [organizations, setOrganizations] = useState<OrganizationEntity[]>([]);
  const [invitations, setInvitations] = useState<OrganizationInvitationResponse[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [loadingOrgId, setLoadingOrgId] = useState<string | null>(null);
  const [processingInviteId, setProcessingInviteId] = useState<string | null>(null);

  // Davet Modalı
  const [showInviteModal, setShowInviteModal] = useState(false);

  // Organizasyon Oluşturma Dialogu
  const [showCreateDialog, setShowCreateDialog] = useState(false);
  const [newOrgName, setNewOrgName] = useState('');
  const [selectedLogo, setSelectedLogo] = useState<File | null>(null);
  const [logoPreview, setLogoPreview] = useState<string | null>(null);
  const [isCreating, setIsCreating] = useState(false);

  // Çıkış Onayı Modalı
  const [showLogoutConfirm, setShowLogoutConfirm] = useState(false);

  // ─── Veri Yükleme ──────────────────────────────────────────────────────────
  const fetchData = useCallback(async () => {
    setIsLoading(true);
    setLoadError(null);
    try {
      const [orgs, invites] = await Promise.all([
        organizationService.getMyOrganizations(),
        organizationService.getPendingInvitations()
      ]);

      setOrganizations(Array.isArray(orgs) ? orgs : []);
      setInvitations(Array.isArray(invites) ? invites : []);

      // Bekleyen davet varsa modalı aç
      if (Array.isArray(invites) && invites.length > 0) {
        setShowInviteModal(true);
      }
    } catch (error) {
      const msg = getErrorMessage(error, "Organizasyon verileri yüklenirken bir hata oluştu.");
      setLoadError(msg);
      toast.error(msg);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  // ─── Davet İşlemleri ──────────────────────────────────────────────────────
  const handleAcceptInvite = async (id: string) => {
    setProcessingInviteId(id);
    try {
      await organizationService.acceptInvite(id);
      toast.success("Davet kabul edildi!");
      // Listeyi güncelle
      const remaining = invitations.filter(i => i.id !== id);
      setInvitations(remaining);
      if (remaining.length === 0) {
        setShowInviteModal(false);
      }
      // Organizasyon listesini yeniden çek (kabul edilen org eklendi)
      const orgs = await organizationService.getMyOrganizations();
      setOrganizations(Array.isArray(orgs) ? orgs : []);
    } catch (error) {
      toast.error(getErrorMessage(error, "Davet kabul edilirken bir hata oluştu."));
    } finally {
      setProcessingInviteId(null);
    }
  };

  const handleDeclineInvite = async (id: string) => {
    setProcessingInviteId(id);
    try {
      await organizationService.rejectInvite(id);
      toast.success("Davet reddildi.");
      const remaining = invitations.filter(i => i.id !== id);
      setInvitations(remaining);
      if (remaining.length === 0) {
        setShowInviteModal(false);
      }
    } catch (error) {
      toast.error(getErrorMessage(error, "Davet reddedilirken bir hata oluştu."));
    } finally {
      setProcessingInviteId(null);
    }
  };

  const handleLogout = () => {
    setShowLogoutConfirm(true);
  };

  const confirmLogout = () => {
    logout();
    toast.success("Başarıyla çıkış yapıldı.");
    navigate({ to: '/login' });
  };

  // ─── Organizasyon Seçimi ──────────────────────────────────────────────────
  const handleSelectOrganization = (org: OrganizationEntity) => {
    setLoadingOrgId(org.id);
    // Seçimi çerezlere kaydet
    orgCookieHelpers.setSelectedOrg({
      id: org.id,
      orgCode: org.orgCode,
      name: org.name,
      logoPath: org.logoPath
    });

    // Kısa geçiş efekti
    setTimeout(() => {
      navigate({ to: '/mail-configs' });
    }, 800);
  };

  // ─── Organizasyon Oluşturma ───────────────────────────────────────────────
  const handleCreateOrganization = async () => {
    const trimmedName = newOrgName.trim();
    if (!trimmedName) {
      toast.error("Organizasyon adı boş bırakılamaz.");
      return;
    }

    setIsCreating(true);
    try {
      const newOrg = await organizationService.createOrganization(trimmedName);

      // Logo seçilmişse yükle
      if (selectedLogo) {
        try {
          await organizationService.updateOrganizationLogo(newOrg.orgCode, selectedLogo);
        } catch (logoError) {
          console.error("Logo upload failed", logoError);
          toast.warning("Organizasyon oluşturuldu fakat logo yüklenirken bir hata oluştu.");
        }
      }

      toast.success(`"${newOrg.name}" organizasyonu başarıyla oluşturuldu!`);

      // Oluşturulan org'u otomatik seç ve dashboard'a git
      orgCookieHelpers.setSelectedOrg({
        id: newOrg.id,
        orgCode: newOrg.orgCode,
        name: newOrg.name
      });

      setShowCreateDialog(false);
      setNewOrgName('');
      setSelectedLogo(null);
      setLogoPreview(null);

      setTimeout(() => {
        navigate({ to: '/mail-configs' });
      }, 500);
    } catch (error) {
      toast.error(getErrorMessage(error, "Organizasyon oluşturulurken bir hata oluştu."));
    } finally {
      setIsCreating(false);
    }
  };

  const handleLogoChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      if (file.size > 2 * 1024 * 1024) {
        toast.error("Logo boyutu 2MB'dan küçük olmalıdır.");
        return;
      }
      setSelectedLogo(file);
      const reader = new FileReader();
      reader.onloadend = () => {
        setLogoPreview(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const removeLogo = () => {
    setSelectedLogo(null);
    setLogoPreview(null);
  };

  // ─── Rol etiketi çevirisi ─────────────────────────────────────────────────
  const getRoleLabel = (role: string) => {
    switch (role) {
      case 'ADMIN': return 'Sahip';
      case 'MANAGER': return 'Yönetici';
      case 'MEMBER': return 'Üye';
      default: return role;
    }
  };

  // ─── Skeleton Kartlar (Loading) ───────────────────────────────────────────
  const SkeletonCard = () => (
    <div className="p-6 rounded-2xl bg-card border border-border shadow-lg flex flex-col items-center text-center space-y-4 w-44 md:w-52 animate-pulse">
      <div className="w-16 h-16 rounded-xl bg-muted" />
      <div className="space-y-2 w-full">
        <div className="h-4 bg-muted rounded w-3/4 mx-auto" />
        <div className="h-3 bg-muted rounded w-1/2 mx-auto" />
      </div>
    </div>
  );

  // ─── Render ────────────────────────────────────────────────────────────────
  return (
    <div className="min-h-screen w-full bg-slate-50 dark:bg-zinc-950 bg-[radial-gradient(#e5e7eb_1px,transparent_1px)] dark:bg-[radial-gradient(#27272a_1px,transparent_1px)] [background-size:16px_16px] text-slate-800 dark:text-slate-200 flex flex-col items-center justify-center p-4 relative overflow-hidden font-sans">

      {/* Üst Bar / Çıkış Yap */}
      <div className="absolute top-6 right-6 z-50">
        <Button
          variant="ghost"
          className="gap-2 text-slate-500 hover:text-destructive hover:bg-destructive/10 transition-all duration-300 rounded-full pr-5"
          onClick={handleLogout}
        >
          <div className="w-8 h-8 rounded-full bg-slate-200 dark:bg-zinc-800 flex items-center justify-center overflow-hidden">
            <LogOut className="w-4 h-4" />
          </div>
          <span className="font-medium text-sm">Çıkış Yap</span>
        </Button>
      </div>

      {/* Premium Arkaplan Ambiyans Işıkları */}
      <div className="absolute top-1/4 left-1/4 -translate-x-1/2 -translate-y-1/2 w-[60vw] h-[60vw] bg-primary/5 rounded-full blur-[150px] pointer-events-none" />
      <div className="absolute bottom-0 right-0 w-[40vw] h-[40vw] bg-secondary/10 rounded-full blur-[100px] pointer-events-none" />

      {/* BAŞLIK */}
      <div className="mb-16 text-center animate-in fade-in slide-in-from-top-10 duration-1000 z-10 relative">
        <h1 className="text-3xl md:text-4xl font-extrabold tracking-tight mb-3 text-slate-800 dark:text-slate-200 drop-shadow-md max-w-4xl mx-auto px-4 leading-tight">
          Bir Organizasyon Seçin
        </h1>
        <p className="text-base md:text-lg text-slate-500 dark:text-slate-400 drop-shadow-sm max-w-2xl mx-auto px-4">
          Sisteme erişmek için giriş yapmak istediğiniz organizasyonu seçin veya yeni bir tane oluşturun.
        </p>

        {invitations.length > 0 && (
          <div className="mt-8 flex justify-center animate-in fade-in slide-in-from-bottom-2 duration-500">
            <Button
              variant="outline"
              size="sm"
              className="gap-2 rounded-full border-primary/20 bg-primary/5 hover:bg-primary/10 text-primary transition-all duration-300"
              onClick={() => setShowInviteModal(true)}
            >
              <Mail className="w-4 h-4" />
              <span>{invitations.length} Bekleyen Davet — Görüntüle</span>
            </Button>
          </div>
        )}
      </div>

      {/* HATA DURUMU */}
      {loadError && !isLoading && (
        <div className="z-10 mb-8 flex flex-col items-center gap-4 text-center max-w-md">
          <div className="w-16 h-16 rounded-full bg-destructive/10 flex items-center justify-center border border-destructive/20">
            <AlertTriangle className="w-8 h-8 text-destructive" />
          </div>
          <p className="text-muted-foreground">{loadError}</p>
          <Button variant="outline" onClick={fetchData}>
            Tekrar Dene
          </Button>
        </div>
      )}

      {/* LOADING STATE */}
      {isLoading && (
        <div className="flex flex-wrap justify-center items-stretch gap-6 md:gap-8 max-w-5xl z-10">
          <SkeletonCard />
          <SkeletonCard />
          <SkeletonCard />
        </div>
      )}

      {/* İÇERİK — Yükleme bitti & hata yok */}
      {!isLoading && !loadError && (
        <>
          {/* Hiç organizasyon yoksa */}
          {organizations.length === 0 ? (
            <div className="z-10 flex flex-col items-center gap-6 text-center max-w-md animate-in fade-in slide-in-from-bottom-5 duration-700">
              <div className="w-20 h-20 rounded-2xl bg-primary/10 flex items-center justify-center border border-primary/20">
                <Building2 className="w-10 h-10 text-primary" />
              </div>
              <div className="space-y-2">
                <h2 className="text-xl font-bold text-foreground">Henüz bir organizasyonunuz yok</h2>
                <p className="text-muted-foreground text-sm">
                  Sistemi kullanmaya başlamak için bir organizasyon oluşturun.
                </p>
              </div>
              <div className="flex flex-col sm:flex-row gap-3">
                <Button
                  size="lg"
                  className="gap-2"
                  onClick={() => setShowCreateDialog(true)}
                >
                  <Plus className="w-5 h-5" />
                  Organizasyon Oluştur
                </Button>

                {invitations.length > 0 && (
                  <Button
                    size="lg"
                    variant="outline"
                    className="gap-2 border-primary/20 hover:bg-primary/5"
                    onClick={() => setShowInviteModal(true)}
                  >
                    <Mail className="w-5 h-5" />
                    Davetleri Görüntüle
                  </Button>
                )}
              </div>
            </div>
          ) : (
            /* Organizasyon kartları */
            <div className="flex flex-wrap justify-center items-stretch gap-6 md:gap-8 max-w-5xl z-10">
              {organizations.map((org, index) => (
                <div
                  key={org.id}
                  onClick={() => !loadingOrgId && handleSelectOrganization(org)}
                  className="group relative p-6 rounded-2xl bg-card border border-border shadow-lg transition-all duration-300 hover:-translate-y-1 hover:shadow-xl hover:border-primary/20 flex flex-col items-center text-center space-y-4 cursor-pointer w-44 md:w-52 animate-in fade-in slide-in-from-bottom-5"
                  style={{ animationDelay: `${index * 150}ms`, animationFillMode: 'both' }}
                >
                  {loadingOrgId === org.id && (
                    <div className="absolute inset-0 flex items-center justify-center bg-background/50 backdrop-blur-sm z-20 rounded-2xl">
                      <Loader2 className="w-10 h-10 text-primary animate-spin" />
                    </div>
                  )}

                  <div className="w-16 h-16 flex items-center justify-center text-3xl font-bold text-primary transition-all duration-300 p-1.5 rounded-xl bg-primary/5 shadow-sm border border-primary/10 group-hover:bg-primary/10 group-hover:border-primary/30 group-hover:shadow-md ring-0 overflow-hidden">
                    <SecureOrgLogo
                      orgCode={org.orgCode}
                      orgName={org.name}
                      hasLogo={!!org.logoPath}
                      className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-300"
                      fallbackClassName="w-full h-full flex items-center justify-center bg-transparent group-hover:scale-110 transition-transform duration-300"
                    />
                  </div>

                  <div className={`space-y-1 ${loadingOrgId && loadingOrgId !== org.id ? 'opacity-30' : ''}`}>
                    <h3 className="font-bold text-base text-foreground">{org.name}</h3>
                    <p className="text-xs text-muted-foreground leading-tight">Giriş Yap</p>
                  </div>
                </div>
              ))}

              {/* Yeni Ekleme Kartı */}
              <div
                onClick={() => !loadingOrgId && setShowCreateDialog(true)}
                className="group relative p-6 rounded-2xl bg-transparent border-2 border-dashed border-border transition-all duration-300 hover:bg-muted/50 hover:-translate-y-1 hover:border-muted-foreground/30 flex flex-col items-center text-center space-y-4 cursor-pointer w-44 md:w-52 animate-in fade-in slide-in-from-bottom-5"
                style={{ animationDelay: `${organizations.length * 150}ms`, animationFillMode: 'both' }}
              >
                <div className="w-16 h-16 flex items-center justify-center text-primary/70 group-hover:text-primary group-hover:scale-110 transition-all duration-300 p-1.5 rounded-xl bg-transparent border border-transparent shadow-none">
                  <Plus className="w-10 h-10" />
                </div>

                <div className={`space-y-1 ${loadingOrgId ? 'opacity-30' : ''}`}>
                  <h3 className="font-bold text-base text-foreground">Yeni Organizasyon</h3>
                  <p className="text-xs text-muted-foreground leading-tight">Oluştur</p>
                </div>
              </div>
            </div>
          )}
        </>
      )}

      {/* ── Davet Modalı ──────────────────────────────────────────────────────── */}
      <Dialog open={showInviteModal} onOpenChange={setShowInviteModal}>
        <DialogContent
          className="sm:max-w-md pointer-events-auto bg-card backdrop-blur-2xl border-border shadow-2xl"
        >
          <DialogHeader>
            <DialogTitle className="flex items-center gap-3 text-2xl font-semibold tracking-tight text-foreground">
              <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center border border-primary/20">
                <Building2 className="w-5 h-5 text-primary" />
              </div>
              Onay Bekleyen Davetler
            </DialogTitle>
            <DialogDescription className="text-muted-foreground">
              Size gönderilen organizasyon davetlerini inceleyip karar verin.
            </DialogDescription>
          </DialogHeader>

          <div className="flex flex-col gap-4 py-4">
            {invitations.map(inv => {
              const isProcessing = processingInviteId === inv.id;
              return (
                <div key={inv.id} className={`p-5 border border-border rounded-xl bg-card flex flex-col gap-4 transition-all hover:bg-muted/30 ${isProcessing ? 'opacity-60 pointer-events-none' : ''}`}>
                  <div className="flex items-start justify-between">
                    <div>
                      <h4 className="font-bold text-lg text-foreground mb-1">{inv.organizationName}</h4>
                      <span className="inline-flex items-center rounded-full bg-muted px-2.5 py-0.5 text-xs font-medium text-muted-foreground border border-border">
                        Önerilen Rol: {getRoleLabel(inv.role)}
                      </span>
                    </div>
                  </div>
                  <div className="flex justify-end gap-3 mt-2">
                    <Button
                      variant="ghost"
                      className="hover:bg-destructive/10 hover:text-destructive transition-colors gap-1.5"
                      onClick={() => handleDeclineInvite(inv.id)}
                      disabled={isProcessing}
                    >
                      {isProcessing ? <Loader2 className="w-4 h-4 animate-spin" /> : <XCircle className="w-4 h-4" />}
                      Reddet
                    </Button>
                    <Button
                      className="bg-primary hover:bg-primary/90 text-primary-foreground transition-all gap-1.5"
                      onClick={() => handleAcceptInvite(inv.id)}
                      disabled={isProcessing}
                    >
                      {isProcessing ? <Loader2 className="w-4 h-4 animate-spin" /> : <CheckCircle2 className="w-4 h-4" />}
                      Katıl
                    </Button>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Davetleri geçip doğrudan org listesini görmek isterlerse */}
          <DialogFooter>
            <Button
              variant="outline"
              className="w-full"
              onClick={() => setShowInviteModal(false)}
            >
              Davetleri Şimdilik Geç
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* ── Organizasyon Oluşturma Dialogu ───────────────────────────────────── */}
      <Dialog open={showCreateDialog} onOpenChange={setShowCreateDialog}>
        <DialogContent className="sm:max-w-md bg-card border-border shadow-2xl">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-3 text-xl font-semibold tracking-tight text-foreground">
              <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center border border-primary/20">
                <Plus className="w-5 h-5 text-primary" />
              </div>
              Yeni Organizasyon Oluştur
            </DialogTitle>
            <DialogDescription className="text-muted-foreground">
              Organizasyonunuz için bir isim belirleyin. Oluşturulduktan sonra ekibinizi davet edebilirsiniz.
            </DialogDescription>
          </DialogHeader>

          <div className="py-4 space-y-4">
            <div className="space-y-2">
              <Label htmlFor="org-name">Organizasyon Adı</Label>
              <Input
                id="org-name"
                value={newOrgName}
                onChange={(e) => setNewOrgName(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' && !isCreating) {
                    e.preventDefault();
                    handleCreateOrganization();
                  }
                }}
                disabled={isCreating}
                autoFocus
              />
            </div>

            <div className="space-y-2">
              <Label>Organizasyon Logosu (Opsiyonel)</Label>
              <div className="flex items-center gap-4">
                {logoPreview ? (
                  <div className="relative w-24 h-24 rounded-xl overflow-hidden border border-border shadow-sm group/logo">
                    <img src={logoPreview} alt="Preview" className="w-full h-full object-cover" />
                    <button
                      onClick={removeLogo}
                      className="absolute inset-0 bg-black/40 flex items-center justify-center opacity-0 group-hover/logo:opacity-100 transition-opacity"
                    >
                      <X className="w-6 h-6 text-white" />
                    </button>
                  </div>
                ) : (
                  <label className="w-24 h-24 rounded-xl border-2 border-dashed border-border flex flex-col items-center justify-center gap-1 cursor-pointer hover:bg-muted/50 transition-colors text-muted-foreground hover:text-primary hover:border-primary/50">
                    <Upload className="w-6 h-6" />
                    <span className="text-[10px] font-medium">Yükle</span>
                    <input type="file" className="hidden" accept="image/*" onChange={handleLogoChange} disabled={isCreating} />
                  </label>
                )}
                <div className="flex-1 text-xs text-muted-foreground">
                  <p className="font-medium text-foreground mb-1">Logo yükleyerek özelleştirin</p>
                  <p>PNG, JPG veya WebP. Maks 2MB.</p>
                </div>
              </div>
            </div>
          </div>

          <DialogFooter className="gap-2 sm:gap-0">
            <Button
              variant="outline"
              onClick={() => {
                setShowCreateDialog(false);
                setNewOrgName('');
              }}
              disabled={isCreating}
            >
              İptal
            </Button>
            <Button
              onClick={handleCreateOrganization}
              disabled={isCreating || !newOrgName.trim()}
              className="gap-2"
            >
              {isCreating && <Loader2 className="w-4 h-4 animate-spin" />}
              Oluştur
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* ── Çıkış Yap Onay Modalı ───────────────────────────────────────────── */}
      <Dialog open={showLogoutConfirm} onOpenChange={setShowLogoutConfirm}>
        <DialogContent className="sm:max-w-md bg-card border-border shadow-2xl">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-3 text-xl font-semibold tracking-tight text-foreground">
              <div className="w-10 h-10 rounded-full bg-destructive/10 flex items-center justify-center border border-destructive/20 text-destructive">
                <LogOut className="w-5 h-5" />
              </div>
              Oturumu Kapat
            </DialogTitle>
            <DialogDescription className="text-muted-foreground pt-2 text-base">
              Oturumunuzu kapatmak istediğinize emin misiniz? Devam etmek için onaylayın.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter className="mt-6 gap-3 sm:gap-2">
            <Button
              variant="outline"
              onClick={() => setShowLogoutConfirm(false)}
              className="flex-1 sm:flex-none h-11 rounded-xl"
            >
              İptal
            </Button>
            <Button
              variant="destructive"
              onClick={confirmLogout}
              className="flex-1 sm:flex-none h-11 rounded-xl gap-2 font-semibold shadow-lg shadow-destructive/20 hover:shadow-destructive/30 transition-all duration-300"
            >
              <LogOut className="w-4 h-4" />
              Çıkış Yap
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
