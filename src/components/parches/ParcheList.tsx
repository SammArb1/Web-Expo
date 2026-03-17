/**
 * ==========================================
 * ARCHIVO: components/parches/ParcheList.tsx
 * ==========================================
 * PROPÓSITO GENERAL:
 * Componente "Iterador" o Contenedor. Agarra una lista cruda de datos (arrays)
 * y la transforma en una lista visual de Componentes (`<ParcheCard />`).
 * 
 * CONCEPTOS PEDAGÓGICOS CLAVES:
 * - Ciclos Vistos en UI: El método `.map()` es el equivalente moderno del `for()` loop 
 *   para inyectar múltiples componentes al DOM.
 * - Keys de React (`key={p.id}`): Regla de oro al hacer `.map()`, cada hijo necesita un 
 *   ID único para que el motor de React (Virtual DOM) sepa quién es quién si algo borra o mueve una tarjeta.
 * - Cruce de Datos (Data Join): Buscar el rol específico del usuario logueado 
 *   dentro de la lista de miembros de cada parche *al vuelo*.
 */

import type { Parche, ParcheRole } from '../../types';
import ParcheCard from './ParcheCard';

type Props = {
  parches: Parche[];        // Un arreglo inmenso con todos los parches que existen
  currentUserId: string;    // El ID pelado del usuario actual que está navegando
};

export default function ParcheList({ parches, currentUserId }: Props) {
  return (
    <section className="parches-grid">
      {/* 
        El poder de React: Convertir Datos -> UI
        Recorremos cada Parche "p" del arreglo...
      */}
      {parches.map((p) => {
        
        // Operación "JOIN" manual (Pesada a gran escala, pero útil aquí):
        // Búscame en el parche al miembro cuyo ID sea igual a mi propio ID.
        const member = p.members.find(m => m.userId === currentUserId);
        
        // Operador Nullish Coalescing (??):
        // Si no me encontraste (miembro es undefined), asume que soy un 'MEMBER' razo.
        const role: ParcheRole = member?.role ?? 'MEMBER';
        
        return (
          // Transformamos 1 objeto de datos 'Parche' -> 1 Tarjeta visual <ParcheCard />
          <ParcheCard 
            key={p.id} // 🚨 INDISPENSABLE PARA RENDIMIENTO REACT
            parche={p} 
            userRole={role} 
          />
        );
      })}
    </section>
  );
}
