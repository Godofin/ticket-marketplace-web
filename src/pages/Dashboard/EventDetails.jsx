import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Calendar, MapPin, ArrowLeft, Ticket, CreditCard, CheckCircle, AlertCircle, User, ShieldCheck } from 'lucide-react';

// IMPORTANTE: Caminhos ajustados para sair de pages/Dashboard/ e ir para components/
import Navbar from '../../components/layout/Navbar.jsx';
import Button from '../../components/ui/Button.jsx';

export default function EventDetails() {
  const { id } = useParams();
  const navigate = useNavigate();
  
  const [event, setEvent] = useState(null);
  const [listings, setListings] = useState([]);
  const [ticketMasters, setTicketMasters] = useState({});
  const [isLoading, setIsLoading] = useState(true);
  
  // Estado do Modal de Compra
  const [selectedTicket, setSelectedTicket] = useState(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const [purchaseStatus, setPurchaseStatus] = useState(null); // 'success' | 'error'

  useEffect(() => {
    const loadData = async () => {
      try {
        // 1. Busca detalhes do evento
        const eventRes = await fetch(`http://localhost:8000/events/${id}`);
        const eventData = await eventRes.json();
        setEvent(eventData);

        // 2. Busca categorias de ingressos (para saber o nome: Pista, VIP...)
        const tmRes = await fetch(`http://localhost:8000/events/${id}/ticket-masters`);
        const tmData = await tmRes.json();
        // Cria um mapa para acesso rápido: { id: "Nome da Categoria" }
        const tmMap = {};
        tmData.forEach(tm => tmMap[tm.id] = tm.category_name);
        setTicketMasters(tmMap);

        // 3. Busca anúncios ativos para este evento
        // Nota: A API deve suportar filtro por event_id e status ACTIVE
        // Se a API não suportar filtro direto, buscar todos e filtrar no front (menos eficiente)
        const listingsRes = await fetch(`http://localhost:8000/listings/?event_id=${id}&status=ACTIVE`);
        if (listingsRes.ok) {
            const listingsData = await listingsRes.json();
            setListings(listingsData);
        } else {
            // Fallback se a rota de filtro não existir como esperado
            const allListingsRes = await fetch('http://localhost:8000/listings/');
            const allListings = await allListingsRes.json();
            // Filtra manualmente
            setListings(allListings.filter(l => l.event_ticket_master_id && tmMap[l.event_ticket_master_id] && l.status === 'ACTIVE'));
        }

      } catch (error) {
        console.error("Erro ao carregar dados:", error);
      } finally {
        setIsLoading(false);
      }
    };

    loadData();
  }, [id]);

  const handleBuy = async () => {
    if (!selectedTicket) return;
    setIsProcessing(true);

    try {
      // Simulação: Pegamos o ID do usuário "logado" (fixo para teste)
      // Em produção, isso viria do contexto de autenticação
      const buyerId = 3; 

      const response = await fetch(`http://localhost:8000/orders/?buyer_id=${buyerId}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          listing_id: selectedTicket.id,
          payment_method: "credit_card"
        })
      });

      if (response.ok) {
        const order = await response.json();
        setPurchaseStatus('success');
        // Atualiza a lista removendo o ingresso comprado
        setListings(listings.filter(l => l.id !== selectedTicket.id));
      } else {
        const error = await response.json();
        alert(`Erro na compra: ${error.detail}`);
        setPurchaseStatus('error');
      }
    } catch (error) {
      console.error(error);
      setPurchaseStatus('error');
    } finally {
      setIsProcessing(false);
    }
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-[#F3F4F6] flex justify-center items-center">
        <div className="animate-spin rounded-full h-12 w-12 border-4 border-gray-200 border-t-[#0091AD]"></div>
      </div>
    );
  }

  if (!event) return null;

  return (
    <div className="min-h-screen bg-[#F3F4F6] font-sans pb-20">
      <Navbar />

      {/* Header do Evento */}
      <div className="bg-white border-b border-gray-200">
        <div className="max-w-7xl mx-auto">
          {/* Imagem de Capa */}
          <div className="h-[300px] md:h-[400px] w-full relative overflow-hidden group">
            <div className="absolute inset-0 bg-black/40 group-hover:bg-black/30 transition-colors z-10"></div>
            <img 
              src={event.image_banner_url || "https://images.unsplash.com/photo-1470229722913-7c0e2dbbafd3?q=80&w=2670&auto=format&fit=crop"} 
              alt={event.title}
              className="w-full h-full object-cover"
              onError={(e) => { e.target.onerror = null; e.target.src = 'https://images.unsplash.com/photo-1470229722913-7c0e2dbbafd3?q=80&w=2670&auto=format&fit=crop' }}
            />
            
            <div className="absolute bottom-0 left-0 right-0 p-8 z-20 bg-gradient-to-t from-black/80 to-transparent">
              <div className="max-w-7xl mx-auto">
                <button onClick={() => navigate('/dashboard')} className="text-white/80 hover:text-white flex items-center gap-2 mb-4 text-sm font-medium transition-colors">
                  <ArrowLeft size={16} /> Voltar para eventos
                </button>
                <h1 className="text-4xl md:text-5xl font-black text-white mb-4 shadow-black drop-shadow-lg">{event.title}</h1>
                <div className="flex flex-wrap gap-6 text-white/90">
                  <div className="flex items-center gap-2">
                    <Calendar className="text-[#B7094C]" size={20} />
                    <span className="font-medium text-lg">
                      {new Date(event.event_date).toLocaleDateString('pt-BR', { weekday: 'long', day: '2-digit', month: 'long' })}
                      {' • '}
                      {new Date(event.event_date).toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })}
                    </span>
                  </div>
                  <div className="flex items-center gap-2">
                    <MapPin className="text-[#B7094C]" size={20} />
                    <span className="font-medium text-lg">{event.venue}</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <main className="max-w-7xl mx-auto px-4 py-12 flex flex-col lg:flex-row gap-12">
        
        {/* Lado Esquerdo: Detalhes */}
        <div className="lg:w-2/3">
          <div className="bg-white rounded-3xl p-8 shadow-sm border border-gray-100 mb-8">
            <h2 className="text-2xl font-bold text-gray-900 mb-4">Sobre o evento</h2>
            <p className="text-gray-600 leading-relaxed text-lg whitespace-pre-wrap">{event.description}</p>
          </div>

          <h2 className="text-2xl font-bold text-gray-900 mb-6 flex items-center gap-2">
            <Ticket className="text-[#0091AD]" /> Ingressos Disponíveis
          </h2>

          {listings.length > 0 ? (
            <div className="space-y-4">
              {listings.map((ticket) => (
                <div key={ticket.id} className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 hover:border-[#0091AD]/30 hover:shadow-md transition-all flex flex-col sm:flex-row justify-between items-center gap-6 group">
                  
                  {/* Info do Ingresso */}
                  <div className="flex-1">
                    <div className="flex items-center gap-3 mb-2">
                      <span className="px-3 py-1 bg-[#0091AD]/10 text-[#0091AD] text-xs font-bold uppercase tracking-wider rounded-full">
                        {ticketMasters[ticket.event_ticket_master_id] || "Ingresso"}
                      </span>
                      <span className="text-xs text-gray-400 flex items-center gap-1">
                        <User size={12} /> Vendedor #{ticket.seller_id}
                      </span>
                    </div>
                    <p className="text-gray-600 text-sm">{ticket.description || "Sem descrição adicional do vendedor."}</p>
                  </div>

                  {/* Preço e Botão */}
                  <div className="flex items-center gap-6 w-full sm:w-auto justify-between sm:justify-end">
                    <div className="text-right">
                      <p className="text-xs text-gray-400 uppercase font-bold">Valor</p>
                      <p className="text-2xl font-black text-gray-900">
                        {new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(ticket.price_asked)}
                      </p>
                    </div>
                    <button 
                      onClick={() => setSelectedTicket(ticket)}
                      className="bg-[#0091AD] hover:bg-[#007A93] text-white px-6 py-3 rounded-xl font-bold shadow-lg shadow-[#0091AD]/20 transform group-hover:-translate-y-1 transition-all"
                    >
                      Comprar
                    </button>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-16 bg-white rounded-3xl border-2 border-dashed border-gray-200">
              <Ticket size={48} className="text-gray-300 mx-auto mb-4" />
              <h3 className="text-lg font-medium text-gray-900">Esgotado!</h3>
              <p className="text-gray-500">Não há ingressos à venda para este evento no momento.</p>
            </div>
          )}
        </div>

        {/* Lado Direito: Garantias (Sidebar) */}
        <div className="lg:w-1/3 space-y-6">
          <div className="bg-[#5C4D7D] text-white p-8 rounded-[32px] relative overflow-hidden">
            <div className="absolute top-0 right-0 w-32 h-32 bg-white/10 rounded-full blur-3xl -mr-10 -mt-10"></div>
            <ShieldCheck size={48} className="mb-4 text-[#B7094C]" />
            <h3 className="text-xl font-bold mb-2">Compra Garantida</h3>
            <p className="text-white/80 text-sm leading-relaxed">
              Seu dinheiro fica protegido em nossa conta segura (Escrow) e só é liberado ao vendedor após você confirmar que recebeu o ingresso corretamente.
            </p>
          </div>

          <div className="bg-white p-6 rounded-3xl border border-gray-100 shadow-sm">
            <h3 className="font-bold text-gray-900 mb-4">Dicas de Segurança</h3>
            <ul className="space-y-3 text-sm text-gray-600">
              <li className="flex gap-2"><CheckCircle size={16} className="text-green-500 shrink-0" /> Nunca negocie fora da plataforma.</li>
              <li className="flex gap-2"><CheckCircle size={16} className="text-green-500 shrink-0" /> Verifique a descrição do assento.</li>
              <li className="flex gap-2"><CheckCircle size={16} className="text-green-500 shrink-0" /> Confirme o recebimento assim que usar.</li>
            </ul>
          </div>
        </div>

      </main>

      {/* MODAL DE COMPRA */}
      {selectedTicket && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4 z-50 animate-in fade-in duration-200">
          <div className="bg-white rounded-[32px] w-full max-w-md relative overflow-hidden shadow-2xl">
            
            {purchaseStatus === 'success' ? (
              <div className="p-12 text-center">
                <div className="w-20 h-20 bg-green-100 text-green-600 rounded-full flex items-center justify-center mx-auto mb-6">
                  <CheckCircle size={40} />
                </div>
                <h2 className="text-2xl font-bold text-gray-900 mb-2">Compra Realizada!</h2>
                <p className="text-gray-500 mb-8">Seu dinheiro está seguro. Aguarde o envio do ingresso pelo vendedor.</p>
                <Button onClick={() => { setSelectedTicket(null); setPurchaseStatus(null); }}>
                  Fechar e ver meus pedidos
                </Button>
              </div>
            ) : (
              <>
                <div className="p-8 border-b border-gray-100">
                  <h3 className="text-xl font-bold text-gray-900 mb-1">Confirmar Compra</h3>
                  <p className="text-sm text-gray-500">Você está adquirindo um ingresso seguro.</p>
                </div>
                
                <div className="p-8 space-y-6">
                  <div className="bg-gray-50 p-4 rounded-2xl flex items-start gap-4">
                    <div className="bg-white p-3 rounded-xl shadow-sm">
                      <Ticket size={24} className="text-[#0091AD]" />
                    </div>
                    <div>
                      <p className="font-bold text-gray-900">{event.title}</p>
                      <p className="text-sm text-gray-500">{ticketMasters[selectedTicket.event_ticket_master_id]}</p>
                    </div>
                  </div>

                  <div className="space-y-3">
                    <div className="flex justify-between text-sm text-gray-600">
                      <span>Valor do Ingresso</span>
                      <span>{new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(selectedTicket.price_asked)}</span>
                    </div>
                    <div className="flex justify-between text-sm text-gray-600">
                      <span>Taxa de Serviço (5%)</span>
                      <span>{new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(selectedTicket.price_asked * 0.05)}</span>
                    </div>
                    <div className="flex justify-between text-lg font-black text-gray-900 pt-3 border-t border-gray-100">
                      <span>Total</span>
                      <span>{new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(selectedTicket.price_asked * 1.05)}</span>
                    </div>
                  </div>

                  <div className="bg-yellow-50 text-yellow-800 text-xs p-3 rounded-xl flex gap-2">
                    <AlertCircle size={16} className="shrink-0" />
                    <p>Ao confirmar, o valor será reservado no seu cartão e só será liberado ao vendedor após sua confirmação.</p>
                  </div>

                  <div className="flex gap-3 pt-2">
                    <button 
                      onClick={() => setSelectedTicket(null)} 
                      className="flex-1 py-3 font-bold text-gray-500 hover:bg-gray-100 rounded-xl transition-colors"
                    >
                      Cancelar
                    </button>
                    <div className="flex-1">
                      <Button onClick={handleBuy} isLoading={isProcessing}>
                        Pagar Agora
                      </Button>
                    </div>
                  </div>
                </div>
              </>
            )}
          </div>
        </div>
      )}

    </div>
  );
}