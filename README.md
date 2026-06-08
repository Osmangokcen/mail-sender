# Aselsis MailSender — Frontend

**Aselsis MailSender**, geliştiricilerin ve şirketlerin kendi altyapılarını kurmadan e-posta gönderebilmesini sağlayan, **çok kiracılı (multi-tenant)** bir e-posta yönetim platformudur.

Kullanıcılar sisteme kaydolup bir organizasyon oluşturarak kendi SMTP servislerini tanımlayabilir, HTML şablonlar hazırlayabilir ve bu şablonları hem panel üzerinden hem de REST API aracılığıyla tetikleyebilir. Platform; gönderim geçmişini, teslimat istatistiklerini ve organizasyon üyelerini tek bir arayüzden yönetme imkânı sunar.

---

## 🖼️ Ekran Görüntüleri

| | |
|---|---|
| ![Ana Sayfa](public/repo_ssleri/landing.png) | ![Giriş](public/repo_ssleri/login.png) |
| **Ana Sayfa** | **Giriş Ekranı** |

| | |
|---|---|
| ![Email Servisleri](public/repo_ssleri/services.png) | ![Email Geçmişi](public/repo_ssleri/history.png) |
| **Email Servisleri** | **Gönderim Geçmişi** |

| | |
|---|---|
| ![Şablonlar](public/repo_ssleri/templates.png) | ![Şablon Önizleme](public/repo_ssleri/templates2.png) |
| **Email Şablonları** | **HTML Şablon Önizleme** |

| | |
|---|---|
| ![İstatistikler](public/repo_ssleri/statistics.png) | ![Organizasyon Üyeleri](public/repo_ssleri/organization.png) |
| **İstatistikler** | **Organizasyon Üyeleri** |

| |
|---|
| ![Admin Organizasyon Yönetimi](public/repo_ssleri/admin_organization.png) |
| **Yönetici Paneli — Organizasyon Yönetimi** |

---

## ✨ Özellikler

- 🔐 **JWT tabanlı kimlik doğrulama** — Kullanıcı ve ayrı admin oturumu
- 🏢 **Çok kiracılı yapı** — Her organizasyon kendi servisleri, şablonları ve üyeleriyle izole çalışır
- 📧 **SMTP servis yönetimi** — Birden fazla SMTP sağlayıcı tanımlanabilir, bağlantı test edilebilir
- 🎨 **HTML e-posta şablonları** — Dinamik değişken desteği, canlı HTML önizleme
- 📋 **Gönderim geçmişi** — Servis ve şablona göre filtreleme, başarısız gönderileri tekrar gönder
- 📊 **İstatistikler** — Şablon ve servis bazlı gönderim dağılımı grafikleri
- 🚫 **Suppression listesi** — Abonelikten çıkmış ve hata veren adresleri otomatik engelleme
- 👥 **Organizasyon üye yönetimi** — Davet, rol atama (Admin / Manager / Member), üye çıkarma
- 🛡️ **Admin paneli** — Platform genelinde tüm organizasyonları ve istatistikleri yönetme

---

## 🛠️ Kullanılan Teknolojiler

| Kategori | Teknoloji |
|---|---|
| UI Framework | React 19 + TypeScript |
| Routing | TanStack Router (dosya tabanlı, tip güvenli) |
| Sunucu State | TanStack Query |
| Tablolar | TanStack Table |
| HTTP İstemcisi | Axios (interceptor ile JWT yönetimi) |
| Stil | Tailwind CSS v4 + shadcn/ui |
| Grafikler | Recharts |
| Form | React Hook Form + Zod |
| Bildirimler | Sonner |
| Build Aracı | Vite (rolldown-vite) |

---

## 🚀 Kurulum

### Gereksinimler

- Node.js ≥ 18
- npm ≥ 9
- Çalışan bir [backend](https://github.com/Osmangokce/mail-sender) servisi

### Adımlar

```bash
# 1. Repoyu klonla
git clone https://github.com/Osmangokce/mail-sender-frontend.git
cd mail-sender-frontend

# 2. Bağımlılıkları yükle
npm install

# 3. Ortam değişkenlerini yapılandır
cp .env.example .env.local
# .env.local dosyasını düzenleyip değerleri gir

# 4. Geliştirme sunucusunu başlat
npm run dev
```

### Ortam Değişkenleri

`.env.example` dosyasını kopyalayıp `.env.local` olarak kaydet:

| Değişken | Açıklama |
|---|---|
| `VITE_API_BASE_URL` | Backend API adresi (örn. `https://api.example.com/api/v1`) |
| `VITE_API_KEY` | Dış entegrasyon (contact form) için genel API anahtarı |
| `VITE_DEMO_TEMPLATE_ID` | (İsteğe bağlı) Halka açık contact form'da kullanılan şablon ID'si |

> ⚠️ `.env.local` dosyasını **asla commit etme** — `.gitignore` tarafından zaten dışlanmıştır.

---

## 📁 Proje Yapısı

```
src/
├── components/
│   ├── common/       # Auth & Role context, SecureOrgLogo
│   ├── layout/       # Dashboard layout, Admin layout, Sidebar
│   └── ui/           # shadcn/ui temel bileşenleri
├── pages/            # Özellik bazlı sayfa bileşenleri
├── routes/           # TanStack Router dosya tabanlı rotalar
│   ├── __root.tsx    # Kök rota (global provider'lar)
│   ├── _auth/        # Genel erişim: login, register, şifre sıfırlama
│   ├── _app/         # Korumalı uygulama sayfaları
│   └── admin/        # Superadmin panel rotaları
├── services/         # Axios API servis katmanı (alan bazlı)
├── utils/            # Yardımcı fonksiyonlar
└── index.css         # Global stiller ve Tailwind tema token'ları
```

---

## 🔐 Kimlik Doğrulama

JWT token'ları cookie'de saklanır (`token` kullanıcılar, `admin_token` adminler için). Axios interceptor her isteğe doğru token'ı otomatik ekler; `401/403` yanıtında ilgili giriş sayfasına yönlendirir.

## 🏢 Çok Kiracılı Yapı

Kullanıcılar birden fazla organizasyona üye olabilir. Aktif organizasyon `selectedOrgCode` cookie'sinde tutulur ve her API isteğine `X-Org-Code` header'ı olarak eklenir.

---

## 📄 Lisans

MIT
