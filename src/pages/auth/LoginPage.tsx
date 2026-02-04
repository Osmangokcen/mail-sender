import { useNavigate } from 'react-router-dom';

export default function LoginPage() {
  const navigate = useNavigate();

  const handleLogin = () => {
    // 1. Sahte token'ı cebe (localStorage) koy
    localStorage.setItem('token', 'demo-token-123');
    
    // 2. Dashboard'a yönlendir
    navigate('/dashboard');
  };

  return (
    <div className="flex flex-col items-center justify-center h-screen bg-gray-100">
      <h1 className="text-2xl font-bold mb-4">Login Sayfası</h1>
      
      
      <button 
        onClick={handleLogin}
        className="bg-blue-600 text-white px-6 py-2 rounded hover:bg-blue-700 transition"
      >
        Giriş Yap (Demo)
      </button>
    </div>
  );
}