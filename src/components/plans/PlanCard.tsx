/**
 * ==========================================
 * ARCHIVO: components/plans/PlanCard.tsx
 * ==========================================
 * PROPÓSITO GENERAL:
 * Dibuja un cuadrado en la lista de actividades pendientes de un Parche.
 * Al hacerle click, te lleva al Detalle completo del Plan.
 * 
 * CONCEPTOS PEDAGÓGICOS CLAVES:
 * - Renderizado en Módulos. Reusa componentes probados (como `Badge`).
 * - `.reduce()`: Una función de arreglos de Javascript para agarrar todos
 *   los elementos (Opciones) e ir "sumando" sus votos en un acumulador total.
 */

import { Link } from 'react-router-dom';
import type { Plan, PlanState } from '../../types';
import Badge, { planStateBadgeVariant } from '../ui/Badge';

type Props = {
  plan: Plan;             // La bolsa con todos los datos del plan (Opciones, fechas)
  parcheId: string;       // El UUID del parche papá. Útil para poder ensamblar el link exacto
};

// Diccionario de Traducciones: Convierte strings en mayúscula del servidor
// a texto amigable para seres humanos que hablan español.
const stateLabels: Record<PlanState, string> = {
  DRAFT: '📝 Borrador',
  VOTING_OPEN: '🗳️ Votación abierta',
  VOTING_CLOSED: '🔒 Votación cerrada',
  SCHEDULED: '📅 Programado',
};

export default function PlanCard({ plan, parcheId }: Props) {
  
  // Data Derivada: Array.reduce(funciónAcumuladora, valorInicialCero).
  // "Quiero iterar todas las opciones del plan e ir sumando en la libreta 's'
  // los votos (votesCount) de la opción o".
  const totalVotes = plan.options.reduce((s, o) => s + o.votesCount, 0);

  return (
    // Componente <Link> hace un href súper poderoso para navegar sin refrescar (SPA)
    <Link to={`/parches/${parcheId}/plans/${plan.id}`} className="plan-card">
      <div className="plan-card-state">
        
        {/*
           Reuso Extremo: `stateLabels` chupa el string para poner '📝 Borrador',
           y `planStateBadgeVariant` chupa el string para inyectarle Prop 'neutral' al CSS de Badge.
        */}
        <Badge variant={planStateBadgeVariant(plan.state)}>
          {stateLabels[plan.state]}
        </Badge>
      </div>
      
      <h3>{plan.title}</h3>
      <p className="plan-desc">{plan.description}</p>
      
      <div className="plan-card-meta">
        <span>{plan.options.length} opciones</span>
        <span>{totalVotes} votos</span>
      </div>
    </Link>
  );
}
