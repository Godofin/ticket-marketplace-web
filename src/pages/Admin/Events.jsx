import React, { useState, useEffect } from 'react';
import { Plus, MapPin, Ticket, X, Calendar, Image as ImageIcon, FileText, CheckCircle, AlertCircle, Power, Pencil } from 'lucide-react';
import Button from '../../components/ui/Button.jsx';
import Input from '../../components/ui/Input.jsx';

export default function EventsPage() {
  const [events, setEvents] = useState([]);
  const [showModal, setShowModal] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  // Estados para controle de Edição
  const [isEditing, setIsEditing] = useState(false);
  const [editingId, setEditingId] = useState(null);

  // Estado do formulário
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    event_date: '',
    venue: '',
    image_banner_url: '',
    is_active: true
  });

  useEffect(() => {
    fetchEvents();
  }, []);

  const fetchEvents = async () => {
    try {
      const response = await fetch('http://localhost:8000/events/');
      if (response.ok) {
        const data = await response.json();
        setEvents(data);
      }
    } catch (error) {
      console.error("Erro ao buscar eventos:", error);
    }
  };

  // Prepara o modal para criar um novo evento
  const openCreateModal = () => {
    setIsEditing(false);
    setEditingId(null);
    setFormData({
      title: '',
      description: '',
      event_date: '',
      venue: '',
      image_banner_url: '',
      is_active: true
    });
    setErrorMsg('');
    setShowModal(true);
  };

  // Prepara o modal para editar um evento existente
  const openEditModal = (event) => {
    setIsEditing(true);
    setEditingId(event.id);
    
    // Formata a data para o input datetime-local (YYYY-MM-DDThh:mm)
    // A API devolve ISO com Z ou timezone, precisamos cortar para o input aceitar
    let formattedDate = '';
    if (event.event_date) {
      const dateObj = new Date(event.event_date);
      // Ajuste simples para fuso horário local no input
      dateObj.setMinutes(dateObj.getMinutes() - dateObj.getTimezoneOffset());
      formattedDate = dateObj.toISOString().slice(0, 16);
    }

    setFormData({
      title: event.title,
      description: event.description || '',
      event_date: formattedDate,
      venue: event.venue,
      image_banner_url: event.image_banner_url || '',
      is_active: event.is_active
    });
    setErrorMsg('');
    setShowModal(true);
  };

  // Função única para Salvar (Criar ou Editar)
  const handleSaveEvent = async (e) => {
    e.preventDefault();
    setIsLoading(true);
    setErrorMsg('');

    try {
      // Converte data para ISO 8601 UTC para enviar à API
      const isoDate = new Date(formData.event_date).toISOString();
      const payload = { ...formData, event_date: isoDate };

      let url = 'http://localhost:8000/events/';
      let method = 'POST';

      if (isEditing) {
        url = `http://localhost:8000/events/${editingId}`;
        method = 'PUT';
      }

      const response = await fetch(url, {
        method: method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });
      
      if (response.ok) {
        setShowModal(false);
        fetchEvents(); // Atualiza a lista
      } else {
        const errorData = await response.json();
        setErrorMsg(errorData.detail || 'Erro ao salvar evento.');
      }
    } catch (error) {
      console.error(error);
      setErrorMsg("Erro de conexão com a API.");
    } finally {
      setIsLoading(false);
    }
  };

  const handleToggleStatus = async (event) => {
    // Optimistic UI update
    const originalEvents = [...events];
    const updatedEvents = events.map(e => 
      e.id === event.id ? { ...e, is_active: !e.is_active } : e
    );
    setEvents(updatedEvents);

    try {
      const response = await fetch(`http://localhost:8000/events/${event.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ is_active: !event.is_active })
      });

      if (!response.ok) {
        setEvents(originalEvents); // Reverte se der erro
        alert("Não foi possível atualizar o status.");
      }
    } catch (error) {
      setEvents(originalEvents);
      console.error(error);
    }
  };

  return (
    <div className="min-h-screen bg-[#F3F4F6] p-8 font-sans">
      
      <div className="max-w-6xl mx-auto mb-8 flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Gestão de Eventos</h1>
          <p className="text-gray-500">Crie, edite e gerencie os eventos da plataforma.</p>
        </div>
        <div className="w-48">
          <Button onClick={openCreateModal}>
            <Plus size={20} /> Novo Evento
          </Button>
        </div>
      </div>

      {events.length === 0 && !isLoading && (
        <div className="text-center py-20 bg-white rounded-3xl border border-dashed border-gray-300 max-w-6xl mx-auto">
          <Calendar size={48} className="text-gray-300 mx-auto mb-4" />
          <h3 className="text-lg font-medium text-gray-900">Nenhum evento encontrado</h3>
          <div className="w-40 mx-auto mt-4">
            <Button onClick={openCreateModal} variant="outline">Criar Agora</Button>
          </div>
        </div>
      )}

      <div className="max-w-6xl mx-auto grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {events.map((event) => (
          <div key={event.id} className={`bg-white rounded-2xl shadow-sm hover:shadow-md transition-all overflow-hidden border flex flex-col group ${!event.is_active ? 'border-gray-200 opacity-80 grayscale-[0.5]' : 'border-gray-100'}`}>
            
            {/* Banner do Evento */}
            <div className="h-48 bg-gray-100 relative overflow-hidden group-card">
              {event.image_banner_url ? (
                <img 
                  src={event.image_banner_url} 
                  alt={event.title} 
                  className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                  onError={(e) => { e.target.onerror = null; e.target.src = 'https://images.unsplash.com/photo-1492684223066-81342ee5ff30?q=80&w=2070&auto=format&fit=crop' }} 
                />
              ) : (
                <div className="w-full h-full flex items-center justify-center text-gray-400 bg-gray-50">
                  <Ticket size={48} opacity={0.2} />
                </div>
              )}
              
              <div className={`absolute top-4 right-4 backdrop-blur px-3 py-1.5 rounded-lg text-xs font-bold shadow-sm flex flex-col items-center leading-tight ${!event.is_active ? 'bg-gray-200 text-gray-500' : 'bg-white/90 text-[#0091AD]'}`}>
                <span className="text-lg">{new Date(event.event_date).getDate()}</span>
                <span className="uppercase text-[10px]">{new Date(event.event_date).toLocaleString('default', { month: 'short' })}</span>
              </div>
            </div>
            
            <div className="p-5 flex-1 flex flex-col">
              <h3 className="text-xl font-bold text-gray-900 mb-2 line-clamp-1" title={event.title}>{event.title}</h3>
              
              <div className="flex items-center gap-2 text-gray-500 text-sm mb-3">
                <MapPin size={16} className={event.is_active ? "text-[#B7094C]" : "text-gray-400"} />
                <span className="truncate">{event.venue}</span>
              </div>

              <p className="text-gray-500 text-sm mb-6 flex-1 line-clamp-2 leading-relaxed h-10">
                {event.description}
              </p>
              
              <div className="pt-4 border-t border-gray-50 mt-auto grid grid-cols-2 gap-3">
                {/* Botão Editar */}
                <button 
                  onClick={() => openEditModal(event)}
                  className="flex items-center justify-center gap-2 py-2 px-3 rounded-lg text-xs font-bold uppercase tracking-wider border border-gray-200 text-gray-600 hover:bg-gray-50 hover:text-[#0091AD] hover:border-[#0091AD]/30 transition-all"
                >
                  <Pencil size={14} /> Editar
                </button>

                {/* Botão Ativar/Desativar */}
                <button 
                  onClick={() => handleToggleStatus(event)}
                  className={`flex items-center justify-center gap-2 py-2 px-3 rounded-lg text-xs font-bold uppercase tracking-wider border transition-colors
                    ${event.is_active 
                      ? 'border-red-100 text-red-600 hover:bg-red-50' 
                      : 'border-green-100 text-green-600 hover:bg-green-50'
                    }`}
                >
                  <Power size={14} />
                  {event.is_active ? 'Desativar' : 'Ativar'}
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Modal de Criação / Edição */}
      {showModal && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4 z-50 animate-in fade-in duration-200">
          <div className="bg-white rounded-3xl p-8 w-full max-w-lg relative shadow-2xl max-h-[90vh] overflow-y-auto">
            <button 
              onClick={() => setShowModal(false)}
              className="absolute top-6 right-6 p-2 rounded-full hover:bg-gray-100 text-gray-400 hover:text-gray-600 transition-colors"
            >
              <X size={20} />
            </button>
            
            <div className="mb-6">
              <h2 className="text-2xl font-bold text-gray-900">
                {isEditing ? 'Editar Evento' : 'Novo Evento'}
              </h2>
              <p className="text-sm text-gray-500">
                {isEditing ? 'Altere as informações do evento abaixo.' : 'Preencha os detalhes para cadastrar.'}
              </p>
            </div>

            {errorMsg && (
              <div className="mb-6 p-4 rounded-xl flex items-start gap-3 bg-red-50 text-red-600 text-sm font-medium border border-red-100">
                <AlertCircle size={20} className="shrink-0" />
                {errorMsg}
              </div>
            )}
            
            <form onSubmit={handleSaveEvent} className="space-y-5">
              
              <Input 
                label="Título do Evento"
                placeholder="Ex: Lollapalooza 2025"
                value={formData.title}
                onChange={e => setFormData({...formData, title: e.target.value})}
                required
                icon={Ticket}
              />
              
              <div className="grid grid-cols-2 gap-4">
                <Input 
                  label="Data e Hora"
                  type="datetime-local"
                  value={formData.event_date}
                  onChange={e => setFormData({...formData, event_date: e.target.value})}
                  required
                />
                <Input 
                  label="Local (Venue)"
                  placeholder="Ex: Autódromo"
                  value={formData.venue}
                  onChange={e => setFormData({...formData, venue: e.target.value})}
                  required
                  icon={MapPin}
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2 ml-1 flex items-center gap-2">
                  <FileText size={16} /> Descrição
                </label>
                <textarea 
                  className="w-full px-4 py-3 bg-gray-50 border-2 border-transparent rounded-xl focus:bg-white focus:border-[#0091AD] focus:ring-0 outline-none transition-all text-gray-900 placeholder-gray-400 font-medium h-28 resize-none text-sm"
                  placeholder="Descreva as atrações e detalhes..."
                  value={formData.description}
                  onChange={e => setFormData({...formData, description: e.target.value})}
                  required
                ></textarea>
              </div>

              <Input 
                label="URL do Banner"
                placeholder="https://..."
                value={formData.image_banner_url}
                onChange={e => setFormData({...formData, image_banner_url: e.target.value})}
                icon={ImageIcon}
              />

              {/* Toggle Ativo (Só exibe se for novo ou para controle explícito) */}
              <div 
                className={`flex items-center gap-3 p-4 rounded-xl border transition-all cursor-pointer ${formData.is_active ? 'bg-[#0091AD]/5 border-[#0091AD]/30' : 'bg-gray-50 border-transparent hover:border-gray-200'}`}
                onClick={() => setFormData({...formData, is_active: !formData.is_active})}
              >
                <div className={`w-6 h-6 rounded-full border-2 flex items-center justify-center transition-colors shrink-0 ${formData.is_active ? 'bg-[#0091AD] border-[#0091AD]' : 'border-gray-300 bg-white'}`}>
                  {formData.is_active && <CheckCircle size={14} className="text-white" />}
                </div>
                <div>
                  <span className={`text-sm font-bold block ${formData.is_active ? 'text-[#0091AD]' : 'text-gray-700'}`}>
                    Evento Ativo
                  </span>
                  <span className="text-xs text-gray-500">
                    {formData.is_active ? "Visível para o público." : "Oculto (rascunho)."}
                  </span>
                </div>
              </div>

              <div className="pt-2">
                <Button type="submit" isLoading={isLoading}>
                  {isEditing ? 'Salvar Alterações' : 'Criar Evento'}
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}