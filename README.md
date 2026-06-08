# Aselsis MailSender — Frontend

A full-featured email management platform built with React, TypeScript and TanStack Router. Designed to let teams send transactional emails, manage contacts, build templates and track delivery statistics — all from a single dashboard.

## ✨ Features

| Area | Capabilities |
|---|---|
| **Email Sending** | Compose & send mails with custom HTML templates |
| **Templates** | Create, edit, preview and test reusable email templates |
| **Contacts** | Directory management with import/export support |
| **Email History** | Full send history with resend & edit workflow |
| **Statistics** | Open rates, click rates and delivery charts |
| **Suppressions** | Manage unsubscribed / bounced address lists |
| **Mail Configs** | Configure multiple SMTP / sending domains per org |
| **Organizations** | Multi-tenant: each user belongs to one or more orgs |
| **Admin Panel** | Superadmin dashboard for platform-wide management |

## 🛠 Tech Stack

- **React 19** + **TypeScript**
- **TanStack Router** (file-based routing with type safety)
- **TanStack Query** (server state & caching)
- **TanStack Table** (headless data tables)
- **Axios** (HTTP client with interceptors)
- **Tailwind CSS v4** + **shadcn/ui** components
- **Recharts** (statistics charts)
- **React Hook Form** + **Zod** (form validation)
- **Sonner** (toast notifications)
- **Vite** (build tool)

## 🚀 Getting Started

### Prerequisites

- Node.js ≥ 18
- npm ≥ 9
- A running instance of the [Aselsis MailSender backend](https://github.com/your-org/proj-mailsender-backend)

### Installation

```bash
# 1. Clone the repository
git clone https://github.com/your-username/proj-mailsender-frontend.git
cd proj-mailsender-frontend

# 2. Install dependencies
npm install

# 3. Configure environment variables
cp .env.example .env.local
# Edit .env.local and fill in your values (see below)

# 4. Start the development server
npm run dev
```

### Environment Variables

Copy `.env.example` to `.env.local` and set the following:

| Variable | Description |
|---|---|
| `VITE_API_BASE_URL` | Base URL of the backend REST API (e.g. `https://api.yourdomain.com/api/v1`) |
| `VITE_API_KEY` | Public API key used for the external contact form widget |
| `VITE_DEMO_TEMPLATE_ID` | (Optional) Template ID shown on the public-facing contact form |

> ⚠️ **Never commit `.env.local`** — it is already listed in `.gitignore`.

### Available Scripts

```bash
npm run dev       # Start dev server with hot module replacement
npm run build     # Type-check and build for production
npm run preview   # Locally preview the production build
npm run lint      # Run ESLint
```

## 📁 Project Structure

```
src/
├── components/
│   ├── common/          # Auth & Role context providers, shared utilities
│   ├── layout/          # Dashboard layout, Admin layout, Sidebar
│   └── ui/              # shadcn/ui base components
├── pages/               # Page-level components (one per feature area)
├── routes/              # TanStack Router file-based route definitions
│   ├── __root.tsx       # Root route (global providers & toaster)
│   ├── _auth/           # Public auth pages (login, register, reset…)
│   ├── _app/            # Protected app pages (dashboard, mail, contacts…)
│   └── admin/           # Superadmin panel routes
├── services/            # Axios API service layer (one file per domain)
├── utils/               # Shared utility functions
└── index.css            # Global styles & Tailwind theme tokens
```

## 🔐 Authentication

The app uses **JWT Bearer tokens** stored in cookies (`token` for users, `admin_token` for admins). The Axios client automatically injects the correct token into every request and redirects to the login page on `401/403` responses.

## 🏢 Multi-Tenancy

Users can belong to multiple organizations. The active organization is stored in a `selectedOrgCode` cookie and sent as an `X-Org-Code` header with every API request.

## 📄 License

MIT
