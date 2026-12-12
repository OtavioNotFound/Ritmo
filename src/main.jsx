import React from 'react';
import { createRoot } from 'react-dom/client';
import { RitmoApp } from './components/App.jsx';
import './global.css';
import { ConnectedApp } from './components/Connected.jsx';

createRoot(document.getElementById('root')).render(import.meta.env.VITE_API_URL ? <ConnectedApp/> : <RitmoApp/>);
