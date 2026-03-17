/**
 * ==========================================
 * ARCHIVO: pages/PlanDetailPage.tsx
 * ==========================================
 * PROPÓSITO GENERAL:
 * Muestra el detalle absoluto de un Plan específico dentro de un Parche.
 * Administra todo el "Ciclo de Vida" del plan: Creación -> Votación -> Programado.
 * Permite votar por opciones de lugar/hora y confirmar asistencia (Check-in).
 * 
 * CONCEPTOS PEDAGÓGICOS CLAVES:
 * - Máquina de Estados Finita (FSM - Finite State Machine): El plan solo puede estar en 1 de 4 estados posibles. 
 *   La UI cambia radicalmente dependiendo de en qué estado estemos (ej: no puedes votar si ya se cerró).
 * - Diccionarios de Traducción (Record<K, V>): Usar objetos JS (`stateLabels`) para traducir
 *   un string técnico (ej: 'VOTING_OPEN') a texto legible para el humano con emojis.
 * - Reducción de Arrays (Array.reduce): Iterar un array de opciones para sumar todos los votos en una sola variable (`totalVotes`).
 * - Formateo de Fechas Nativas (Date API): Convertir ISO strings a fechas bonitas y legibles.
 */

import { useParams, Link } from 'react-router-dom';
import { useStore } from '../store/StoreContext';
// Importamos nuestras reglas de negocio (¿De qué estado puedo pasar a qué otro estado?)
import { VALID_TRANSITIONS } from '../types';
import type { PlanState, AttendanceStatus } from '../types';
import OptionCard from '../components/plans/OptionCard';
import AttendancePanel from '../components/attendance/AttendancePanel';
import AttendanceRow from '../components/attendance/AttendanceRow';
import Button from '../components/ui/Button';
import Badge, { planStateBadgeVariant } from '../components/ui/Badge';
import { FiArrowRight } from 'react-icons/fi';

// ------------------------------------------
// DICCIONARIOS DE TRADUCCIÓN UI
// ------------------------------------------

/** 
 * stateLabels: Mapea el estado interno a lo que lee el usuario. 
 * TypeScript (Record<PlanState, string>) nos obliga a definir EXACTAMENTE los 4 estados, ni uno mas ni uno menos.
 */
const stateLabels: Record<PlanState, string> = {
    DRAFT: '📝 Borrador',
    VOTING_OPEN: '🗳️ Votación Abierta',
    VOTING_CLOSED: '🔒 Votación Cerrada',
    SCHEDULED: '📅 Programado',
};

/** 
 * nextStateLabels: Textos para el botón que avanza la máquina de estados.
 * Ej: Si estoy en DRAFT, el botón dirá "Abrir votación".
 */
const nextStateLabels: Record<PlanState, string> = {
    DRAFT: 'Abrir votación',
    VOTING_OPEN: 'Cerrar votación',
    VOTING_CLOSED: 'Programar plan',
    SCHEDULED: '', // Un plan programado ya llegó a su fin evolutivo
};

