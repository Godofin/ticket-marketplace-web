import React, { useState, useEffect } from 'react';
import { Search, Calendar, MapPin, ArrowRight, Ticket, Filter } from 'lucide-react';
import Navbar from '../../components/layout/Navbar';
import Button from '../../components/ui/Button';

export default function Home() {
  const [events, setEvents] = useState([]);
  const [featuredEvent, setFeaturedEvent] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');

  useEffect(() => {
    fetchEvents();
  }, []);

  const fetchEvents = async () => {
    try {
      // Busca apenas eventos ativos
      const response = await fetch('http://localhost:8000/events/?active_only=true');
      if (response.ok) {
        const data = await response.json();
        setEvents(data);
        
        // Define o primeiro evento como destaque se houver
        if (data.length > 0) {
          setFeaturedEvent(data[0]);
        }
      }
    } catch (error) {
      console.error("Erro ao buscar eventos:", error);
    } finally {
      setIsLoading(false);
    }
  };

  // Filtra eventos da lista (excluindo o destaque para não repetir, se quiser)
  const filteredEvents = events.filter(event => 
    event.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
    event.venue.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="min-h-screen bg-[#F3F4F6] font-sans">
      <Navbar />

      {/* Hero Section (Destaque) */}
      {featuredEvent && (
        <div className="relative h-[500px] w-full overflow-hidden group">
          <div 
            className="absolute inset-0 bg-cover bg-center transition-transform duration-[10s] group-hover:scale-105"
            style={{ 
              backgroundImage: featuredEvent.image_banner_url 
                ? `url(${featuredEvent.image_banner_url})` 
                : "url('https://images.unsplash.com/photo-1459749411177-d292573631c3?q=80&w=2670&auto=format&fit=crop')"
            }}
          ></div>
          <div className="absolute inset-0 bg-gradient-to-t from-[#0e0e0e] via-[#0e0e0e]/60 to-transparent"></div>
          
          <div className="relative max-w-7xl mx-auto px-4 h-full flex items-end pb-16">
            <div className="max-w-2xl animate-in fade-in slide-in-from-bottom-10 duration-700">
              <span className="inline-block px-3 py-1 bg-[#B7094C] text-white text-xs font-bold uppercase tracking-wider rounded-full mb-4 shadow-lg shadow-[#B7094C]/40">
                Evento em Destaque
              </span>
              <h1 className="text-5xl md:text-7xl font-black text-white mb-6 leading-tight drop-shadow-lg">
                {featuredEvent.title}
              </h1>
              <div className="flex flex-wrap gap-6 text-white/90 mb-8 text-lg font-medium">
                <div className="flex items-center gap-2 bg-white/10 backdrop-blur-md px-4 py-2 rounded-lg border border-white/10">
                  <Calendar className="text-[#0091AD]" />
                  {new Date(featuredEvent.event_date).toLocaleDateString('pt-BR', { day: '2-digit', month: 'long', year: 'numeric' })}
                </div>
                <div className="flex items-center gap-2 bg-white/10 backdrop-blur-md px-4 py-2 rounded-lg border border-white/10">
                  <MapPin className="text-[#0091AD]" />
                  {featuredEvent.venue}
                </div>
              </div>
              <div className="w-48">
                <Button variant="primary">
                  Comprar Ingresso <ArrowRight size={20} />
                </Button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Conteúdo Principal */}
      <main className="max-w-7xl mx-auto px-4 py-12 -mt-8 relative z-10">
        
        {/* Barra de Busca */}
        <div className="bg-white p-4 rounded-2xl shadow-xl shadow-gray-200/50 mb-12 flex flex-col md:flex-row gap-4 items-center border border-gray-100">
          <div className="flex-1 relative w-full">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" size={20} />
            <input 
              type="text" 
              placeholder="Busque por evento, artista ou local..." 
              className="w-full pl-12 pr-4 py-3 bg-gray-50 rounded-xl border-none outline-none focus:ring-2 focus:ring-[#0091AD]/20 transition-all text-gray-700 font-medium placeholder-gray-400"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
          <div className="w-full md:w-auto flex gap-3">
            <button className="px-6 py-3 bg-gray-50 text-gray-600 font-semibold rounded-xl hover:bg-gray-100 transition-colors flex items-center gap-2 border border-transparent hover:border-gray-200">
              <Filter size={18} /> Filtros
            </button>
            <div className="w-full md:w-40">
              <Button>Buscar</Button>
            </div>
          </div>
        </div>

        {/* Título da Seção */}
        <div className="flex justify-between items-end mb-8">
          <div>
            <h2 className="text-3xl font-bold text-gray-900">Próximos Eventos</h2>
            <p className="text-gray-500 mt-1">Explore as melhores experiências perto de você.</p>
          </div>
          <a href="#" className="text-[#0091AD] font-bold hover:text-[#007A93] flex items-center gap-1 transition-colors">
            Ver todos <ArrowRight size={16} />
          </a>
        </div>

        {/* Grid de Cards */}
        {isLoading ? (
          <div className="flex justify-center py-20">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-[#0091AD]"></div>
          </div>
        ) : filteredEvents.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-8">
            {filteredEvents.map((event) => (
              <div key={event.id} className="bg-white rounded-[24px] overflow-hidden shadow-sm hover:shadow-xl hover:-translate-y-1 transition-all duration-300 border border-gray-100 group flex flex-col h-full">
                
                {/* Imagem do Card */}
                <div className="h-56 relative overflow-hidden">
                  <div className="absolute inset-0 bg-gray-200 animate-pulse"></div>
                  <img 
                    src={event.image_banner_url || "https://images.unsplash.com/photo-1501281668745-f7f57925c3b4?auto=format&fit=crop&q=80&w=1000"} 
                    alt={event.title}
                    className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110"
                    onLoad={(e) => e.target.previousSibling.style.display = 'none'}
                    onError={(e) => {
                      e.target.onerror = null; 
                      e.target.src = 'https://images.unsplash.com/photo-1501281668745-f7f57925c3b4?auto=format&fit=crop&q=80&w=1000'
                    }}
                  />
                  
                  {/* Badge de Data Flutuante */}
                  <div className="absolute top-4 left-4 bg-white/95 backdrop-blur-md px-4 py-2 rounded-xl text-center shadow-lg shadow-black/10">
                    <span className="block text-xl font-black text-gray-900 leading-none">
                      {new Date(event.event_date).getDate()}
                    </span>
                    <span className="block text-[10px] font-bold text-[#B7094C] uppercase tracking-wide">
                      {new Date(event.event_date).toLocaleString('pt-BR', { month: 'short' }).replace('.', '')}
                    </span>
                  </div>
                </div>

                {/* Conteúdo do Card */}
                <div className="p-6 flex flex-col flex-1">
                  <div className="mb-4">
                    <h3 className="text-xl font-bold text-gray-900 mb-2 line-clamp-2 leading-tight group-hover:text-[#0091AD] transition-colors">
                      {event.title}
                    </h3>
                    <div className="flex items-center gap-2 text-gray-500 text-sm">
                      <MapPin size={16} className="text-[#B7094C] shrink-0" />
                      <span className="truncate">{event.venue}</span>
                    </div>
                  </div>

                  <p className="text-gray-500 text-sm line-clamp-2 mb-6 flex-1">
                    {event.description}
                  </p>

                  <div className="pt-4 border-t border-gray-50 flex items-center justify-between mt-auto">
                    <div className="flex flex-col">
                      <span className="text-[10px] uppercase text-gray-400 font-bold tracking-wider">A partir de</span>
                      <span className="text-lg font-black text-[#0091AD]">R$ 150,00</span>
                    </div>
                    <button className="w-10 h-10 rounded-full bg-gray-50 hover:bg-[#0091AD] hover:text-white text-[#0091AD] flex items-center justify-center transition-all duration-300 shadow-sm hover:shadow-lg hover:shadow-[#0091AD]/30">
                      <ArrowRight size={20} />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="text-center py-20 bg-white rounded-3xl border border-dashed border-gray-200">
            <Ticket size={48} className="text-gray-300 mx-auto mb-4" />
            <h3 className="text-xl font-medium text-gray-900">Nenhum evento encontrado</h3>
            <p className="text-gray-500">Tente buscar por outro termo.</p>
          </div>
        )}
      </main>

      {/* Footer Simples */}
      <footer className="bg-white border-t border-gray-100 py-12 mt-12">
        <div className="max-w-7xl mx-auto px-4 text-center">
          <p className="text-gray-400 text-sm">© 2025 Ticket Marketplace. Todos os direitos reservados.</p>
        </div>
      </footer>
    </div>
  );
}