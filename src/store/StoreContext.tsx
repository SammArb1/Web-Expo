/**
 * ==========================================
 * ARCHIVO: store/StoreContext.tsx
 * ==========================================
 * PROPÓSITO GENERAL:
 * Este archivo implementa un manejador de estado global utilizando la "Context API" de React.
 * Permite que cualquier componente en la aplicación acceda y modifique datos (usuarios, parches, planes)
 * sin tener que pasar "props" manualmente nivel por nivel (evita el "prop drilling").
 * 
 * CONTEXTO DE USO:
 * Al carecer de un backend real, este Context simula una base de datos.
 * Toda la información vive en la memoria de React (estados locales via `useState`) 
 * y se sincroniza con el `localStorage` del navegador para que no se pierda al recargar la página.
 */

// Importaciones genéricas de React necesarias
import { createContext, useContext, useState, useCallback, useEffect, type ReactNode } from 'react';
// Importaciones de tipos de datos definidos del modelo
import type { User, Parche, Plan, Vote, Attendance, ParcheRole, PlanState, AttendanceStatus, UserRanking, ParcheMember } from '../types';
import { VALID_TRANSITIONS } from '../types';
// Importación de datos semilla (Mock Data) para hidratar el estado la primera vez
import { seedUsers, seedParches, seedPlans, seedVotes, seedAttendances } from '../data/seed';


/**
 * Función utilitaria: genId
 * Genera un string aleatorio alfanumérico corto para usar como identificador único (ID).
 * Qué pasaría si se omite: No podríamos crear nuevos registros únicos (planes, parches, votos).
 */
const genId = () => Math.random().toString(36).slice(2, 10);

/**
 * Función utilitaria: loadOrSeed
 * Intenta cargar datos del LocalStorage. Si no están, usa datos "Seed" por defecto.
 * @param key Llave de almacenamiento en localStorage
 * @param seed Información base a retornar si no hay nada guardado
 * @returns El arreglo final a utilizar
 */
function loadOrSeed<T>(key: string, seed: T[]): T[] {
    const raw = localStorage.getItem(key);
    if (raw) return JSON.parse(raw); // Convierte string a JSON real
    localStorage.setItem(key, JSON.stringify(seed));
    return [...seed]; // Devuelve copia de la data inicial
}


/**
 * Interfaz fundamental del contexto.
 * Dicta todas las variables (estados) y funciones (acciones) que los componentes
 * hijos pueden invocar cuando usen `const store = useStore()`.
 */
interface StoreContextType {
    // Auth
    currentUser: User | null;
    login: (email: string, password: string) => boolean;
    register: (data: Omit<User, 'id'>) => boolean;
    logout: () => void;
    updateProfile: (data: Partial<User>) => void;

    // Users
    users: User[];
    getUserById: (id: string) => User | undefined;

    // Parches
    parches: Parche[];
    createParche: (name: string, description: string, coverUrl: string) => Parche;
    joinParche: (code: string) => boolean;
    leaveParche: (parcheId: string) => void;
    getParcheById: (id: string) => Parche | undefined;
    getMemberRole: (parcheId: string, userId: string) => ParcheRole | null;
    setMemberRole: (parcheId: string, targetUserId: string, role: ParcheRole) => boolean;
    removeMember: (parcheId: string, targetUserId: string) => boolean;

    // Plans
    plans: Plan[];
    createPlan: (parcheId: string, title: string, description: string, dateWindow: { start: string; end: string }, options: { place: string; time: string }[]) => Plan;
    getPlansByParche: (parcheId: string) => Plan[];
    getPlanById: (id: string) => Plan | undefined;
    transitionPlanState: (planId: string) => boolean;

    // Votes
    votes: Vote[];
    castVote: (planId: string, optionId: string) => boolean;
    getUserVote: (planId: string, userId: string) => Vote | undefined;
    getVotesByPlan: (planId: string) => Vote[];

    // Attendance
    attendances: Attendance[];
    setAttendance: (planId: string, status: AttendanceStatus) => void;
    checkIn: (planId: string) => void;
    getAttendanceByPlan: (planId: string) => Attendance[];
    getUserAttendance: (planId: string, userId: string) => Attendance | undefined;

    // Rankings
    getRankings: (parcheId: string) => UserRanking[];
}

/**
 * Creación del contexto de React. Se inicializa en null antes de arrancar.
 */
const StoreContext = createContext<StoreContextType | null>(null);

