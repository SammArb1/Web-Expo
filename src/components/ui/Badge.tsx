/**
 * ==========================================
 * ARCHIVO: components/ui/Badge.tsx
 * ==========================================
 * PROPÓSITO GENERAL:
 * Componente Reutilizable (UI Kit). Dibuja una pequeña "pastillita" (Badge) de color.
 * Se usa para mostrar estados ("Programado", "Borrador") o roles ("Owner", "Member").
 * 
 * CONCEPTOS PEDAGÓGICOS CLAVES:
 * - Componentes como Funciones Puras: Recibe `Props` y escupe un `<span>` con texto. Nada más.
 * - Variantes de Estilo (Styling Variants): Un diccionario de CSS classes que se selecciona
 *   pasándole un prop (Ej: `<Badge variant="danger">`), en vez de quemar `style={{color: red}}`.
 * - Helpers de Traducción: Funciones externas (`planStateBadgeVariant`) que conectan
 *   la Lógica de Negocio (PlanState) con las capacidades de la UI (Badge Variants).
 */

import type { PlanState, ParcheRole } from '../../types';

// El contrato de componentes UI puros: Solo pido el texto interno y qué color quiero.
type Props = {
  children: React.ReactNode; // ReactNode permite inyectar Strings, Emojis o incluso otros componentes adentro.
  variant?: 'success' | 'danger' | 'neutral' | 'warning' | 'info'; // Literal Types. Valores quemados válidos.
};

export default function Badge({ children, variant = 'neutral' }: Props) {
  const base = 'badge';
  
  // Diccionario interno: Mapeamos el string del prop a una clase CSS real de index.css
  const variants = {
    success: 'badge-success', // Verde
    danger: 'badge-danger',   // Rojo
    neutral: 'badge-neutral', // Gris
    warning: 'badge-warning', // Naranja/Amarillo
    info: 'badge-info',       // Azul
  };

  // Interpolación de strings (`${v1} ${v2}`) p/ inyectar las 2 clases CSS: base + variante
  return <span className={`${base} ${variants[variant]}`}>{children}</span>;
}

// ------------------------------------------
// HELPERS (Adaptadores)
// ------------------------------------------

/**
 * Helper para convertir un "Estado Técnico" (PlanState) 
 * en un color visual de la UI (Props['variant']).
 * Aisla la lógica para que el componente PlanDetailPage no se llene de ifs tontos.
 */
export function planStateBadgeVariant(state: PlanState): Props['variant'] {
  const map: Record<PlanState, Props['variant']> = {
    DRAFT: 'neutral',
    VOTING_OPEN: 'success',
    VOTING_CLOSED: 'warning',
    SCHEDULED: 'info',
  };
  return map[state];
}

/**
 * Lo mismo del anterior, pero mapea Roles de Usuario a Colores.
 */
export function roleBadgeVariant(role: ParcheRole): Props['variant'] {
  const map: Record<ParcheRole, Props['variant']> = {
    OWNER: 'warning',      // Owner = Naranja (Peligro/Poder)
    MODERATOR: 'info',     // Mod = Azul (Staff)
    MEMBER: 'neutral',     // Member = Gris (Plebe paila)
  };
  return map[role];
}