export default function PlanDetailPage() {
    // ------------------------------------------
    // 1. Hooks de Enrutamiento
    // ------------------------------------------
    // Renombramos 'id' a 'parcheId' al vuelo para mayor claridad mental
    const { id: parcheId, planId } = useParams<{ id: string; planId: string }>();
    
    // ------------------------------------------
    // 2. Estado Global (Store)
    // ------------------------------------------
    const {
        currentUser, getParcheById, getPlanById, getMemberRole,
        transitionPlanState, castVote, getUserVote,
        getAttendanceByPlan, setAttendance, checkIn, getUserAttendance,
        getUserById,
    } = useStore();

    // ------------------------------------------
    // 3. Obtención Ciega y Validación (Data Fetching)
    // ------------------------------------------
    const parche = getParcheById(parcheId!);
    const plan = getPlanById(planId!);
    
    // Si la URL esta mala, o el plan fue borrado, chao.
    if (!parche || !plan || !currentUser) return <div className="empty-state"><h3>Plan no encontrado</h3><Link to={`/parches/${parcheId}`} className="btn-primary">Volver</Link></div>;

    // ------------------------------------------
    // 4. Cálculos Derivados Locales (Business Logic en UI)
    // ------------------------------------------
    
    // 4.1 Permisos
    const myRole = getMemberRole(parche.id, currentUser.id);
    // ¿Tengo permiso para avanzar el estado del plan?
    // Regla 1: Ser Organizador/Mod. Regla 2: Que el estado actual TENGA un estado siguiente válido (no nulo).
    const canTransition = (myRole === 'OWNER' || myRole === 'MODERATOR') && VALID_TRANSITIONS[plan.state] !== null;
    
    // 4.2 Votación
    // Obtenemos si este usuario en específico ya votó por alguna opción
    const userVote = getUserVote(plan.id, currentUser.id);
    
    // Reducimos el array de opciones sumando (`s + o.votesCount`) para sacar el 100% total de votos
    const totalVotes = plan.options.reduce((s, o) => s + o.votesCount, 0);
    
    // 4.3 Asistencia
    const attendanceRecords = getAttendanceByPlan(plan.id);
    const myAttendance = getUserAttendance(plan.id, currentUser.id);

    // ------------------------------------------
    // 5. Utilidades Locales (Helpers)
    // ------------------------------------------
    
    /** Verifica si HOY, AHORITA, estamos dentro de la ventana de tiempo del plan */
    const isInWindow = () => {
        const now = new Date();
        return now >= new Date(plan.dateWindow.start) && now <= new Date(plan.dateWindow.end);
    };

    /** Formateador de Fechas Colombiano pa' que se vea bonito (ej: lun, 24 oct, 14:30) */
    const formatDate = (iso: string) => {
        const d = new Date(iso);
        return d.toLocaleDateString('es-CO', { weekday: 'short', month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' });
    };

    // ------------------------------------------
    // 6. Renderizado JSX
    // ------------------------------------------
    return (
        <div className="plan-detail">
            {/* LINK PARA REGRESAR AL PARCHE */}
            <Link to={`/parches/${parcheId}`} className="back-link">← {parche.name}</Link>

            {/* CABEZAL DEL PLAN (Estado, Título, Descripción) */}
            <div className="plan-detail-header">
                <div className="plan-state-banner">
                    {/* Badge Condicional: Llama a un helper para calcular si el "papelito" es verde, amarillo, gris... */}
                    <Badge variant={planStateBadgeVariant(plan.state)}>
                        {stateLabels[plan.state]}
                    </Badge>
                </div>
                <h1>{plan.title}</h1>
                <p className="plan-detail-desc">{plan.description}</p>
            </div>

            {/* BOTÓN DE MÁQUINA DE ESTADO (Visible solo p/ Admins y si el estado no ha terminado) */}
            {canTransition && (
                <Button onClick={() => transitionPlanState(plan.id)}>
                    <FiArrowRight /> {nextStateLabels[plan.state]}
                </Button>
            )}

            {/* SECCIÓN 1: LAS OPCIONES Y VOTACIONES */}
            <div className="plan-section">
                {/* Título Dinámico: Si la votación está abierta, anímalo a votar */}
                <h2>Opciones{plan.state === 'VOTING_OPEN' && ' — ¡Vota!'}</h2>
                <div className="options-list">
                    {plan.options.map((opt, index) => {
                        // Calcula el porcentaje (Regla de 3). Ojo con dividir por 0 (totalVotes > 0).
                        const pct = totalVotes > 0 ? Math.round((opt.votesCount / totalVotes) * 100) : 0;
                        
                        return (
                            // <OptionCard /> es el sub-componente experto en dibujar 1 sola opción
                            <OptionCard
                                key={opt.id}
                                option={opt}
                                index={index}
                                isVoted={userVote?.optionId === opt.id} // Boolean: ¿Yo voté por esta?
                                isWinner={plan.winningOptionId === opt.id} // Boolean: ¿Esta fue la que ganó al final?
                                isVotable={plan.state === 'VOTING_OPEN'} // Boolean: ¿Los botones deben funcionar?
                                percentage={pct}
                                onVote={(optionId) => castVote(plan.id, optionId)} // Callback
                                formatDate={formatDate} // Pasamos la función de formateo como prop
                            />
                        );
                    })}
                </div>
            </div>

            {/* SECCIÓN 2: ASISTENCIA Y CHECK-IN (Renderizado Condicional de Bloque Entero) */}
            {/* Solo se dibuja si la votación ya se cerró O si el plan ya está completamente programado */}
            {(plan.state === 'SCHEDULED' || plan.state === 'VOTING_CLOSED') && (
                <div className="plan-section">
                    <h2>Asistencia</h2>
                    
                    {/* Panel del Usuario: Mis propios botones de "Voy" / "Llegué" */}
                    <AttendancePanel
                        myAttendance={myAttendance}
                        isScheduled={plan.state === 'SCHEDULED'}
                        isInWindow={isInWindow()} // ¿Ya son horas de hacer check-in físico?
                        onSetAttendance={(status) => setAttendance(plan.id, status)}
                        onCheckIn={() => checkIn(plan.id)}
                    />

                    {/* Lista Pública: Quiénes dijeron que iban */}
                    <div className="attendance-list">
                        <h3>Confirmaciones ({attendanceRecords.length})</h3>
                        {attendanceRecords.map(a => {
                            // Igual que en ParcheDetailPage, cruzamos la data para pintar el Nombre
                            const user = getUserById(a.userId);
                            if (!user) return null;
                            
                            return (
                                <AttendanceRow
                                    key={a.id}
                                    fullName={user.fullName}
                                    status={a.status}
                                    checkedIn={a.checkedIn}
                                />
                            );
                        })}
                        {/* Mensaje de vacío si la lista de attendanceRecords es 0 */}
                        {attendanceRecords.length === 0 && <p className="text-muted">Nadie ha confirmado aún</p>}
                    </div>
                </div>
            )}
        </div>
    );
}
