/**
 * ==========================================
 * ARCHIVO: components/plans/OptionCard.tsx
 * ==========================================
 * PROPÓSITO GENERAL:
 * Muestra 1 sola opción de Lugar/Hora dentro de una votación.
 * Maneja el clic (para votar), pinta barras de progreso visuales y medallas si gana.
 * 
 * CONCEPTOS PEDAGÓGICOS CLAVES:
 * - Funciones como Props (`onVote`, `formatDate`): El padre (PlanDetailPage) sabe cómo 
 *   formatear fechas y cómo guardar votos en la BD. Este hijo *no sabe nada*, 
 *   simplemente recibe las herramientas por Props y las ejecuta cuando hacen click.
 * - String Templates (`...`): Inyectar múltiples clases condicionales dependiendo
 *   del boolean isVoted, isWinner, etc.
 * - Estilos Inline Dinámicos (`style={{width}}`): Pintar una barrita de progreso
 *   inyectando el CSS `width: 45%` usando la variable `percentage`.
 */

import type { PlanOption } from '../../types';
import { FiMapPin, FiClock, FiCheck, FiAward } from 'react-icons/fi';

// Define todas las piezas de información que este componente requiere
// Es un componente muy "Tonto" (Presentacional), todo el cerebro lo mastica el Padre.
type Props = {
  option: PlanOption;                   // Datos duros de esta opción (Lugar, Hora, UUID)
  index: number;                        // Posición en la lista (Útil para debugeo o colores, aunque aquí no se usa)
  isVoted: boolean;                     // ¿Ya hiciste clic en esta tú mismo?
  isWinner: boolean;                    // ¿El jefe ya dijo que esta es la opción ganadora definitiva?
  isVotable: boolean;                   // ¿Están permitidos los clics todavía?
  percentage: number;                   // 0 a 100 para dibujar la barrita morada
  onVote: (optionId: string) => void;   // Función Externa: "Mamá, me clickearon, toma mi ID"
  formatDate: (iso: string) => string;  // Función Externa: "Mamá, conviérteme este 2024-10-.. en 'Lun 24 Oct'"
};

export default function OptionCard({ option, index, isVoted, isWinner, isVotable, percentage, onVote, formatDate }: Props) {
  return (
    <div
      // Magia de Clases Condicionales: Pega etiquetas separadas por espacios.
      // Ej: "option-card voted winner" o solo "option-card " 
      className={`option-card ${isVoted ? 'voted' : ''} ${isWinner ? 'winner' : ''} ${isVotable ? 'votable' : ''}`}
      
      // Si el botón NO es votable, la primera parte (isVotable) evalúa Falso
      // y la ejecución del And (&&) se aborta, evitando que se dispare onVote.
      onClick={() => isVotable && onVote(option.id)}
    >
      
      {/* Etiqueta Especial: Solo se dibuja en la opción coronada por el dueño */}
      {isWinner && <span className="winner-badge"><FiAward /> Ganadora</span>}
      
      <div className="option-info">
        <span className="option-place"><FiMapPin /> {option.place}</span>
        {/* Aquí consumimos la función formateadora inyectada por el Padre */}
        <span className="option-time"><FiClock /> {formatDate(option.time)}</span>
      </div>
      
      {/* SECCIÓN BARRA DE PROGRESO */}
      <div className="option-votes">
        <div className="vote-bar-track"> {/* La pista gris de fondo */}
          {/* El relleno de color morado. Aquí conectamos Datos Numéricos (percentage) con la Interfaz (CSS width) */}
          <div className="vote-bar-fill" style={{ width: `${percentage}%` }} />
        </div>
        
        <span className="vote-count">
          {/* Lógica de gramática: Imprime 'voto' si es 1, o 'votoS' si no. Y luego pega el (45%) */}
          {option.votesCount} voto{option.votesCount !== 1 ? 's' : ''} ({percentage}%)
        </span>
      </div>
      
      {/* SECCIÓN DE FEEDBACK INFERIOR (Solo mostrar botones/texto si seguimos en Votaciones) */}
      {isVotable && (
        <div className="vote-action">
          {isVoted
            ? <span className="voted-label"><FiCheck /> Tu voto</span>
            : <span className="vote-label">Votar</span>
          }
        </div>
      )}
    </div>
  );
}
