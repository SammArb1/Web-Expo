/**
 * ==========================================
 * ARCHIVO: pages/ParcheDetailPage.tsx
 * ==========================================
 * PROPÓSITO GENERAL:
 * Muestra todo el universo interno de un Parche (Grupo) específico. 
 * Tiene 3 pestañas (Tabs) principales: Planes activos, Lista de Miembros, y Rankings (Puntajes).
 * 
 * CONCEPTOS PEDAGÓGICOS CLAVES:
 * - Pestañas (Tabs) con Estado Local: Cambiar de vista sin cambiar de URL usando `useState('plans')` 
 *   y renderizado condicional (`tab === 'plans' && <div...>`).
 * - Estilos en Línea Dinámicos (Inline Styles): Generar colores CSS al vuelo basados en el ID del parche.
 * - Mutabilidad de Arreglos (Sorting): Usar `[...array].sort()` para crear copias antes de ordenar,
 *   evitando corromper el estado global de React.
 * - API del Portapapeles (Clipboard API): Usar `navigator.clipboard.writeText` para el botón de copiar.
 */

import { useState } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { useStore } from '../store/StoreContext';
import PlanList from '../components/plans/PlanList';
import MemberRow from '../components/parches/MemberRow';
import RankingRow from '../components/rankings/RankingRow';
import Button from '../components/ui/Button';
import type { PlanState } from '../types';
import { FiPlus, FiUsers, FiClipboard, FiTrendingUp, FiCopy, FiCheck } from 'react-icons/fi';

