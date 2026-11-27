import {StrictMode} from 'react';
import {createRoot} from 'react-dom/client';
import App from './App.tsx';
import './index.css';
import { AuthProvider } from './contexts/AuthContext';
import { TenantProvider } from './contexts/TenantContext';
import { CurrencyProvider } from './contexts/CurrencyContext';

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <AuthProvider>
      <TenantProvider>
        <CurrencyProvider>
          <App />
        </CurrencyProvider>
      </TenantProvider>
    </AuthProvider>
  </StrictMode>,
);

