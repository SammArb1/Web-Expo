/**
 * ==========================================
 * ARCHIVO: pages/ProfilePage.tsx
 * ==========================================
 * PROPÓSITO GENERAL:
 * Muestra la información del usuario logueado, le permite editar su nombre/carrera,
 * ver los parches a los que pertenece y cerrar sesión.
 * 
 * CONCEPTOS PEDAGÓGICOS CLAVES:
 * - Renderizado Condicional (Modo Edición): Cambiar entre texto plano y un `input` 
 *   usando una variable booleana (`editing`).
 * - Datos Derivados (Derived Data): Computar datos al vuelo (ej: sacar las iniciales del nombre
 *   o filtrar los parches del usuario) directamente en el cuerpo del componente en vez de guardarlos en un estado.
 * - Optional Chaining (`?.`) y Nullish Coalescing (`??`): Operadores modernos de JS para evitar
 *   que la app explote si en algún momento algo es `null` o `undefined`.
 */

import { useState } from 'react';
import { useStore } from '../store/StoreContext';
import { FiUser, FiMail, FiBook, FiEdit3, FiCheck, FiLogOut } from 'react-icons/fi';

export default function ProfilePage() {
    // ------------------------------------------
    // 1. Hooks (Herramientas y Estado Global)
    // ------------------------------------------
    
    // currentUser: Para mostrar sus datos.
    // updateProfile: Para guardar los cambios si los edita.
    // logout: Para cerrar la sesión.
    // parches: Toda la lista de parches del sistema para encontrar los del usuario.
    const { currentUser, updateProfile, logout, parches } = useStore();
    
    // ------------------------------------------
    // 2. Estado Local (UI)
    // ------------------------------------------
    
    // Interruptor: ¿El usuario hizo clic en "Editar perfil"?
    const [editing, setEditing] = useState(false);
    
    // Variables temporales para el formulario de edición.
    // Operador `??`: "Si currentUser.fullName es null/undefined, usa '' (vacío)".
    const [fullName, setFullName] = useState(currentUser?.fullName ?? '');
    const [major, setMajor] = useState(currentUser?.major ?? '');

    // ------------------------------------------
    // 3. Validaciones 
    // ------------------------------------------
    
    // TS exige esto. Si por algún milagro oscuro llegamos aquí sin estar logueados, no dibujamos nada.
    // (Recuerda que App.tsx ya protege esto, pero es una buena práctica de precaución).
    if (!currentUser) return null;

    // ------------------------------------------
    // 4. Datos Derivados (Cálculos al vuelo)
    // ------------------------------------------
    
    /**
     * userParches: Filtra la mega-lista de parches y se queda solo con aquellos
     * donde, adentro de la lista `members` de cada parche, AL MENOS UNO (some) 
     * tenga un `userId` igual al `id` del usuario actual.
     */
    const userParches = parches.filter(p => p.members.some(m => m.userId === currentUser.id));

    /**
     * Calcula las iniciales del usuario para mostrar como avatar.
     * Ejemplo para "Carlos Mendez":
     * 1. split(' ') -> ["Carlos", "Mendez"]
     * 2. map(n => n[0]) -> ["C", "M"]
     * 3. join('') -> "CM"
     * 4. slice(0, 2) -> Nos aseguramos de tomar máx 2 letras por si se llama "Carlos Maria Jose..."
     * 5. toUpperCase() -> "CM" (por si escribieron en minúsculas)
     */
    const initials = currentUser.fullName.split(' ').map(n => n[0]).join('').slice(0, 2).toUpperCase();

    // ------------------------------------------
    // 5. Manejadores de Eventos
    // ------------------------------------------
    
    /** Ejecutada al hacer clic en el botón [Guardar] */
    const handleSave = () => {
        // Llama a la función del StoreContext para actualizar la DB (y el localStorage)
        updateProfile({ fullName, major });
        
        // Apaga el modo edición (vuelve a dejar el texto plano)
        setEditing(false);
    };

    // ------------------------------------------
    // 6. El JSX (Interfaz Web)
    // ------------------------------------------
    return (
        <div className="profile-page">
            {/* --- CABECERA (AVATAR E INFO) --- */}
            <div className="profile-header">
                
                <div className="profile-avatar-large">
                    {/* Renderizado Condicional del Avatar: Imagen vs Iniciales */}
                    {currentUser.avatarUrl ? (
                        <img src={currentUser.avatarUrl} alt={currentUser.fullName} />
                    ) : (
                        <span>{initials}</span>
                    )}
                </div>
                
                {/* Renderizado Condicional Bifurcado (Ternario Activo): Modo Edición vs Lectura */}
                {editing ? (
                    <div className="profile-edit-form">
                        <input value={fullName} onChange={e => setFullName(e.target.value)} placeholder="Nombre completo" className="profile-input" />
                        <input value={major} onChange={e => setMajor(e.target.value)} placeholder="Programa" className="profile-input" />
                        
                        {/* Botón para guardar que llama a `handleSave` */}
                        <button onClick={handleSave} className="btn-primary btn-sm"><FiCheck /> Guardar</button>
                    </div>
                ) : (
                    <>
                        <h1 className="profile-name">{currentUser.fullName}</h1>
                        <p className="profile-major"><FiBook /> {currentUser.major}</p>
                        <p className="profile-email"><FiMail /> {currentUser.email}</p>
                        
                        {/* Botón "Fantasma" que prende la bandera de Edición */}
                        <button onClick={() => setEditing(true)} className="btn-ghost btn-sm"><FiEdit3 /> Editar perfil</button>
                    </>
                )}
            </div>

            {/* --- SECCIÓN MIS PARCHES --- */}
            <div className="profile-section">
                {/* Mostramos dinámicamente cuántos grupos tiene calculando el .length */}
                <h2>Mis Parches ({userParches.length})</h2>
                
                <div className="parche-chips">
                    {/* Iteramos y listamos todos sus parches */}
                    {userParches.map(p => {
                        // Ojo a esto: Buscamos dentro de cada parche, el rol EXACTO de este usuario.
                        // Lo hacemos con `.find()` y luego usamos `?.role` (Optional Chaining) por si el .find retorna undefined.
                        const role = p.members.find(m => m.userId === currentUser.id)?.role;
                        
                        return (
                            <div key={p.id} className="parche-chip">
                                <span className="parche-chip-name">{p.name}</span>
                                {/* Modificamos dinámicamente el className según el Rol para asignarle colores CSS distintos (ej: role-owner) */}
                                <span className={`role-badge role-${role?.toLowerCase()}`}>{role}</span>
                            </div>
                        );
                    })}
                </div>
            </div>

            {/* --- BOTÓN DE SALIDA (ZONA DE PELIGRO) --- */}
            <button onClick={logout} className="btn-danger"><FiLogOut /> Cerrar sesión</button>
        </div>
    );
}
