/**
 * ==========================================
 * ARCHIVO: components/plans/PlanList.tsx
 * ==========================================
 * PROPÓSITO GENERAL:
 * Componente Contenedor. Agarra una lista matemática de Planes `[]` 
 * y escupe una cuadrícula hermosa de Tarjetas.
 * Además, provee amabilidad UX mostrando un mensajito si la lista llega vacía.
 * 
 * CONCEPTOS PEDAGÓGICOS CLAVES:
 * - Return Anticipado (Guard Clause): Si vemos que no hay nada qué mostrar, 
 *   disparamos un "return" adelantado escupiendo el letrero `empty-state`. 
 *   De esa forma evitamos que el código de abajo corra innecesariamente y ensucie la vista.
 * - Iteración Declarativa (.map): Convertimos N planes en N Tarjetas (`PlanCard`).
 */

import type { Plan } from '../../types';
import PlanCard from './PlanCard';

type Props = {
  plans: Plan[];            // Arreglo gigantesco de información de planes
  parcheId: string;         // Necesario para pasárselo masticado a los PlanCard hijos
};

export default function PlanList({ plans, parcheId }: Props) {
  
  // Cláusula de Guardia: ¿Te pasaron un array pelado?
  if (plans.length === 0) {
    // Si sí, córtala acá. Escupe este HTML de consuelo (Empty State).
    return (
      <div className="empty-state">
        <span className="empty-icon">📅</span>
        <h3>No hay planes activos</h3>
        <p>Aún no se ha propuesto ningún plan para este parche.</p>
      </div>
    );
  }

  // Si la guard clause fue evadida (es decir, SI HAY planes compa🔥)...
  return (
    <div className="plans-list">
      {/* 
        Mapea el array: Por cada elemento de datos 'plan',
        bota un componente visual instanciado del molde `PlanCard`
      */}
      {plans.map((plan) => (
        <PlanCard 
          key={plan.id} // Siempre añade keys en los Maps!
          plan={plan} 
          parcheId={parcheId} 
        />
      ))}
    </div>
  );
}