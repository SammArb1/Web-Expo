/**
 * ==========================================
 * ARCHIVO: components/ui/StateMessage.tsx
 * ==========================================
 * PROPÓSITO GENERAL:
 * Muestra mensajes bonitos a pantalla completa cuando una lista está vacía, 
 * está cargando, o hubo un error.
 * 
 * CONCEPTOS PEDAGÓGICOS CLAVES:
 * - Diccionarios Ciegos: Usar `icons[type]` para no llenar el código de 
 *   `if (type === 'empty') return '📋'; else if...`
 * - Renderizado Condicional con And Lógico (`&&`): Si `description` existe, dibuja 
 *   la p, sino, no dibujes nada (React ignora los falses, undefineds y nulls).
 */

import Button from './Button';

// Definimos exactito qué le podemos pedir a este componente
type Props = {
  title: string;                                // Título grande obligatorio
  type: 'empty' | 'loading' | 'error';          // Tipo de mensaje para sacar un icono distinto
  description?: string;                         // Texto chiquito opcional abajo
  actionText?: string;                          // Texto de un botón opcional
  onAction?: () => void;                        // ¿Qué hace el botón opcional si lo clickean?
};

export default function StateMessage({ title, type, description, actionText, onAction }: Props) {
  
  // Diccionario: Mapeamos el string `type` a un emoji.
  const icons = {
    empty: '📋',
    loading: '⏳',
    error: '⚠️',
  };

  return (
    <div className="empty-state">
      {/* Busca en el diccionario usando corchetes. Si type="empty", esto imprime 📋 */}
      <span className="empty-icon">{icons[type]}</span>
      
      <h3>{title}</h3>
      
      {/* ¿Description existe y tiene texto? -> Entonces DIBUJA la etiqueta <p> */}
      {description && <p>{description}</p>}
      
      {/* ¿Me pasaste texto pa' un boton AND una función pa' que haga algo? -> Dibujalo */}
      {actionText && onAction && (
        <Button variant="secondary" onClick={onAction}>
          {actionText}
        </Button>
      )}
    </div>
  );
}
