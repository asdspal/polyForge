import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { PrivyProvider } from './providers/PrivyProvider';

import App from '@/App';
import '@/index.css';

const rootElement = document.getElementById('root');

if (!rootElement) {
  throw new Error('Failed to find the root element');
}

createRoot(rootElement).render(
  <StrictMode>
    <PrivyProvider>
      <App />
    </PrivyProvider>
  </StrictMode>,
);