export default function ParcheDetailPage() {
    // ------------------------------------------
    // 1. Hooks de Enrutamiento (Router)
    // ------------------------------------------
    // El id viene de la URL (ej: /parches/123 -> id = "123")
    const { id } = useParams<{ id: string }>();
    const navigate = useNavigate();
    
    // ------------------------------------------
    // 2. Estado Global (La "Base de Datos")
    // ------------------------------------------
    const { currentUser, getParcheById, getPlansByParche, getUserById, getMemberRole, setMemberRole, removeMember, getRankings } = useStore();
    
    // ------------------------------------------
    // 3. Estado Local (Variables Visuales)
    // ------------------------------------------
    // Máquina de estados simple para las Pestañas (Solo permite estos 3 strings literales perfectos, gracias TypeScript)
    const [tab, setTab] = useState<'plans' | 'members' | 'rankings'>('plans');
    
    // Indicador temporal de "¡Copiado al portapapeles!"
    const [copied, setCopied] = useState(false);

    // ------------------------------------------
    // 4. Validaciones Básicas de Acceso
    // ------------------------------------------
    const parche = getParcheById(id!);
    // Si meten un ID falso en la URL, o se desloguearon misteriosamente, dibujamos un mensaje de error estilo "404 Not Found" local.
    if (!parche || !currentUser) return <div className="empty-state"><h3>Parche no encontrado</h3><Link to="/parches" className="btn-primary">Volver</Link></div>;

    // ------------------------------------------
    // 5. Cálculos Derivados (Derived State)
    // ------------------------------------------
    // Obtenemos todos los planes que pertenecen a ESTE parche
    const plans = getPlansByParche(parche.id);
    // Obtenemos qué rol juego yo dentro de este parche para saber qué botones puedo ver
    const myRole = getMemberRole(parche.id, currentUser.id);
    const isOwner = myRole === 'OWNER';

    // ------------------------------------------
    // 6. Manejadores de Eventos (Action Handlers)
    // ------------------------------------------
    /** Función disparada al presionar el botón de copiar código */
    const copyCode = () => {
        // Javascript Nativo: Accede al portapapeles del sistema operativo
        navigator.clipboard.writeText(parche.inviteCode);
        
        // Efecto Visual: Muestra un "Check verde"
        setCopied(true);
        
        // Lo devuelve a su estado de "Papelitos de copiar" después de 2 segundos
        setTimeout(() => setCopied(false), 2000);
    };

    // ------------------------------------------
    // 7. Preparación de Datos: Rankings (Sorting)
    // ------------------------------------------
    const rankings = getRankings(parche.id);
    
    /**
     * IMPORTANTE: En React (y JS en general), `.sort()` muta (modifica) el arreglo original.
     * Si hacemos `rankings.sort()`, estaríamos arruinando la variable original perdiendo su orden natural.
     * SOLUCIÓN: Usamos el Spread Operator `[...rankings]` para crear un CLON idéntico en memoria, 
     * y luego ordenamos eSE CLON.
     */
    const sortedByOrganizer = [...rankings].sort((a, b) => b.organizerScore - a.organizerScore);
    const sortedByGhost = [...rankings].sort((a, b) => b.ghostScore - a.ghostScore);

    // ------------------------------------------
    // 8. Renderizado JSX (La Interfaz Web)
    // ------------------------------------------
    return (
        <div className="parche-detail">
            
            {/* CABEZAL CON ESTILOS INLINE DINÁMICOS */}
            {/* Truco: Usamos el primer caracter del ID del parche para sembrar un número aleatorio
                y generar un color CSS HSL (matiz, saturación, luz) único permanente para este parche */}
            <div className="parche-detail-header" style={{ background: `linear-gradient(135deg, hsl(${parche.id.charCodeAt(1) * 30}, 70%, 45%), hsl(${parche.id.charCodeAt(1) * 30 + 60}, 80%, 35%))` }}>
                <Link to="/parches" className="back-link">← Volver</Link>
                <h1>{parche.name}</h1>
                <p>{parche.description}</p>
                <div className="parche-meta">
                    <span><FiUsers /> {parche.members.length} miembros</span>
                    <button onClick={copyCode} className="copy-code-btn-light">
                        {copied ? <FiCheck /> : <FiCopy />} {parche.inviteCode}
                    </button>
                </div>
            </div>

            {/* BOTONES DE PESTAÑAS (TABS) */}
            <div className="tabs">
                {/* Asignamos la clase condicionalmente: Si mi variable tab es 'plans', métele class="active" */}
                <button className={tab === 'plans' ? 'active' : ''} onClick={() => setTab('plans')}><FiClipboard /> Planes ({plans.length})</button>
                <button className={tab === 'members' ? 'active' : ''} onClick={() => setTab('members')}><FiUsers /> Miembros</button>
                <button className={tab === 'rankings' ? 'active' : ''} onClick={() => setTab('rankings')}><FiTrendingUp /> Rankings</button>
            </div>

            {/* CONTENIDO DE PESTAÑA 1: PLANES */}
            {tab === 'plans' && (
                <div className="plans-tab">
                    {/* Botón de crear plan SOLO visible para Jefes o Mods */}
                    {(myRole === 'OWNER' || myRole === 'MODERATOR') && (
                        <Button onClick={() => navigate(`/parches/${parche.id}/create-plan`)}>
                            <FiPlus /> Crear nuevo plan
                        </Button>
                    )}
                    {/* Componente externo que hace todo el listado de planes */}
                    <PlanList plans={plans} parcheId={parche.id} />
                </div>
            )}

            {/* CONTENIDO DE PESTAÑA 2: MIEMBROS */}
            {tab === 'members' && (
                <div className="members-list">
                    {parche.members.map(m => {
                        // Cruce "SQL Frontend": El parche solo nos da userId. 
                        // Tenemos que ir a buscar la info completa de ESE usuario al State.
                        const user = getUserById(m.userId);
                        if (!user) return null; // Resiliencia a datos corruptos
                        
                        return (
                            // <MemberRow /> es un componente tonto (Dumb Component). 
                            // Le pasamos todo ya masticado y él solo lo pinta bonito.
                            <MemberRow
                                key={m.userId}
                                userId={m.userId}
                                fullName={user.fullName}
                                email={user.email}
                                role={m.role}
                                isCurrentUser={m.userId === currentUser.id}
                                canManage={isOwner}
                                // Pasamos COMPORTAMIENTOS (funciones) como props. 
                                // Cuando hagan clic adentro del hijo, ejecutarán estas lógicas del padre.
                                onPromote={(uid) => setMemberRole(parche.id, uid, 'MODERATOR')}
                                onDemote={(uid) => setMemberRole(parche.id, uid, 'MEMBER')}
                                onRemove={(uid) => removeMember(parche.id, uid)}
                            />
                        );
                    })}
                </div>
            )}

            {/* CONTENIDO DE PESTAÑA 3: RANKINGS (TABLA DE LÍDERES) */}
            {tab === 'rankings' && (
                <div className="rankings-section">
                    
                    {/* Columna Derecha de Puntos Buenos */}
                    <div className="ranking-card">
                        <h3>🏆 Organizer Score</h3>
                        <p className="ranking-subtitle">+1 plan creado, +2 plan programado</p>
                        <div className="ranking-list">
                            {sortedByOrganizer.map((r, i) => (
                                // Usamos el índice del array (`i`) para determinar la posición en el podio (+1 porque arranca en 0)
                                <RankingRow key={r.userId} position={i + 1} fullName={r.fullName} avatarUrl={r.avatarUrl} organizerScore={r.organizerScore} ghostScore={r.ghostScore} />
                            ))}
                        </div>
                    </div>
                    
                    {/* Columna Izquierda de Deshonra (Fantasmas) */}
                    <div className="ranking-card ghost-card">
                        <h3>👻 Ghost Score</h3>
                        <p className="ranking-subtitle">Confirmó YES pero no hizo check-in</p>
                        <div className="ranking-list">
                            {sortedByGhost.map((r, i) => (
                                <RankingRow key={r.userId} position={i + 1} fullName={r.fullName} avatarUrl={r.avatarUrl} organizerScore={r.organizerScore} ghostScore={r.ghostScore} />
                            ))}
                        </div>
                    </div>
                    
                </div>
            )}
            
        </div>
    );
}
