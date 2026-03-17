/**
 * ==========================================
 * ARCHIVO: pages/ParchesPage.tsx
 * ==========================================
 * PROPÓSITO GENERAL:
 * La Pantalla Principal o "Dashboard" (después de iniciar sesión). 
 * Aquí el usuario ve su lista de Parches (grupos), puede unirse a uno nuevo con un código, 
 * o crear su propio parche desde cero.
 * 
 * CONCEPTOS PEDAGÓGICOS CLAVES:
 * - Composición de Componentes (Component Composition): Esta página no dibuja la lista
 *   de parches manualmente con `map()`. En vez de eso, *delega* esa responsabilidad al
 *   componente `<ParcheList />`.
 * - Estado para UI Temporal: Usar `useState` (`showCreate`) para abrir/cerrar paneles
 *   sin necesidad de cambiar de página en la URL.
 * - Formularios Controlados: Variables locales atadas al `value` y `onChange` de los inputs.
 */

import { useState } from 'react';
import { useStore } from '../store/StoreContext';
// Importamos nuestros componentes reutilizables (bloques de Lego)
import ParcheList from '../components/parches/ParcheList';
import Button from '../components/ui/Button';
import StateMessage from '../components/ui/StateMessage';
import { FiPlus, FiLogIn } from 'react-icons/fi';

export default function ParchesPage() {
    // ------------------------------------------
    // 1. Hooks (Herramientas y Estado Global)
    // ------------------------------------------
    
    // Obtenemos los superpoderes de nuestra "Base de Datos" global:
    const { currentUser, parches, createParche, joinParche } = useStore();
    
    // ------------------------------------------
    // 2. Estado Local (Variables Visuales)
    // ------------------------------------------
    
    // Interruptor para mostrar/ocultar el formulario verde de Crear Parche
    const [showCreate, setShowCreate] = useState(false);
    
    // Variables para el formulario de Creación de Parche
    const [name, setName] = useState('');
    const [desc, setDesc] = useState('');
    const [coverUrl, setCoverUrl] = useState('');
    
    // Variables para unirse a un parche existente (Join Parche)
    const [inviteCode, setInviteCode] = useState('');
    const [joinMsg, setJoinMsg] = useState('');

    // ------------------------------------------
    // 3. Validaciones
    // ------------------------------------------
    if (!currentUser) return null; // Previene un renderizado en falso si no hay sesión

    // ------------------------------------------
    // 4. Datos Derivados (Cálculos al vuelo)
    // ------------------------------------------
    
    /**
     * Filtramos tOOOODOS los parches de la app buscando solo los nuestros.
     * `.filter` nos entrega un array nuevo.
     * `.some` revisa si al menos un miembro del parche tiene nuestro ID.
     */
    const myParches = parches.filter(p => p.members.some(m => m.userId === currentUser.id));

    // ------------------------------------------
    // 5. Manejadores de Eventos (Event Handlers)
    // ------------------------------------------
    
    /** Ejecutado cuando el usuario hace Submit en el formulario de "Nuevo Parche" */
    const handleCreate = (e: React.FormEvent) => {
        // Vital: Previene que la pestaña web recargue su contenido por defecto
        e.preventDefault();
        
        // Llamada a la Store Global para inyectar este nuevo parche
        createParche(name, desc, coverUrl || '');
        
        // Limpiamos la basura: Borramos los inputs para la próxima vez
        setName(''); 
        setDesc(''); 
        setCoverUrl('');
        
        // Escondemos el formulario
        setShowCreate(false);
    };

    /** Ejecutado cuando el usuario hace clic en el botón [Unirse] */
    const handleJoin = () => {
        // Proteccion extra: Si el input está en blanco, no hacernos nada
        if (!inviteCode.trim()) return;
        
        // Intentar unirse en la base de datos (retorna un boolean)
        const ok = joinParche(inviteCode.trim());
        
        // Mensaje de exito/fracaso en la UI
        setJoinMsg(ok ? '¡Te uniste al parche!' : 'Código no encontrado o ya eres miembro');
        
        // Limpiezas
        setInviteCode('');
        
        // Temporizador nativo de Javascript (setTimeout) para ocultar el mensajito de feedback
        // después de 3000 milisegundos (3 segundos).
        setTimeout(() => setJoinMsg(''), 3000);
    };

    // ------------------------------------------
    // 6. El JSX (Magia visual)
    // ------------------------------------------
    return (
        <div className="page-parches">
            {/* CABEZAL */}
            <div className="page-header">
                <h1>Mis Parches</h1>
                {/* Botón reusable que cambia su texto y su acción on click */}
                <Button onClick={() => setShowCreate(!showCreate)}>
                    <FiPlus /> {showCreate ? 'Cancelar' : 'Crear parche'}
                </Button>
            </div>

            {/* FORMULARIO DE CREACIÓN (Oculto por defecto, Toggle con boolean) */}
            {showCreate && (
                <form className="create-form" onSubmit={handleCreate}>
                    <h3>Nuevo Parche</h3>
                    <input className="form-input" placeholder="Nombre del parche" value={name} onChange={e => setName(e.target.value)} required />
                    <input className="form-input" placeholder="Descripción" value={desc} onChange={e => setDesc(e.target.value)} required />
                    <input className="form-input" placeholder="URL de portada (opcional)" value={coverUrl} onChange={e => setCoverUrl(e.target.value)} />
                    <Button type="submit">Crear</Button>
                </form>
            )}

            {/* SECCIÓN JOIN: UNIRSE VÍA CÓDIGO */}
            <div className="join-section">
                <input className="form-input" placeholder="Código de invitación" value={inviteCode} onChange={e => setInviteCode(e.target.value)} />
                {/* variante "secondary" cambia sus colores a traves de clases css en nuestro componente hijo */}
                <Button variant="secondary" onClick={handleJoin}><FiLogIn /> Unirse</Button>
                {/* Si joinMsg tiene texto (true), renderizamos el span, sino (nulo/falso) no dibuja nada */}
                {joinMsg && <span className="join-msg">{joinMsg}</span>}
            </div>

            {/* LISTA DE PARCHES PRINCIPALES */}
            {myParches.length === 0
                // Operador Ternario: Condición ? SI ES VERDAD : SI ES FALSO
                // Si tienes 0 parches (ej. eres nuevo), dibuja nuestro componente UI boníto de "Pantalla Vacía"
                ? <StateMessage type="empty" title="No tienes parches" description="Crea uno o únete con un código de invitación" />
                // Si SI tienes parches, se los inyectamos a la Lista (Componente Hijo) mediante sus "props"
                : <ParcheList parches={myParches} currentUserId={currentUser.id} />
            }
        </div>
    );
}
