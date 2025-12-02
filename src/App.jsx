import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';

import Login from './pages/Auth/Login.jsx';
import EventsPage from './pages/Admin/Events.jsx';
import Home from './pages/Dashboard/Home.jsx';

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        {/* Redireciona para o Dashboard ao entrar */}
        <Route path="/" element={<Navigate to="/dashboard" replace />} />
        
        {/* Rotas Públicas */}
        <Route path="/login" element={<Login />} />
        <Route path="/dashboard" element={<Home />} />
        
        {/* Rotas Admin */}
        <Route path="/admin/events" element={<EventsPage />} />
      </Routes>
    </BrowserRouter>
  );
}