import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { Chronicle } from './index';

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <Chronicle />
  </StrictMode>,
);
