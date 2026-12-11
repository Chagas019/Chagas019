import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import '@fontsource-variable/inter';
import '@fontsource-variable/space-grotesk';
import '@fontsource-variable/jetbrains-mono';
import './index.css';
import { App } from './App';
import { initPersistence } from './store/persistence';
import { engine, useStudio } from './store/studio';

initPersistence();
// ganchos de diagnóstico para testes automatizados (?debug=1)
if (new URLSearchParams(location.search).has('debug')) Object.assign(window, { __beatlab: { engine, useStudio } });
createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
