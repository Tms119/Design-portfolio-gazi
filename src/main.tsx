import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import './styles/scroll.css';
import App from './App';
import { AdminPanel } from './pages/AdminPanel';

const isAdminRoute = window.location.pathname.startsWith('/admin');

createRoot(document.getElementById('root')!).render(
  <StrictMode>{isAdminRoute ? <AdminPanel /> : <App />}</StrictMode>
);
