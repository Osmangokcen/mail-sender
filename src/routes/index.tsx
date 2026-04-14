import { createFileRoute, Link } from "@tanstack/react-router"
import { Button } from "@/components/ui/button"
import { Zap, LayoutDashboard, Mail, BarChart } from 'lucide-react'

export const Route = createFileRoute('/')({
  component: LandingPage,
})

function LandingPage() {
  return (
    <div className="h-screen bg-white font-sans text-slate-900 overflow-hidden flex flex-col">
      {/* Navigation */}
      <nav className="flex items-center justify-between px-2 py-3 md:px-4 lg:px-8 border-b border-slate-50">
        <div
          className="flex items-center gap-2 cursor-pointer transition-opacity hover:opacity-80"
          onClick={() => window.location.href = '/'}
        >
          <img src="/logo.png" alt="Aselsis Logo" className="h-12 w-12 object-contain" />
          <span className="text-xl font-bold tracking-tight text-primary">Aselsis MailSender</span>
        </div>
        <div className="flex items-center gap-6">
          <Link
            to="/admin"
            className="text-sm font-semibold text-slate-500 hover:text-primary transition-colors"
          >
            Admin Paneli
          </Link>
          <Link
            to="/login"
            className="text-sm font-semibold text-slate-600 hover:text-primary transition-colors"
          >
            Giriş Yap
          </Link>
          <Button asChild className="bg-primary hover:bg-primary/90 text-white font-bold px-6 py-2 rounded-md shadow-md transition-all active:scale-95">
            <Link to="/register">Kayıt Ol</Link>
          </Button>
        </div>
      </nav>

      {/* Hero Section */}
      <main className="flex-1 flex flex-col-reverse lg:flex-row items-center justify-between px-2 py-4 md:px-4 lg:px-8 gap-8">
        {/* Left Content */}
        <div className="flex-1 space-y-6 text-center lg:text-left lg:pl-24">
          <div className="space-y-3">
            <h1 className="text-3xl md:text-5xl lg:text-6xl font-extrabold tracking-tight text-slate-900 leading-tight">
              Kodunuzdan Doğrudan <br />
              <span className="text-primary italic">E-posta Gönderin</span>
            </h1>
            <p className="text-base md:text-lg text-slate-600 max-w-xl mx-auto lg:mx-0">
              Sunucu tarafına gerek yok. Entegrasyon karmaşıklığını bize bırakın, siz sadece önemli olan şeylere odaklanın!
            </p>
          </div>

          <div className="flex flex-col sm:flex-row items-center justify-center lg:justify-start gap-4 pt-2">
            <Button asChild size="lg" className="bg-primary hover:bg-primary/90 text-white font-bold px-8 py-5 text-lg rounded-md shadow-lg transition-all active:scale-95">
              <Link to="/register">ÜCRETSİZ HESAP OLUŞTUR</Link>
            </Button>
          </div>
        </div>

        <img
          src="/landing-illustration.png"
          alt="Mail Server Illustration"
          className="flex-1 w-full max-w-xl max-h-[55vh] object-contain drop-shadow-xl animate-in fade-in zoom-in duration-700"
        />
      </main>

      {/* Features Section - Glassmorphism */}
      <section className="relative px-6 py-4 md:px-12 lg:px-24 overflow-hidden border-t border-slate-100 bg-white">
        {/* Subtle Background Glows for Glass Effect */}
        <div className="absolute top-1/2 left-1/4 -translate-y-1/2 w-64 h-64 bg-primary/5 rounded-full blur-3xl opacity-50 pointer-events-none" />
        <div className="absolute top-1/2 right-1/4 -translate-y-1/2 w-64 h-64 bg-orange-500/5 rounded-full blur-3xl opacity-50 pointer-events-none" />

        <div className="relative grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 max-w-7xl mx-auto">
          {[
            { icon: Zap, title: "Hızlı Entegrasyon", desc: "Kodunuzdan doğrudan e-posta gönderin." },
            { icon: LayoutDashboard, title: "Gelişmiş Dashboard", desc: "Tüm geçmişi tek panelden yönetin." },
            { icon: Mail, title: "Özel Şablonlar", desc: "Markanıza uygun tasarımlar oluşturun." },
            { icon: BarChart, title: "Anlık İstatistikler", desc: "Etkileşim oranlarını takip edin." }
          ].map((feature, i) => (
            <div
              key={i}
              className="group relative p-4 rounded-2xl bg-white/40 backdrop-blur-md border border-white/60 shadow-lg transition-all duration-300 hover:bg-white/70 hover:-translate-y-1 hover:shadow-xl hover:border-primary/20 flex flex-col items-center lg:items-start text-center lg:text-left space-y-2"
            >
              <feature.icon size={28} className="text-primary group-hover:text-white group-hover:scale-110 transition-all duration-300 p-1.5 rounded-lg bg-white shadow-sm border border-slate-100 group-hover:bg-primary" />
              <div className="space-y-1">
                <h3 className="font-bold text-sm text-slate-800">{feature.title}</h3>
                <p className="text-[11px] text-slate-500 leading-tight">{feature.desc}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Simple Footer/Trust Bar */}
      <footer className="py-2 border-t border-slate-100 bg-slate-50/30">
        <div className="max-w-7xl mx-auto px-6 text-center">
          <p className="text-slate-400 text-[10px] font-medium italic">Aselsis MailSender tarafından desteklenmektedir.</p>
        </div>
      </footer>
    </div>
  )
}