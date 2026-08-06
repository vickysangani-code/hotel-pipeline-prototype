import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import './styles/global.css';
import App from './App.tsx';
import { DataStoreProvider } from './context/DataStoreContext';
import { AuthProvider } from './context/AuthContext';

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <BrowserRouter>
      <DataStoreProvider>
        <AuthProvider>
          <App />
        </AuthProvider>
      </DataStoreProvider>
    </BrowserRouter>
  </StrictMode>,
);
