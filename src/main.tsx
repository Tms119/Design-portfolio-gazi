import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import './styles/scroll.css';
import App from './App';
import { AdminPanel } from './pages/AdminPanel';
import { WorkVault } from './pages/WorkVault';

const path = window.location.pathname;

function RootRouter() {
  if (path.startsWith('/admin')) return <AdminPanel />;
  if (path.startsWith('/work')) return <WorkVault />;
  return <App />;
}

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <RootRouter />
  </StrictMode>
);
