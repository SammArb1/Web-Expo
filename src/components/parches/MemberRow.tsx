/**
 * ==========================================
 * ARCHIVO: components/parches/MemberRow.tsx
 * ==========================================
 * PROPÓSITO GENERAL:
 * Muestra a 1 integrante del grupo dentro de una lista de Settings.
 * Permite promoverlo, degradarlo o echarlo (siempre que tú seas el Jefe).
 * 
 * CONCEPTOS PEDAGÓGICOS CLAVES:
 * - Emisión de Eventos Padre-Hijo (Callbacks): Este componente no tiene acceso 
 *   al StoreContext para modificar la base de datos. Pide permisos "prestados"
 *   mediante funciones (`onPromote`, `onRemove`) y si los clickeas, él "le avisa al Padre".
 * - Gating Condicional: Ocultar los botones peligrosos detrás de un "&& canManage".
 */

import type { ParcheRole } from '../../types';
import Badge, { roleBadgeVariant } from '../ui/Badge';
// El botón primitivo no se usó, se usan etiquetas normales tipo <button>, pero se importa FiIcons
// import Button from '../ui/Button'; <-- Innecesario aquí, usar tags directas
import { FiStar, FiShield, FiUser, FiArrowUp, FiArrowDown, FiTrash2 } from 'react-icons/fi';

// Props exhaustivos: ¡Este componente exige muchos datos para funcionar!
type Props = {
  userId: string;
  fullName: string;
  email: string;
  role: ParcheRole;
  isCurrentUser: boolean;               // ¿Esta fila me representa A MÍ mismo?
  canManage: boolean;                   // ¿Yo, el que mira, soy Owner o Mod de este Parche?
  
  // ================= Eventos / Actions =================
  onPromote: (userId: string) => void;  // Inyectado: Qué hacer al dar click pa' subirlo
  onDemote: (userId: string) => void;   // Inyectado: Qué hacer al dar click pa' bajarlo
  onRemove: (userId: string) => void;   // Inyectado: Qué hacer para patearlo
};

export default function MemberRow({ userId, fullName, email, role, isCurrentUser, canManage, onPromote, onDemote, onRemove }: Props) {
  
  // Helper Helper: Función interna parda devolver un icóno chiquito de React Icons
  // basado en su nivel de poder dentro de la secta (el parche).
  const roleIcon = (r: ParcheRole) => {
    if (r === 'OWNER') return <FiStar />;
    if (r === 'MODERATOR') return <FiShield />;
    return <FiUser />; // Si es plebe, un muñequito simple
  };

  // Magia de Strings para el Avatar: "Jose Mario" -> ['J', 'M'] -> "JM"
  const initials = fullName.split(' ').map(n => n[0]).join('').slice(0, 2);

  return (
    <div className="member-row">
      <div className="member-avatar">{initials}</div>
      <div className="member-info">
        <span className="member-name">
          {fullName} 
          {/* Si soy yo, ponte un letrerito verde para que me ubique rápido */}
          {isCurrentUser && <span className="you-badge">(tú)</span>}
        </span>
        <span className="member-email">{email}</span>
      </div>
      
      {/* 
        Reuso de Componente: Nuestro confiable `<Badge />` 
        le inyectamos el Icono (ej: <FiStar />) y al ladito la palabra ("OWNER")
      */}
      <Badge variant={roleBadgeVariant(role)}>
        {roleIcon(role)} {role}
      </Badge>

      {/* 
         Ciberseguridad y Lógica de UI (ACL - Access Control List):
         ¿El que está leyendo tiene permisos de gestión TAMBIEN el objetivo NO es él mismo?
         (Nadie puede autobanearse ni autopromoverse)
      */}
      {canManage && !isCurrentUser && (
        <div className="member-actions">
          
          {/* Si el objetivo es un Miembro básico -> Dibujar Flecha Arriba */}
          {role === 'MEMBER' && (
            <button onClick={() => onPromote(userId)} className="btn-icon" title="Promover a Moderador">
              <FiArrowUp />
            </button>
          )}

          {/* Si el objetivo ya era Moderador -> Dibujar Flecha Abajo */}
          {role === 'MODERATOR' && (
            <button onClick={() => onDemote(userId)} className="btn-icon" title="Degradar a Miembro">
              <FiArrowDown />
            </button>
          )}

          {/* Todo el que tenga permisos `canManage` puede patear gente (basurita) */}
          <button onClick={() => onRemove(userId)} className="btn-icon btn-icon-danger" title="Expulsar">
            <FiTrash2 />
          </button>
        </div>
      )}
    </div>
  );
}
