import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { ObsidianTerminalDemo } from './components/ObsidianTerminalApp';
import './styles/global.scss';

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <ObsidianTerminalDemo />
  </StrictMode>
);
