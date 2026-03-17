/**
 * ==========================================
 * ARCHIVO: components/parches/ParcheCard.tsx
 * ==========================================
 * PROPÓSITO GENERAL:
 * Componente Visual (UI). Dibuja un "cuadrito" (tarjeta) que representa un grupo de planes.
 * Contiene el título, la descripción, un color de fondo dinámico y la cantidad de miembros.
 * 
 * CONCEPTOS PEDAGÓGICOS CLAVES:
 * - Componentes como Enlaces: Todo el componente está envuelto en un `<Link />`, 
 *   haciendo que toda la tarjeta sea clickeable para ir al detalle del parche.
 * - Estilos Dinámicos (Inline Styles): Generar un gradiente de color CSS único 
 *   basado en el ID del parche usando charCodeAt() y HSL. ¡Pura matemática visual!
 * - Composición: Este componente importa e integra otros micro-componentes como `<Badge />` y `<FiUsers />`.
 */

import { Link } from 'react-router-dom';
import type { Parche, ParcheRole } from '../../types';
import Badge, { roleBadgeVariant } from '../ui/Badge';
import { FiUsers } from 'react-icons/fi';

// Define la "dieta" estricta de este componente: Qué datos necesita para existir.
type Props = {
  parche: Parche;           // Todo el objeto con info del parche
  userRole: ParcheRole;     // 'OWNER', 'MODERATOR' o 'MEMBER' para saber qué Badge pintarle
};

export default function ParcheCard({ parche, userRole }: Props) {
  return (
    // React Router Dom: Enlace que empuja a la ruta dinámica del parche exacto
    <Link to={`/parches/${parche.id}`} className="parche-card">
      
      {/* 
        HEADER CREATIVO (El cuadrito de color)
        Usamos `style={{}}` para inyectar CSS puro directo al HTML.
        Trucazo: Usamos las letras del ID (UUID) convertidas a números (`charCodeAt`)
        para generar un ángulo y un tono HSL seudoleatorio pero determinista.
        Así, el parche 'A' siempre será del mismo color, sin tener que guardarlo en base de datos.
      */}
      <div
        className="parche-card-cover"
        style={{ 
          background: `linear-gradient(135deg, hsl(${parche.id.charCodeAt(1) * 30}, 70%, 45%), hsl(${parche.id.charCodeAt(1) * 30 + 60}, 80%, 35%))` 
        }}
      />
      
      {/* CUERPO BLANCO (Títulos y Textos) */}
      <div className="parche-card-body">
        <div className="parche-card-header">
          <h3>{parche.name}</h3>
          
          {/* Badge del rol del usuario (Ej: Admin, Moderador) */}
          <Badge variant={roleBadgeVariant(userRole)}>{userRole}</Badge>
        </div>
        
        <p className="parche-card-desc">{parche.description}</p>
      </div>
      
      {/* PIE DE PÁGINA (Estadísticas rápidas) */}
      <div className="parche-card-footer">
        <span className="member-count">
          {/* Ícono de react-icons + Tamaño del arreglo de miembros */}
          <FiUsers /> {parche.members.length} miembros
        </span>
      </div>
    </Link>
  );
}
