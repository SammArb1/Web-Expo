/**
 * ==========================================
 * ARCHIVO: main.tsx
 * ==========================================
 * PROPÓSITO GENERAL:
 * Este es el "Punto de Entrada" (Entry Point) principal de toda la aplicación React.
 * Es el primer archivo de TypeScript que Vite y el navegador ejecutan.
 * Su único trabajo asombroso es tomar tu código React y montarlo (dibujarlo) 
 * dentro de un archivo HTML real vacío (`index.html`).
 */

// 1. StrictMode: Una herramienta nativa de React para resaltar problemas potenciales.
// Renderiza (dibuja) la aplicación 2 veces seguidas sólo en tu PC (desarrollo) para probar si hay errores ocultos.
import { StrictMode } from 'react';

// 2. createRoot: La nueva forma (React 18+) de inicializar una app.
import { createRoot } from 'react-dom/client';

// 3. Estilos Globales: Importar un CSS aquí hace que esté disponible para TODA tu app.
import './index.css';

// 4. App: Este es el Componente Raíz. Todo lo que programes vivirá dentro de él.
import App from './App';

/**
 * EL BIG BANG DE LA APLICACIÓN:
 * Buscamos en todo nuestro HTML un `div` invisible que tenga id="root". (Mira tu index.html)
 * ¿Lo encontraste? `getElementById('root')!` (el '!' forza a TS a creer que sí existe).
 * Luego usamos `.render()` para meter allí toda nuestra magia de React.
 */
createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
