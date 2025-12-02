import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Ticket, LogOut, User, Menu } from 'lucide-react';

export default function Navbar() {
  const navigate = useNavigate();
  const user = { name: "Visitante" }; // Simulação

  const handleLogout = () => {
    navigate('/login');
  };

  return (
    <nav className="bg-white/80 backdrop-blur-md border-b border-gray-100 sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between h-20 items-center">
          
          <Link to="/dashboard" className="flex items-center gap-2 group">
            <div className="bg-[#0091AD] p-2 rounded-xl text-white shadow-lg shadow-[#0091AD]/20 group-hover:scale-110 transition-transform duration-300">
              <Ticket size={24} />
            </div>
            <span className="text-2xl font-black text-gray-900 tracking-tight">TicketMarket</span>
          </Link>

          <div className="hidden md:flex items-center gap-8">
            <Link to="/dashboard" className="text-sm font-bold text-gray-900 hover:text-[#0091AD] transition-colors">Eventos</Link>
            <Link to="/admin/events" className="text-sm font-medium text-gray-500 hover:text-[#0091AD] transition-colors">Área Admin</Link>
          </div>

          <div className="hidden md:flex items-center gap-4">
            <div className="flex items-center gap-3 pl-6 border-l border-gray-200">
              <div className="w-10 h-10 bg-gradient-to-br from-[#0091AD] to-[#5C4D7D] rounded-full flex items-center justify-center text-white shadow-md">
                <User size={20} />
              </div>
              <div className="text-sm">
                <p className="text-gray-400 text-xs font-medium">Bem-vindo,</p>
                <p className="font-bold text-gray-900 leading-none">{user.name}</p>
              </div>
            </div>
            <button onClick={handleLogout} className="p-2 text-gray-400 hover:text-[#B7094C] hover:bg-red-50 rounded-xl transition-all" title="Sair">
              <LogOut size={20} />
            </button>
          </div>

          <div className="md:hidden">
            <button className="p-2 text-gray-600 hover:bg-gray-100 rounded-lg">
              <Menu size={24} />
            </button>
          </div>

        </div>
      </div>
    </nav>
  );
}