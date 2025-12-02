import React, { useState } from 'react';
import { Mail, Lock, User, Phone, ArrowRight, CheckCircle, AlertCircle, Ticket, Music } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
// Imports corrigidos com .jsx e caminho relativo correto (saindo de pages/Auth)
import Input from '../../components/ui/Input.jsx';
import Button from '../../components/ui/Button.jsx';

export default function Login() {
  const navigate = useNavigate();
  const [isLogin, setIsLogin] = useState(true);
  const [isLoading, setIsLoading] = useState(false);
  const [status, setStatus] = useState({ type: '', message: '' });

  const [formData, setFormData] = useState({
    email: '',
    password: '',
    full_name: '',
    cpf: '',
    phone: ''
  });

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
    setStatus({ type: '', message: '' });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsLoading(true);
    setStatus({ type: '', message: '' });

    try {
      if (isLogin) {
        // Simulação de Login (API ainda não tem rota de auth)
        await new Promise(r => setTimeout(r, 1000));
        setStatus({ type: 'success', message: 'Login realizado! Redirecionando...' });
        
        // Redireciona para a área de eventos após "login"
        setTimeout(() => {
          navigate('/admin/events');
        }, 1000);
        
      } else {
        // Cadastro Real
        const response = await fetch('http://localhost:8000/users/', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            email: formData.email,
            password: formData.password,
            full_name: formData.full_name,
            cpf: formData.cpf.replace(/\D/g, ''),
            phone: formData.phone,
            role: "ADMIN" // Criando como admin para poder testar a criação de eventos
          }),
        });

        const data = await response.json();
        
        if (response.ok) {
          setStatus({ type: 'success', message: 'Conta criada! Faça login para continuar.' });
          setTimeout(() => {
            setIsLogin(true);
            setFormData(prev => ({ ...prev, password: '' }));
          }, 2000);
        } else {
          setStatus({ type: 'error', message: data.detail || 'Erro ao criar conta.' });
        }
      }
    } catch (error) {
      setStatus({ type: 'error', message: 'Erro de conexão com o servidor.' });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#F3F4F6] flex items-center justify-center p-4 md:p-8 font-sans">
      <div className="bg-white rounded-[40px] shadow-2xl overflow-hidden w-full max-w-[1200px] flex flex-col md:flex-row min-h-[700px]">
        
        {/* Lado Esquerdo - Visual */}
        <div className="hidden md:flex md:w-1/2 relative flex-col justify-between p-16 text-white bg-gradient-to-br from-[#5C4D7D] to-[#0091AD]">
          <div className="absolute top-0 left-0 w-full h-full opacity-20 bg-[radial-gradient(circle_at_top_right,_var(--tw-gradient-stops))] from-white/20 to-transparent"></div>
          
          <div className="relative z-10">
            <div className="w-16 h-16 bg-white/20 backdrop-blur-md rounded-2xl flex items-center justify-center mb-12 border border-white/30 shadow-xl">
              <span className="text-3xl font-black tracking-tight">TM</span>
            </div>
            <h1 className="text-6xl font-extrabold mb-6 leading-tight tracking-tight">Acesso <br/> Exclusivo</h1>
            <p className="text-lg text-blue-50/80 font-light max-w-sm leading-relaxed">Gerencie seus eventos e vendas em um só lugar.</p>
          </div>

          <div className="relative z-10 flex gap-4 items-center opacity-80">
            <div className="bg-white/10 p-3 rounded-full"><Music size={24}/></div>
            <div className="bg-white/10 p-3 rounded-full"><Ticket size={24}/></div>
          </div>
        </div>

        {/* Lado Direito - Formulário */}
        <div className="w-full md:w-1/2 p-10 md:p-20 bg-white flex flex-col justify-center relative">
          <div className="absolute top-10 right-10 flex items-center gap-3 text-sm font-medium">
            <span className="text-gray-400">{isLogin ? 'Não tem uma conta?' : 'Já tem conta?'}</span>
            <button onClick={() => { setIsLogin(!isLogin); setStatus({ type: '', message: '' }); }} className="text-[#0091AD] hover:text-[#007A93] transition-colors">
              {isLogin ? 'Criar conta' : 'Entrar'}
            </button>
          </div>

          <div className="max-w-sm w-full mx-auto">
            <div className="mb-10">
              <h2 className="text-3xl font-bold text-gray-900 mb-3">{isLogin ? 'Painel Admin' : 'Cadastro Admin'}</h2>
              <p className="text-gray-500">{isLogin ? 'Digite suas credenciais para gerenciar eventos.' : 'Crie sua conta administrativa.'}</p>
            </div>

            {status.message && (
              <div className={`mb-6 p-4 rounded-xl flex items-start gap-3 text-sm font-medium ${status.type === 'error' ? 'bg-red-50 text-[#B7094C]' : 'bg-green-50 text-green-700'}`}>
                {status.type === 'error' ? <AlertCircle size={20} /> : <CheckCircle size={20} />}
                {status.message}
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-4">
              {!isLogin && (
                <>
                  <Input type="text" name="full_name" placeholder="Nome Completo" icon={User} value={formData.full_name} onChange={handleChange} required />
                  <div className="grid grid-cols-2 gap-4">
                    <Input type="text" name="cpf" placeholder="CPF" value={formData.cpf} onChange={handleChange} required maxLength={14} />
                    <Input type="tel" name="phone" placeholder="Celular" icon={Phone} value={formData.phone} onChange={handleChange} required />
                  </div>
                </>
              )}
              <Input type="email" name="email" placeholder="Email" icon={Mail} value={formData.email} onChange={handleChange} required />
              <Input type="password" name="password" placeholder="Senha" icon={Lock} value={formData.password} onChange={handleChange} required />

              <div className="pt-4">
                <Button type="submit" isLoading={isLoading} variant={isLogin ? 'primary' : 'secondary'}>
                  {isLogin ? 'Acessar Painel' : 'Criar Conta'}
                  {!isLoading && <ArrowRight size={18} className="ml-1" />}
                </Button>
              </div>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
}