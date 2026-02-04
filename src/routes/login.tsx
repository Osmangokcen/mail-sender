import { createFileRoute, useNavigate } from '@tanstack/react-router'

export const Route = createFileRoute('/login')({
  component: Login,
})

function Login() {
  const navigate = useNavigate()

  const handleLogin = () => {
    localStorage.setItem('token', 'demo-token-123')
    
    navigate({ to: '/dashboard' })
  }

  return (
    <div className="flex flex-col items-center justify-center h-screen bg-gray-100">
      <h1 className="text-2xl font-bold mb-4">Login Sayfası</h1>
      <button 
        onClick={handleLogin}
        className="bg-blue-600 text-white px-6 py-2 rounded"
      >
        Giriş Yap (TanStack)
      </button>
    </div>
  )
}