/**
 * Custom Hook: useStore
 * Envuelve el useContext clásico. Si algún componente intenta usar el estado
 * sin estar envuelto por el StoreProvider, lanzará este error seguro.
 */
export function useStore(): StoreContextType {
    const ctx = useContext(StoreContext);
    if (!ctx) throw new Error('useStore must be used within StoreProvider');
    return ctx;
}


/**
 * El Componente Proveedor. Envolverá toda la App.
 * Aquí viven los estados reales (`useState`) y las funciones reales.
 */
export function StoreProvider({ children }: { children: ReactNode }) {
    // ------------------------------------------
    // 1. Estados Iniciales
    // Se inicializan usando el callback de useState (() => ...) para "Lazy Initialization".
    // Esto asegura que localStorage solo se consulte la primera vez que inicia la app.
    // ------------------------------------------
    const [users, setUsers] = useState<User[]>(() => loadOrSeed('pp_users', seedUsers));
    const [parches, setParches] = useState<Parche[]>(() => loadOrSeed('pp_parches', seedParches));
    const [plans, setPlans] = useState<Plan[]>(() => loadOrSeed('pp_plans', seedPlans));
    const [votes, setVotes] = useState<Vote[]>(() => loadOrSeed('pp_votes', seedVotes));
    const [attendances, setAttendances] = useState<Attendance[]>(() => loadOrSeed('pp_attendances', seedAttendances));
    
    // Sesión activa del usuario actual
    const [currentUser, setCurrentUser] = useState<User | null>(() => {
        const raw = localStorage.getItem('pp_currentUser');
        return raw ? JSON.parse(raw) : null;
    });

    // ------------------------------------------
    // 2. Persistencia Automática
    // Cada vez que un arreglo (ej: plans) cambie, el useEffect se dispara y lo guarda
    // en localStorage (disco duro del navegador).
    // ------------------------------------------
    useEffect(() => { localStorage.setItem('pp_users', JSON.stringify(users)); }, [users]);
    useEffect(() => { localStorage.setItem('pp_parches', JSON.stringify(parches)); }, [parches]);
    useEffect(() => { localStorage.setItem('pp_plans', JSON.stringify(plans)); }, [plans]);
    useEffect(() => { localStorage.setItem('pp_votes', JSON.stringify(votes)); }, [votes]);
    useEffect(() => { localStorage.setItem('pp_attendances', JSON.stringify(attendances)); }, [attendances]);
    
    // Lógica especial para guardar/eliminar localStorage en login/logout
    useEffect(() => {
        if (currentUser) localStorage.setItem('pp_currentUser', JSON.stringify(currentUser));
        else localStorage.removeItem('pp_currentUser');
    }, [currentUser]);


    // ------------------------------------------
    // 3. Métodos: Autenticación
    // Se usa `useCallback` para memorizarlos y evitar infinitos renders en subcomponentes.
    // ------------------------------------------
    
    /** Intenta encontrar usuario por email y password. Si existe, lo pone en estado ACTIVO y retorna `true`. */
    const login = useCallback((email: string, password: string): boolean => {
        const user = users.find(u => u.email === email && u.password === password);
        if (user) { setCurrentUser(user); return true; }
        return false;
    }, [users]);

    /** Crea el objeto User añadiendo el ID, y lo inyecta al arreglo global. */
    const register = useCallback((data: Omit<User, 'id'>): boolean => {
        // Valida que el email no esté repetido
        if (users.find(u => u.email === data.email)) return false;
        const newUser: User = { ...data, id: genId() }; // Agregamos un id generado
        setUsers(prev => [...prev, newUser]);
        setCurrentUser(newUser); // Inicia sesión de una
        return true;
    }, [users]);

    const logout = useCallback(() => setCurrentUser(null), []);

    /** Permite editar un usuario ya registrado combinando atributos de data usando destructuración (...data) */
    const updateProfile = useCallback((data: Partial<User>) => {
        if (!currentUser) return;
        const updated = { ...currentUser, ...data };
        setCurrentUser(updated);
        setUsers(prev => prev.map(u => u.id === currentUser.id ? updated : u));
    }, [currentUser]);

    const getUserById = useCallback((id: string) => users.find(u => u.id === id), [users]);


    // ------------------------------------------
    // 4. Métodos: Parches
    // ------------------------------------------

    /** Crea un Parche y asume automáticamente a su creador (usuario activo) como Dueño "OWNER" */
    const createParche = useCallback((name: string, description: string, coverUrl: string): Parche => {
        const parche: Parche = {
            id: genId(),
            name,
            description,
            coverUrl,
            inviteCode: genId().toUpperCase().slice(0, 6), // Código 'K5O8A1' visible a los usuarios
            members: [{ userId: currentUser!.id, role: 'OWNER' }], // Usamos ! para sobrepasar la verificación de TypeScript
            createdAt: new Date().toISOString(),
        };
        setParches(prev => [...prev, parche]);
        return parche;
    }, [currentUser]);

    /** Permite mediante el código de 6 letras, añadir un usuario a la lista de Miembros de un parche existente. */
    const joinParche = useCallback((code: string): boolean => {
        if (!currentUser) return false;
        const parche = parches.find(p => p.inviteCode === code); // Buscar por código
        if (!parche) return false;
        if (parche.members.some(m => m.userId === currentUser.id)) return false; // Ya es miembro, no se una
        
        // Copiamos el parche, pero inyectamos un arreglo nuevo a members añadiendo el currentUser como MEMBER
        const updated = { ...parche, members: [...parche.members, { userId: currentUser.id, role: 'MEMBER' as ParcheRole }] };
        setParches(prev => prev.map(p => p.id === parche.id ? updated : p));
        return true;
    }, [currentUser, parches]);

    const leaveParche = useCallback((parcheId: string) => {
        if (!currentUser) return;
        // Filtra al usuario de la lista de miembros usando la función filter de los Arreglos de JavaScript
        setParches(prev => prev.map(p => p.id === parcheId ? { ...p, members: p.members.filter(m => m.userId !== currentUser.id) } : p));
    }, [currentUser]);

    const getParcheById = useCallback((id: string) => parches.find(p => p.id === id), [parches]);

    const getMemberRole = useCallback((parcheId: string, userId: string): ParcheRole | null => {
        const parche = parches.find(p => p.id === parcheId);
        if (!parche) return null;
        const member = parche.members.find(m => m.userId === userId);
        return member?.role ?? null;
    }, [parches]);

    /** Función protegida: Solo si el que invoca es OWNER, permite alterar el rol de otro. */
    const setMemberRole = useCallback((parcheId: string, targetUserId: string, role: ParcheRole): boolean => {
        if (!currentUser) return false;
        const parche = parches.find(p => p.id === parcheId);
        if (!parche) return false;
        const callerRole = parche.members.find(m => m.userId === currentUser.id)?.role;
        // Validación de permisos. Sin esto cualquiera podría hacerse Dueño interceptando la función.
        if (callerRole !== 'OWNER') return false;
        if (targetUserId === currentUser.id) return false;
        
        // Aplicar el nuevo rol recorriendo el map del arreglo members
        setParches(prev => prev.map(p =>
            p.id === parcheId
                ? { ...p, members: p.members.map(m => m.userId === targetUserId ? { ...m, role } : m) }
                : p
        ));
        return true;
    }, [currentUser, parches]);

    /** Función protegida: Solo si el que invoca es OWNER/MODERATOR, permite eliminar del estado al usuario. */
    const removeMember = useCallback((parcheId: string, targetUserId: string): boolean => {
        if (!currentUser) return false;
        const parche = parches.find(p => p.id === parcheId);
        if (!parche) return false;
        const callerRole = parche.members.find(m => m.userId === currentUser.id)?.role;
        // Validación de Permisos (Ownership y Jerarquía)
        if (callerRole !== 'OWNER' && callerRole !== 'MODERATOR') return false;
        if (targetUserId === currentUser.id) return false;
        const targetMember = parche.members.find(m => m.userId === targetUserId);
        if (!targetMember) return false;
        
        // Regla especial de jerarquía: Un moderador no puede sacar a otro moderador o a un líder
        if (callerRole === 'MODERATOR' && targetMember.role !== 'MEMBER') return false;
        
        // Acción de despido: filtrar y reasignar array
        setParches(prev => prev.map(p =>
            p.id === parcheId ? { ...p, members: p.members.filter(m => m.userId !== targetUserId) } : p
        ));
        return true;
    }, [currentUser, parches]);


    // ------------------------------------------
    // 5. Métodos: Planes (Eventos propuestos)
    // ------------------------------------------

    /** Crea un plan nuevo. Al entrar con arreglo de opciones genéricas, se construyen sus IDs y Votos base (0) */
    const createPlan = useCallback((parcheId: string, title: string, description: string, dateWindow: { start: string; end: string }, options: { place: string; time: string }[]): Plan => {
        const plan: Plan = {
            id: genId(),
            parcheId,
            title,
            description,
            dateWindow,
            options: options.map(o => ({ id: genId(), place: o.place, time: o.time, votesCount: 0 })),
            state: 'DRAFT',
            winningOptionId: null,
            createdBy: currentUser!.id,
            createdAt: new Date().toISOString(),
        };
        setPlans(prev => [...prev, plan]);
        return plan;
    }, [currentUser]);

    const getPlansByParche = useCallback((parcheId: string) => plans.filter(p => p.parcheId === parcheId), [plans]);

    const getPlanById = useCallback((id: string) => plans.find(p => p.id === id), [plans]);

    /**
     * Motor de Estados (State Machine) del plan. 
     * Controlado por los líderes: permite activar votaciones y cerrarlas calculando al ganador de las urnas. 
     */
    const transitionPlanState = useCallback((planId: string): boolean => {
        const plan = plans.find(p => p.id === planId);
        if (!plan || !currentUser) return false;
        // Check role
        const parche = parches.find(p => p.id === plan.parcheId);
        if (!parche) return false;
        const role = parche.members.find(m => m.userId === currentUser.id)?.role;
        if (role !== 'OWNER' && role !== 'MODERATOR') return false;
        const nextState = VALID_TRANSITIONS[plan.state]; // Busco el dict constante de valid_transitions
        if (!nextState) return false;

        let winningOptionId = plan.winningOptionId;
        let updatedOptions = plan.options;


        // Lógica automática si avanzamos a la etapa "CERRAR URNAS"
        if (nextState === 'VOTING_CLOSED') {
            const planVotes = votes.filter(v => v.planId === planId);
            // 1. Recalcular votos seguros cruzando con objeto de votos guardados
            updatedOptions = plan.options.map(opt => ({
                ...opt,
                votesCount: planVotes.filter(v => v.optionId === opt.id).length,
            }));
            // 2. Determinar máximo empate de opciones
            const maxVotes = Math.max(...updatedOptions.map(o => o.votesCount));
            const tied = updatedOptions.filter(o => o.votesCount === maxVotes);
            
            // 3. Regla de negocio de desempate (Tiebreaker): Escoger la opción cronológicamente más TEMPRANA
            // Sort ordena comparando la marca de tiempo (getTime) generada
            winningOptionId = tied.sort((a, b) => new Date(a.time).getTime() - new Date(b.time).getTime())[0].id;
        }

        // Actualiza
        setPlans(prev => prev.map(p =>
            p.id === planId ? { ...p, state: nextState as PlanState, winningOptionId, options: updatedOptions } : p
        ));
        return true;
    }, [plans, parches, votes, currentUser]);


    // ------------------------------------------
    // 6. Métodos: Votaciones
    // ------------------------------------------

    /** Función que inserta/modifica en tiempo real el contador de las opciones. */
    const castVote = useCallback((planId: string, optionId: string): boolean => {
        if (!currentUser) return false;
        // Validar Estado. ¿Nos permiten votar? (VOTING_OPEN)
        const plan = plans.find(p => p.id === planId);
        if (!plan || plan.state !== 'VOTING_OPEN') return false;
        // Validar Grupalidad. ¿Pertenezco a este grupo de verdad?
        const parche = parches.find(p => p.id === plan.parcheId);
        if (!parche || !parche.members.some(m => m.userId === currentUser.id)) return false;

        const existingVote = votes.find(v => v.planId === planId && v.userId === currentUser.id);
        
        // Alternativa A: Cambiando Mi Voto (Me arrepentí de una y voy por otra)
        if (existingVote) {
            const oldOptionId = existingVote.optionId;
            // 1. Edito récord de base de datos
            setVotes(prev => prev.map(v => v.id === existingVote.id ? { ...v, optionId } : v));
            // 2. Modifico contador visual del plan. Uno disminuye, el nuevo aumenta. +1 -1.
            setPlans(prev => prev.map(p =>
                p.id === planId
                    ? {
                        ...p,
                        options: p.options.map(o => {
                            if (o.id === oldOptionId) return { ...o, votesCount: Math.max(0, o.votesCount - 1) };
                            if (o.id === optionId) return { ...o, votesCount: o.votesCount + 1 };
                            return o;
                        }),
                    }
                    : p
            ));
        } else {
            // Alternativa B: Un Voto completamente virgen.
            setVotes(prev => [...prev, { id: genId(), planId, userId: currentUser.id, optionId }]);
            setPlans(prev => prev.map(p =>
                p.id === planId
                    ? { ...p, options: p.options.map(o => o.id === optionId ? { ...o, votesCount: o.votesCount + 1 } : o) }
                    : p
            ));
        }
        return true;
    }, [currentUser, plans, parches, votes]);

    const getUserVote = useCallback((planId: string, userId: string) => votes.find(v => v.planId === planId && v.userId === userId), [votes]);

    const getVotesByPlan = useCallback((planId: string) => votes.filter(v => v.planId === planId), [votes]);


    // ------------------------------------------
    // 7. Métodos: Asistencia a eventos (Attendance)
    // ------------------------------------------

    /** Para decidir previamente "Voy/No Voy/Talvez". Un parche ya SCHEDULED o a punto. */
    const setAttendance = useCallback((planId: string, status: AttendanceStatus) => {
        if (!currentUser) return;
        const existing = attendances.find(a => a.planId === planId && a.userId === currentUser.id);
        if (existing) { // Edito asistencia previa
            setAttendances(prev => prev.map(a =>
                a.id === existing.id ? { ...a, status } : a
            ));
        } else { // Inserción limpia a la DB simulada
            setAttendances(prev => [...prev, { id: genId(), planId, userId: currentUser.id, status, checkedIn: false }]);
        }
    }, [currentUser, attendances]);

    /** Confirmar asistencia físicamente (Llegué al plan). Muta checkIn a true. */
    const checkIn = useCallback((planId: string) => {
        if (!currentUser) return;
        setAttendances(prev => prev.map(a =>
            a.planId === planId && a.userId === currentUser.id ? { ...a, checkedIn: true, status: 'YES' as AttendanceStatus } : a
        ));
    }, [currentUser]);

    const getAttendanceByPlan = useCallback((planId: string) => attendances.filter(a => a.planId === planId), [attendances]);

    const getUserAttendance = useCallback((planId: string, userId: string) => attendances.find(a => a.planId === planId && a.userId === userId), [attendances]);


    // ------------------------------------------
    // 8. Métodos: Ranking & Evaluador (Analytic queries de Negocio)
    // ------------------------------------------

    /** Analiza bases de datos para retornar puntajes tipo Gamification de "Buenos amigos" vs "Fantasmas" */
    const getRankings = useCallback((parcheId: string): UserRanking[] => {
        const parche = parches.find(p => p.id === parcheId);
        if (!parche) return [];
        const parcheMembers: ParcheMember[] = parche.members;
        const parcherPlans = plans.filter(p => p.parcheId === parcheId);

        return parcheMembers.map(member => {
            const user = users.find(u => u.id === member.userId);
            
            // Lógica Organizador: Promueve ideas
            const createdPlans = parcherPlans.filter(p => p.createdBy === member.userId);
            const scheduledPlans = createdPlans.filter(p => p.state === 'SCHEDULED');
            const organizerScore = createdPlans.length + scheduledPlans.length * 2; // +1 si lo creo. +2 Adicional si se aprueba

            // Lógica Fantasma (Ghosting): Prometió "SI" asisto y el evento se ejecutó, pero NUNCA hizo check in. 
            // Un array de castigo y falta de seriedad
            const scheduledPlanIds = parcherPlans.filter(p => p.state === 'SCHEDULED').map(p => p.id);
            const ghostScore = attendances.filter(
                a => scheduledPlanIds.includes(a.planId) && a.userId === member.userId && a.status === 'YES' && !a.checkedIn
            ).length;

            return {
                userId: member.userId,
                fullName: user?.fullName ?? 'Unknown',
                avatarUrl: user?.avatarUrl ?? '',
                organizerScore,
                ghostScore,
            };
        });
    }, [parches, plans, attendances, users]);

    /**
     * "Objecto maestro de Provisiones"
     * Todas estas variables y funciones se exportan al Context de React.
     */
    const value: StoreContextType = {
        currentUser, login, register, logout, updateProfile,
        users, getUserById,
        parches, createParche, joinParche, leaveParche, getParcheById, getMemberRole, setMemberRole, removeMember,
        plans, createPlan, getPlansByParche, getPlanById, transitionPlanState,
        votes, castVote, getUserVote, getVotesByPlan,
        attendances, setAttendance, checkIn, getAttendanceByPlan, getUserAttendance,
        getRankings,
    };

    /** Retorna a UI (El HTML/App renderizado como children) */
    return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>;
}
