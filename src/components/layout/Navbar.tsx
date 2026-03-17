/**
 * ==========================================
 * ARCHIVO: components/layout/Navbar.tsx
 * ==========================================
 * PROPÓSITO GENERAL:
 * Barra de navegación superior presente en casi toda la app (menos en login).
 * Permite moverse entre secciones (Parches, Perfil) y cerrar sesión.
 * 
 * CONCEPTOS PEDAGÓGICOS CLAVES:
 * - `<NavLink>` de React Router: Un super-enlace (tag `<a>` con esteroides) que sabe 
 *   por sí solo si la URL actual coincide con su destino (`isActive`), útil para pintar 
 *   el botón de un color diferente si "estamos en esta página".
 * - Navegación Imperativa: Usar `useNavigate` para cambiar de página a puras ráfagas 
 *   de código JS en vez de clics humanos.
 */

import { NavLink, useNavigate } from 'react-router-dom';
import { useStore } from '../../store/StoreContext';
import { FiHome, FiUser, FiLogOut } from 'react-icons/fi';

export default function Navbar() {
    const { currentUser, logout } = useStore(); // Store global
    const navigate = useNavigate(); // Hook de React Router

    // Si no hay sesión (ej: estamos en AuthPage), la Navbar desaparece por completo (Devuelve null)
    if (!currentUser) return null;

    /** Manejador para el botón de salir */
    const handleLogout = () => {
        // 1. Borra la info del Context (y localStorage)
        logout();
        
        // 2. Teletransporta al usuario a /parches.
        // Como ya no está logueado, App.tsx de inmediato lo pateará de vuelta a /auth.
        // `replace: true` evita que puedan presionar el botón "Atrás" en el navegador para devolverse al perfil.
        navigate('/parches', { replace: true });
    };

    // Computa las iniciales del usuario para el circulito del avatar
    const initials = currentUser.fullName.split(' ').map(n => n[0]).join('').slice(0, 2).toUpperCase();

    return (
        <nav className="navbar">
            {/* LOGO Y NOMBRE */}
            <div className="nav-brand">
                <span className="brand-icon">🎯</span>
                <span className="brand-text">ParchePlan U</span>
            </div>

            {/* ENLACES CENTRALES */}
            <div className="nav-links">
                {/* 
                  Magia de NavLink: `className` ya no es un string, sino una "Flecha" (Función).
                  React Router inyecta `{ isActive }` como true o false.
                  Ternario: Si isActive es true, ponle 'nav-link active'. Sino, solo 'nav-link'.
                */}
                <NavLink to="/parches" className={({ isActive }) => isActive ? 'nav-link active' : 'nav-link'}>
                    <FiHome /> Parches
                </NavLink>
                <NavLink to="/profile" className={({ isActive }) => isActive ? 'nav-link active' : 'nav-link'}>
                    <FiUser /> Perfil
                </NavLink>
            </div>

            {/* ZONA DE USUARIO DERECHA */}
            <div className="nav-user">
                <div className="nav-avatar">{initials}</div>
                {/* Imprime solo su primer nombre partiendo el string en el primer espacio */}
                <span className="nav-username">{currentUser.fullName.split(' ')[0]}</span>
                <button onClick={handleLogout} className="btn-icon nav-logout" title="Cerrar sesión">
                    <FiLogOut />
                </button>
            </div>
        </nav>
    );
}