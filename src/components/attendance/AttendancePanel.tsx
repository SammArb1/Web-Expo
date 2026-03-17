/**
 * ==========================================
 * ARCHIVO: components/attendance/AttendancePanel.tsx
 * ==========================================
 * PROPÓSITO GENERAL:
 * Muestra los botones interactivos para que un usuario diga si va o no a un Plan,
 * y el botón final para hacer "Check-in" (confirmar llegada al sitio).
 * 
 * CONCEPTOS PEDAGÓGICOS CLAVES:
 * - Renderizado de Listas Estáticas: Crear un arreglo quemado `['YES', 'NO', 'MAYBE']`
 *   y hacerle `.map()` para no tener que copiar-pegar el HTML del botón 3 veces.
 * - Clases CSS Dinámicas Complejas: Usar Template Literals (``) para inyectar la variante
 *   (`att-yes`) y el estado activo (`active`) condicionalmente.
 * - Deshabilitar Botones (Disabled States): Lógica de negocio dura metida en el prop `disabled`
 *   (Ej: "Inhabilita el botón si ya hizo check-in O si no estamos en la hora de la fiesta").
 */

import type { Attendance, AttendanceStatus } from '../../types';
import Button from '../ui/Button';
import { FiCheck, FiX, FiHelpCircle } from 'react-icons/fi';

type Props = {
  myAttendance: Attendance | undefined;                  // El registro de asistencia del usuario actual
  isScheduled: boolean;                                  // Boolean indicando si la votación ya acabó
  isInWindow: boolean;                                   // Boolean indicando si la hora/fecha actual encaja con el plan
  onSetAttendance: (status: AttendanceStatus) => void;   // Función inyectada por el Padre para guardar la respuesta
  onCheckIn: () => void;                                 // Función inyectada por el Padre para marcar llegada
};

export default function AttendancePanel({ myAttendance, isScheduled, isInWindow, onSetAttendance, onCheckIn }: Props) {
  return (
    <div className="attendance-actions-panel">
      <h3>Tu asistencia</h3>
      <div className="attendance-actions">
        {/* Truco: Forzamos el tipado a AttendanceStatus[] para que TS no chille con los strings */}
        {(['YES', 'NO', 'MAYBE'] as AttendanceStatus[]).map(status => {
          
          // Diccionarios Locales
          const icons = { YES: <FiCheck />, NO: <FiX />, MAYBE: <FiHelpCircle /> };
          const labels = { YES: 'Sí voy', NO: 'No voy', MAYBE: 'Tal vez' };
          
          // ¿El status de este botón coincide con lo que el usuario guardó en la base de datos?
          const isActive = myAttendance?.status === status;
          
          return (
            <button
              key={status} // React requiere una key única al hacer `.map()`
              onClick={() => onSetAttendance(status)}
              // Inyecta `att-yes` / `att-no` para los colores. E inyecta `active` si es la opción elegida.
              className={`btn-attendance att-${status.toLowerCase()} ${isActive ? 'active' : ''}`}
            >
              {icons[status]} {labels[status]}
            </button>
          );
        })}
      </div>

      {/* Botón de Check-In Físico (Solo se dibuja si el plan está PROGRAMADO) */}
      {isScheduled && (
        <button
          onClick={onCheckIn}
          // Clases Dinámicas: Añade `checked` (verde) si ya lo hizo.
          className={`btn-checkin ${myAttendance?.checkedIn ? 'checked' : ''}`}
          // Bloqueo de Botón: Bloquéalo si ya lo hizo (pa' no hacer spam) O si es muy temprano/tarde
          disabled={myAttendance?.checkedIn || !isInWindow}
        >
          {/* Lógica Ternaria Anidada para el Texto del Botón */}
          {myAttendance?.checkedIn
            ? '✅ Check-in realizado'
            : isInWindow
              ? '📍 Hacer Check-in' // Si no lo he hecho, y estamos en hora
              : '⏳ Check-in no disponible aún'}  {/* Si no lo he hecho, pero es muy temprano */}
        </button>
      )}
    </div>
  );
}
