import React from 'react'
import ReactDOM from 'react-dom/client'
import { createBrowserRouter, RouterProvider, Route, createRoutesFromElements } from 'react-router-dom'
import App from './components/App.jsx'
import PrivacyPage from './pages/PrivacyPage.jsx'
import DataDeletionPage from './pages/DataDeletionPage.jsx'
import './index.css'
import { initAnalytics } from './lib/analytics.js'

initAnalytics();

// Crear router con las flags futuras para evitar advertencias
const router = createBrowserRouter(
  createRoutesFromElements(
    <>
      <Route path="/" element={<App />} />
      <Route path="/politicas" element={<PrivacyPage />} />
      <Route path="/eliminacion-datos" element={<DataDeletionPage />} />
    </>
  ),
  {
    // Configurar las flags futuras para React Router v7
    future: {
      v7_startTransition: true,
      v7_relativeSplatPath: true
    }
  }
);

const container = document.getElementById('root');
const app = (
  <React.StrictMode>
    <RouterProvider router={router} />
  </React.StrictMode>
);

// Prerendered pages already contain the markup: hydrate it instead of re-rendering.
if (container.hasChildNodes()) {
  ReactDOM.hydrateRoot(container, app);
} else {
  ReactDOM.createRoot(container).render(app);
}