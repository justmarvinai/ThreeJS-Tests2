import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import '@fontsource/jacquard-24/latin-400.css';
import '@fontsource-variable/sofia-sans-condensed/wght.css';
import './ui/base.css';
import { App } from './ui/App';

createRoot(document.getElementById('root')!).render(<StrictMode><App /></StrictMode>);
