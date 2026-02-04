import { useNavigate } from 'react-router-dom';

export default function DashboardPage() {
  const navigate = useNavigate();

  const handleLogout = () => {
    // 1. Token'ı sil (Cüzdanı boşalt)
    localStorage.removeItem('token');

    // 2. Login sayfasına geri postala
    navigate('/login');
  };

  return (
    <div className="flex flex-col items-center justify-center h-screen bg-white-10">
      <h1 className="text-3xl font-bold text-green-700 mb-4"> Hoşgeldin</h1>
      <p className="text-gray-600 mb-6">Token olmadan burası açılmaz.</p>
      
      <button 
        onClick={handleLogout}
        className="bg-red-500 text-white px-6 py-2 rounded hover:bg-red-600 transition"
      >
        Çıkış Yap
      </button>
    </div>
  );
}