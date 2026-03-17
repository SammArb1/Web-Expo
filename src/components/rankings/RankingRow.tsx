/**
 * ==========================================
 * ARCHIVO: components/rankings/RankingRow.tsx
 * ==========================================
 * PROPÓSITO GENERAL:
 * Dibuja una fila en la tabla de posiciones (Ranking).
 * Muestra el puesto (#1, #2), el avatar, el nombre y los puntajes (Positivo y Negativo).
 * 
 * CONCEPTOS PEDAGÓGICOS CLAVES:
 * - Componente Funcional Puro: Dados los mismos Props (Posición, Nombre, Puntos),
 *   siempre dibujará exactamente el mismo HTML. No tiene efectos secundarios.
 * - Formateo de Texto en Interfaz: Usar el prop numérico `position` e inyectarle
 *   el símbolo `#` directamente en el JSX (`#{position}`).
 */

// Las Props obligan a quien use este componente a pasar TODOS estos datos.
type Props = {
  position: number;           // Ej: 1, 2, 3 (Puesto)
  fullName: string;           // Ej: "Miguel Angel"
  avatarUrl: string;          // Ej: "https://...png" (Actualmente sin uso, preparamos la interfaz para el futuro)
  organizerScore: number;     // Puntos por ir/organizar
  ghostScore: number;         // Puntos por faltar (Fantasmeador)
};

export default function RankingRow({ position, fullName, avatarUrl, organizerScore, ghostScore }: Props) {
  
  // Extraemos iniciales del nombre ("Miguel Angel" -> "MA")
  const initials = fullName.split(' ').map(n => n[0]).join('').slice(0, 2);

  return (
    <div className="ranking-row">
      <span className="rank-pos">#{position}</span>
      
      {/* 
        El Avatar: Por ahora dibujamos solo letras sobre un circulo. 
        Pero el Prop avatarUrl ya está listo por si mañana queremos meter imágenes reales `<img>`. 
      */}
      <div className="member-avatar rank-avatar">{initials}</div>
      
      <span className="rank-name">{fullName}</span>
      
      {/* 
        El CSS es quien se encarga de poner estos números verdes o rojos
        dependiendo si tienen la clase `organizer-score` o `ghost-score`.
      */}
      <span className="rank-score organizer-score">{organizerScore} pts</span>
      <span className="rank-score ghost-score">{ghostScore} 👻</span>
    </div>
  );
}
