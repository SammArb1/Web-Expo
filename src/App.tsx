/**
 * ==========================================
 * ARCHIVO: App.tsx
 * ==========================================
 * PROPÓSITO GENERAL:
 * Este componente orquesta la navegación de la aplicación (Routing) y la protección
 * de rutas (rutas probadas: si no estás logueado, no entras).
 * 
 * CONCEPTOS PEDAGÓGICOS CLAVES:
 * - BrowserRouter: Le dice a React que intercepte los cambios en la URL (ej: /perfil)
 *   y renderice el componente adecuado sin refrescar la página.
 * - Rutas Protegidas: Lógica donde se revisa una variable (currentUser) antes de 
 *   dejar ver el contenido.
 */

import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { StoreProvider, useStore } from './store/StoreContext';
import Navbar from './components/layout/Navbar';
import AuthPage from './pages/AuthPage';
import ProfilePage from './pages/ProfilePage';
import ParchesPage from './pages/ParchesPage';
import ParcheDetailPage from './pages/ParcheDetailPage';
import CreatePlanPage from './pages/CreatePlanPage';
import PlanDetailPage from './pages/PlanDetailPage';

/**
 * Componente Interno: AppRoutes
 * Se extrae la lógica de las rutas a un sub-componente. 
 * ¿Por qué? Porque necesitamos usar `useStore()` para saber si hay usuario activo,
 * y `useStore()` **solo puede existir adentro** de un `<StoreProvider>`.
 */
function AppRoutes() {
  // Consumimos el contexto global para saber si alguien inició sesión
  const { currentUser } = useStore();

  // 1. RUTA PROTEGIDA GLOBAL (Gated Content)
  // Si currentUser es nulo, detenemos el renderizado del resto de la app
  // y en su lugar retornamos únicamente la pantalla de Login/Registro.
  if (!currentUser) return <AuthPage />;

  // 2. RUTAS AUTENTICADAS
  // Si llegamos a esta línea, es porque SÍ hay un usuario logueado.
  return (
    <>
      <Navbar /> {/* El Navbar siempre visible en la parte de arriba */}
      
      {/* Etiqueta main semántica, contiene el cuerpo cambiante de la página */}
      <main className="main-content">
        
        {/* Componente <Routes> decide qué <Route> "gana" dependiendo de la URL actual */}
        <Routes>
          
          {/* Si alguien entra a la raíz "/" lo redirigimos automáticamente a "/parches" */}
          <Route path="/" element={<Navigate to="/parches" replace />} />
          
          {/* Lista de Grupos */}
          <Route path="/parches" element={<ParchesPage />} />
          
          {/* El :id indica un "Parámetro Dinámico". Puede ser /parches/123 o /parches/abc */}
          <Route path="/parches/:id" element={<ParcheDetailPage />} />
          
          {/* Formulario para crear un plan. Anidado visualmente en la URL del parche */}
          <Route path="/parches/:id/create-plan" element={<CreatePlanPage />} />
          
          {/* Detalle exhaustivo de un plan específico */}
          <Route path="/parches/:id/plans/:planId" element={<PlanDetailPage />} />
          
          {/* Perfil del usuario activo para editar datos/cerrar sesión */}
          <Route path="/profile" element={<ProfilePage />} />
          
          {/* Ruta "Catch-All" (Comodín *). Si la URL no hace match con NINGUNA de arriba,
              mandamos a la persona a "/parches" por seguridad. Evita errores 404 raros. */}
          <Route path="*" element={<Navigate to="/parches" replace />} />
        </Routes>
      </main>
    </>
  );
}

/**
 * Componente Principal: App
 * Envuelve `AppRoutes` con los Providers (Proveedores).
 * El orden es vital:
 * - <BrowserRouter> habilita las herramientas de navegación.
 * - <StoreProvider> inyecta nuestra "base de datos" artificial.
 * - <AppRoutes> consume lo anterior.
 */
export default function App() {
  return (
    <BrowserRouter>
      <StoreProvider>
        <AppRoutes />
      </StoreProvider>
    </BrowserRouter>
  );
}
