import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import '@fontsource/jacquard-24/latin-400.css';
import '@fontsource-variable/sofia-sans-condensed/wght.css';
import './ui/base.css';
import { App } from './ui/App';
import { loadLibrary } from './data/library';

/* A champion opened by a direct link: the list, the page and the graphics card start side by side instead of one after another */
if (location.pathname.split('/').length > 2) { void loadLibrary().catch(() => {}); void import('./ui/AssetPage').catch(() => {}); void (navigator as any).gpu?.requestAdapter({ powerPreference: 'high-performance' }).catch(() => {}); }

createRoot(document.getElementById('root')!).render(<StrictMode><App /></StrictMode>);
