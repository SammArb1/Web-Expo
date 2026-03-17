/**
 * ==========================================
 * ARCHIVO: pages/CreatePlanPage.tsx
 * ==========================================
 * PROPÓSITO GENERAL:
 * Página con un formulario para proponer un nuevo plan dentro de un parche específico.
 * 
 * CONCEPTOS PEDAGÓGICOS CLAVES:
 * - Parámetros de Ruta (URL Params): Usamos `useParams()` para saber en qué parche estamos (ej: /parches/p1/create...).
 * - Estado Complejo (Arrays en useState): Cómo manejar dinámicamente una lista de inputs 
 *   (las opciones de fecha/lugar) donde el usuario puede agregar o quitar filas.
 * - Validación Frontend: Prevenir que el usuario envíe datos incompletos.
 */

import { useState } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { useStore } from '../store/StoreContext';
import { FiPlus, FiTrash2, FiMapPin, FiClock } from 'react-icons/fi';

export default function CreatePlanPage() {
    // ------------------------------------------
    // 1. Hooks (Rutas y Store)
    // ------------------------------------------
    
    // Extrae el `id` de la URL (definido como :id en App.tsx) y lo renombra a `parcheId`
    const { id: parcheId } = useParams<{ id: string }>();
    const navigate = useNavigate();
    
    // Funciones del estado global
    const { createPlan, getParcheById, currentUser, getMemberRole } = useStore();

    // ------------------------------------------
    // 2. Estado del Formulario
    // ------------------------------------------
    const [title, setTitle] = useState('');
    const [description, setDescription] = useState('');
    const [startDate, setStartDate] = useState('');
    const [endDate, setEndDate] = useState('');
    
    // Estado Complejo: Un arreglo de objetos. Inicia con 3 filas vacías por defecto.
    const [options, setOptions] = useState([
        { place: '', time: '' },
        { place: '', time: '' },
        { place: '', time: '' },
    ]);
    const [error, setError] = useState('');

    // ------------------------------------------
    // 3. Validaciones de Acceso
    // ------------------------------------------
    
    // ¡Seguridad! Buscamos el parche y verificamos si el usuario actual es Owner o Moderator
    const parche = getParcheById(parcheId!);
    if (!parche || !currentUser) return null; // Si la URL es inválida, no renderiza nada
    
    const role = getMemberRole(parche.id, currentUser.id);
    // Si es un simple MEMBER, mostramos una pantalla de error en vez del formulario
    if (role !== 'OWNER' && role !== 'MODERATOR') return <div className="empty-state"><h3>Sin permisos</h3><Link to={`/parches/${parcheId}`} className="btn-primary">Volver</Link></div>;

    // ------------------------------------------
    // 4. Funciones Reutilizables (Manipular Arreglos)
    // ------------------------------------------
    
    /** Agrega un nuevo objeto vacío al arreglo de opciones. */
    const addOption = () => setOptions(prev => [...prev, { place: '', time: '' }]);
    
    /** Elimina la opción en el índice `i`, usando `filter`, pero evita borrar si hay 3 o menos. */
    const removeOption = (i: number) => { 
        if (options.length <= 3) return; 
        setOptions(prev => prev.filter((_, idx) => idx !== i)); 
    };
    
    /** 
     * Actualiza una celda específica (lugar o tiempo) de una fila específica `i`.
     * `field` usa un "Literal Type" para que TypeScript nos obligue a pasar solo 'place' o 'time'.
     */
    const updateOption = (i: number, field: 'place' | 'time', value: string) => {
        setOptions(prev => prev.map((o, idx) => idx === i ? { ...o, [field]: value } : o));
    };

    // ------------------------------------------
    // 5. Submit del Formulario
    // ------------------------------------------
    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        setError('');
        
        // Trim() quita espacios en blanco. Evita que envíen '    ' como título.
        if (!title.trim() || !startDate || !endDate) { setError('Completa título y ventana de fechas'); return; }
        
        // Verifica que NINGUNA (some) de las opciones generadas esté vacía.
        if (options.some(o => !o.place.trim() || !o.time)) { setError('Completa todas las opciones (lugar y hora)'); return; }
        
        // Llama a la base de datos simulada y parsea las fechas al estándar ISO Universal
        createPlan(
            parcheId!, 
            title, 
            description, 
            { start: startDate, end: endDate }, 
            options.map(o => ({ place: o.place, time: new Date(o.time).toISOString() }))
        );
        
        // Retorna a la página principal del parche
        navigate(`/parches/${parcheId}`);
    };

    // ------------------------------------------
    // 6. JSX
    // ------------------------------------------
    return (
        <div className="create-plan-page">
            {/* Link es como la etiqueta <a> ordinaria, pero exclusiva para Single Page Apps */}
            <Link to={`/parches/${parcheId}`} className="back-link">← Volver a {parche.name}</Link>
            <h1>Nuevo Plan</h1>

            <form onSubmit={handleSubmit} className="create-plan-form">
                <div className="form-section">
                    <label>Título del plan</label>
                    <input value={title} onChange={e => setTitle(e.target.value)} placeholder="Ej: Hamburgueseada de viernes" required />
                </div>
                
                <div className="form-section">
                    <label>Descripción</label>
                    <textarea value={description} onChange={e => setDescription(e.target.value)} placeholder="Describe el plan..." rows={3} />
                </div>
                
                <div className="form-row">
                    <div className="form-section">
                        <label>Fecha inicio</label>
                        {/* type="datetime-local" invoca el calendario nativo del navegador */}
                        <input type="datetime-local" value={startDate} onChange={e => setStartDate(e.target.value)} required />
                    </div>
                    <div className="form-section">
                        <label>Fecha fin</label>
                        <input type="datetime-local" value={endDate} onChange={e => setEndDate(e.target.value)} required />
                    </div>
                </div>

                <div className="form-section">
                    <label>Opciones (mínimo 3)</label>
                    
                    {/* Renderizado de una Lista: El patrón .map() de React */}
                    {options.map((opt, i) => (
                        // KEY indispensable: Ayuda a React a rastrear qué nodo DOM específico debe animar o eliminar sin repintar toda la lista
                        <div key={i} className="option-row">
                            <div className="option-fields">
                                <div className="input-group">
                                    <FiMapPin className="input-icon" />
                                    {/* Observa cómo inyectamos el índice `i` en la función updateOption */}
                                    <input placeholder="Lugar" value={opt.place} onChange={e => updateOption(i, 'place', e.target.value)} />
                                </div>
                                <div className="input-group">
                                    <FiClock className="input-icon" />
                                    <input type="datetime-local" value={opt.time} onChange={e => updateOption(i, 'time', e.target.value)} />
                                </div>
                            </div>
                            
                            {/* Render Condicional: El botón de Basura solo aparece si hay más de 3 opciones (nuestra regla de negocio) */}
                            {options.length > 3 && (
                                <button type="button" onClick={() => removeOption(i)} className="btn-icon btn-icon-danger"><FiTrash2 /></button>
                            )}
                        </div>
                    ))}
                    
                    {/* type="button" es vital aquí. Si lo omites en un <button> dentro de un <form>, el navegador sumirá que es type="submit" y enviará el formulario por accidente. */}
                    <button type="button" onClick={addOption} className="btn-ghost btn-sm"><FiPlus /> Agregar opción</button>
                </div>

                {error && <p className="auth-error">{error}</p>}

                <div className="modal-actions">
                    <Link to={`/parches/${parcheId}`} className="btn-ghost">Cancelar</Link>
                    <button type="submit" className="btn-primary">Crear plan como borrador</button>
                </div>
            </form>
        </div>
    );
}
