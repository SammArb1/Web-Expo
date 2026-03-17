/**
 * ==========================================
 * ARCHIVO: components/ui/Button.tsx
 * ==========================================
 * PROPÓSITO GENERAL:
 * Componente Reutilizable (UI Kit) pilar de la App.
 * Estandariza CÓMO se ven y comportan todos los botones clickeables.
 * 
 * CONCEPTOS PEDAGÓGICOS CLAVES:
 * - Atomic Design (Diseño Atómico): Abstraer tags HTML nativos (`<button>`)
 *   en Componentes de React para garantizar consistencia en toda la red a un solo punto.
 * - Destructuración con Valores por Defecto: `{ disabled = false }` 
 *   Si nadie pasa el prop "disabled", se asume `false` en vez de explotar por `undefined`.
 */

type Props = {
  children: React.ReactNode; // El texto o Icono (<FiIcon />) en el interior
  onClick?: () => void;      // Función Opcional (?) a ejecutar al hacer clic
  disabled?: boolean;        // ¿Bloquear el botón gris pa que no hagan click?
  variant?: 'primary' | 'secondary' | 'danger'; // Catálogo de disfraces soportados
  type?: 'button' | 'submit'; // En HTML 'submit' es pa los Formularios Web
};

export default function Button({
  // Desempacando la Caja de Regalos (Props Destructuring)
  children,
  onClick,
  disabled = false,      // "Si no lo pides bloqueado, asumo que sí quieres clickear"
  variant = 'primary',   // "Si no pides color, te doy el Rojo corporativo"
  type = 'button',       // "Por defecto, soy nomás un botón normalito, noSubmit"
}: Props) {
  
  // Clase base que tiene el Padding (bordes) y Fonts (texto)
  const base = 'btn';
  
  // Diccionario del Catalog de Disfraces de Color (css)
  const variants = {
    primary: 'btn-primary',
    secondary: 'btn-secondary',
    danger: 'btn-danger',
  };

  return (
    // Se "re-pasan" los props nativos de React al primitivo DOM HTML <button>
    <button
      type={type}
      className={`${base} ${variants[variant]}`} // ej: "btn btn-primary"
      onClick={onClick}
      disabled={disabled} // Esto hace que React lance el `disabled` real a HTML y lo pinte gris/inutilizable
    >
      {/* El contenido interino empaquetado */}
      {children}
    </button>
  );
}
