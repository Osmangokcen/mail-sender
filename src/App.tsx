import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import './index.css' // Tailwind stilleri buradan yükleniyor

// 1. TanStack Query İstemcisi
const queryClient = new QueryClient()

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      {/* 2. Tailwind Test Alanı */}
      <div className="flex min-h-screen items-center justify-center bg-slate-100">
        <div className="p-10 bg-white rounded-xl shadow-2xl text-center border border-slate-200">
          
          <h1 className="text-4xl font-extrabold text-blue-600 mb-4">
            🚀 Kurulum Başarılı!
          </h1>
          
          <p className="text-slate-600 text-lg mb-6">
            Tailwind CSS v4, TanStack Query ve yapılandırman sorunsuz çalışıyor.
          </p>

          <div className="inline-block bg-green-100 text-green-700 px-4 py-2 rounded-full font-medium text-sm">
            Kodlamaya başlamaya hazırsın
          </div>

        </div>
      </div>
    </QueryClientProvider>
  )
}

export default App