import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { App } from './App';
import './desktop';
import { Popup } from './views/Popup';
import './style.css';

createRoot(document.getElementById('root')!).render(<StrictMode>{location.hash === '#popup' ? <Popup /> : <App />}</StrictMode>);
