/**
 * ==========================================
 * ARCHIVO: components/attendance/AttendanceRow.tsx
 * ==========================================
 * PROPÓSITO GENERAL:
 * Componente "Tonto" (Dumb Component) que simplemente dibuja
 * una fila bonita con el nombre del usuario y si va a ir o no al plan.
 * 
 * CONCEPTOS PEDAGÓGICOS CLAVES:
 * - Componente Tonto / Presentacional: No tiene estado (`useState`) ni lee 
 *   el contexto global (`useStore`). Todo lo que necesita para existir 
 *   se lo pasan masticadito por las propiedades (`Props`). Esto lo hace sumamente reutilizable.
 * - Data Derivada (String Manipulation): Partir un nombre (`split`) para extraer las primeras letras.
 */

import type { AttendanceStatus } from '../../types';

// Contrato de datos puros que pide el componente para funcionar
type Props = {
  fullName: string;                // "Juan Perez"
  status: AttendanceStatus;        // "YES", "NO" o "MAYBE"
  checkedIn: boolean;              // ¿Ya llegó al sitio o no?
};

export default function AttendanceRow({ fullName, status, checkedIn }: Props) {
  
  // Magia de strings JS:
  // 1. "Juan Perez".split(' ') -> ['Juan', 'Perez']
  // 2. .map(n => n[0])         -> ['J', 'P']
  // 3. .join('')               -> "JP"
  // 4. .slice(0, 2)            -> "JP" (Por si alguien tiene 4 nombres, cortamos de más).
  const initials = fullName.split(' ').map(n => n[0]).join('').slice(0, 2);
  
  // Minidiccionario local para mapear estado a Emoji de UI
  const statusEmoji = { YES: '✅', NO: '❌', MAYBE: '🤔' };

  return (
    <div className="attendance-row">
      <div className="member-avatar">{initials}</div>
      <span className="attendance-name">{fullName}</span>
      <span className="attendance-status">{statusEmoji[status]} {status}</span>
      
      {/* Etiqueta Condicional: Solo se dibuja si el prop checkedIn es True */}
      {checkedIn && <span className="checkin-badge">📍 Check-in</span>}
    </div>
  );
}
