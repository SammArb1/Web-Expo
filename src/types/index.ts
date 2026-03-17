/**
 * ==========================================
 * ARCHIVO: types/index.ts
 * ==========================================
 * PROPÓSITO GENERAL:
 * Este archivo centraliza todas las definiciones de tipos (Types) e interfaces 
 * (Interfaces) de TypeScript usadas en el proyecto. 
 * 
 * CONTEXTO DE USO:
 * Al definir las "formas" de los objetos aquí, aseguramos que en cualquier parte
 * de la aplicación (componentes, store, servicios) se respete la misma estructura
 * de datos. Esto previene errores comunes como acceder a propiedades que no existen.
 * 
 * CONCEPTOS PEDAGÓGICOS CLAVES:
 * - `type`: Sirve para crear alias de tipos, útil para listas de valores permitidos (Unions).
 * - `interface`: Define la estructura (contrato) que debe cumplir un objeto.
 */

// ==========================================
// 1. TIPOS BÁSICOS (LITERAL TYPES)
// ==========================================

/**
 * Tipo: ParcheRole
 * Define los roles posibles que puede tener un usuario dentro de un grupo ("parche").
 * - 'OWNER': El creador y administrador principal.
 * - 'MODERATOR': Un administrador con permisos medios.
 * - 'MEMBER': Un usuario normal del grupo.
 * Si se intenta asignar otro valor distinto a estos 3, TypeScript lanzará un error.
 */
export type ParcheRole = 'OWNER' | 'MODERATOR' | 'MEMBER';

/**
 * Tipo: PlanState
 * Representa la máquina de estados por la que pasa un plan/evento.
 * - 'DRAFT': Borrador, aún no se puede votar.
 * - 'VOTING_OPEN': Los usuarios pueden votar por opciones (lugar/fecha).
 * - 'VOTING_CLOSED': Ya no se aceptan más votos.
 * - 'SCHEDULED': El evento tiene lugar, fecha ganadora y está programado.
 */
export type PlanState = 'DRAFT' | 'VOTING_OPEN' | 'VOTING_CLOSED' | 'SCHEDULED';

/**
 * Tipo: AttendanceStatus
 * Determina el estado de confirmación de asistencia de un usuario a un plan programado.
 */
export type AttendanceStatus = 'YES' | 'NO' | 'MAYBE';

// ==========================================
// 2. INTERFACES DEL MODELO DE DATOS
// ==========================================

/**
 * Interfaz: User
 * Estructura de un usuario registrado en el sistema.
 * @property id - Identificador único del usuario.
 * @property fullName - Nombre completo para mostrar en pantalla.
 * @property email - Correo electrónico, usado para login.
 * @property major - Carrera o profesión del usuario.
 * @property avatarUrl - URL de la imagen de perfil.
 * @property password - Contraseña (En una app real, esto NO debería enviarse nunca al cliente frontend, solo existir en el backend).
 */
export interface User {
  id: string;
  fullName: string;
  email: string;
  major: string;
  avatarUrl: string;
  password: string;
}

/**
 * Interfaz: ParcheMember
 * Relaciona a un usuario con un parche específico e indica su rol.
 * Es una "tabla intermedia" conceptual.
 */
export interface ParcheMember {
  userId: string;
  role: ParcheRole;
}

/**
 * Interfaz: Parche
 * Representa un grupo de amigos o colectivo (un "Parche").
 * @property id - Identificador único del parche.
 * @property name - Nombre del grupo.
 * @property description - De qué trata el grupo.
 * @property coverUrl - URL de la imagen de portada del grupo.
 * @property inviteCode - Código único para que otros se unan.
 * @property members - Arreglo de miembros pertenecientes al parche.
 * @property createdAt - Fecha de creación en formato string (ISO 8601 recomendado).
 */
export interface Parche {
  id: string;
  name: string;
  description: string;
  coverUrl: string;
  inviteCode: string;
  members: ParcheMember[];
  createdAt: string;
}

/**
 * Interfaz: PlanOption
 * Representa una de las opciones que los usuarios pueden votar dentro de un Plan.
 * Por ejemplo: "Ir a cine el Viernes a las 8pm".
 */
export interface PlanOption {
  id: string;
  place: string;  // Lugar propuesto
  time: string;   // Hora propuesta
  votesCount: number; // Cantidad actual de votos
}

/**
 * Interfaz: Plan
 * Representa un evento o salida propuesta dentro de un Parche.
 * @property parcheId - ID del grupo al que pertenece este plan.
 * @property dateWindow - Rango de fechas propuestas para el evento.
 * @property options - Lista de opciones (lugar/hora) a votar.
 * @property state - Estado actual del plan (borrador, en votación, programado).
 * @property winningOptionId - ID de la opción que ganó la votación (null si aún no hay ganador).
 */
export interface Plan {
  id: string;
  parcheId: string;
  title: string;
  description: string;
  dateWindow: { start: string; end: string };
  options: PlanOption[];
  state: PlanState;
  winningOptionId: string | null;
  createdBy: string;
  createdAt: string;
}

/**
 * Interfaz: Vote
 * Representa el voto de un usuario específico por una opción específica de un plan.
 */
export interface Vote {
  id: string;
  planId: string;
  userId: string;
  optionId: string;
}

/**
 * Interfaz: Attendance
 * Representa la asistencia confirmada de un usuario a un Plan que ya está estado SCHEDULED.
 * @property status - Si el usuario va o no va.
 * @property checkedIn - Si el usuario realmente asistió el día del evento.
 */
export interface Attendance {
  id: string;
  planId: string;
  userId: string;
  status: AttendanceStatus;
  checkedIn: boolean;
}

// ==========================================
// 3. INTERFACES DE LÓGICA DE NEGOCIO (RANKING)
// ==========================================

/**
 * Interfaz: UserRanking
 * Estructura de datos utilizada para la tabla de posiciones o gamificación.
 * @property organizerScore - Puntos ganados por organizar y crear planes exitosos.
 * @property ghostScore - Puntos (o penalizaciones) por decir que sí iba y no asistir ("fantasmeos").
 */
export interface UserRanking {
  userId: string;
  fullName: string;
  avatarUrl: string;
  organizerScore: number;
  ghostScore: number;
}

// ==========================================
// 4. CONSTANTES Y CONFIGURACIONES
// ==========================================

/**
 * Constante: VALID_TRANSITIONS
 * Define las transiciones de estado válidas para un Plan.
 * Esto actúa como una "Máquina de Estados Finita" (FSM).
 * 
 * ¿CÓMO FUNCIONA?
 * Es un diccionario (objeto literal) donde la llave es el estado actual,
 * y el valor es el ÚNICO estado siguiente permitido.
 * Ejemplo: Si está en 'DRAFT', solo puede pasar a 'VOTING_OPEN'.
 * Si es 'SCHEDULED', su estado siguiente es `null` (es un estado final).
 * 
 * ¿QUÉ TIPO ES? `Record<PlanState, PlanState | null>`
 * Esto asegura que todas las llaves posibles de `PlanState` existan en este objeto,
 * obligándonos a cubrir todos los casos.
 */
export const VALID_TRANSITIONS: Record<PlanState, PlanState | null> = {
  DRAFT: 'VOTING_OPEN',
  VOTING_OPEN: 'VOTING_CLOSED',
  VOTING_CLOSED: 'SCHEDULED',
  SCHEDULED: null,
};
