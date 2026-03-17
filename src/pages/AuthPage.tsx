/**
 * ==========================================
 * ARCHIVO: pages/AuthPage.tsx
 * ==========================================
 * PROPÓSITO GENERAL:
 * Esta es la pantalla de Login y Registro. Sirve como puerta de entrada a la aplicación.
 * 
 * CONCEPTOS PEDAGÓGICOS CLAVES:
 * - "Controlled Components" (Componentes Controlados): Observa cómo los <input> tienen un `value` 
 *   atado a una variable de estado (como `email`) y un evento `onChange` que actualiza esa variable.
 *   Esto significa que React tiene el control absoluto de lo que despliega el campo de texto.
 * - Navegación Imperativa: Usamos `navigate('/ruta')` para cambiar de página por código (cuando ocurre
 *   un éxito), en vez de esperar a que el usuario haga clic en un link (Navegación Declarativa).
 */

import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useStore } from '../store/StoreContext';
import { FiMail, FiLock, FiUser, FiBook, FiArrowRight } from 'react-icons/fi';

export default function AuthPage() {
    // ------------------------------------------
    // 1. Hooks (Herramientas)
    // ------------------------------------------
    
    // Traemos las funciones `login` y `register` del estado global (StoreContext)
    const { login, register } = useStore();
    
    // Herramienta de React Router para mover al usuario de una página a otra
    const navigate = useNavigate();

    // ------------------------------------------
    // 2. Estado Local (Variables de la UI)
    // ------------------------------------------
    
    // Toggle (interruptor) para saber si mostramos el formulario de "Login" o el de "Registro"
    const [isLogin, setIsLogin] = useState(true);
    
    // Variables para capturar lo que el usuario escribe en los inputs
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [fullName, setFullName] = useState('');
    const [major, setMajor] = useState('');
    
    // Variable para mostrar mensajes de error (ej: "Contraseña incorrecta")
    const [error, setError] = useState('');

    // ------------------------------------------
    // 3. Manejadores de Eventos (Event Handlers)
    // ------------------------------------------
    
    /**
     * Función que se ejecuta cuando el usuario hace clic en el botón [Submit] 
     * o presiona la tecla "Enter" dentro de un formulario.
     */
    const handleSubmit = (e: React.FormEvent) => {
        // PREVENCIÓN: Evita que el navegador recargue toda la pestaña web (comportamiento por defecto de HTML form).
        e.preventDefault();
        
        // Limpiamos errores previos por si acaso
        setError('');
        
        // Lógica bifásica según el modo actual
        if (isLogin) {
            // -- FLUJO DE LOGIN --
             // Intentamos llamar la función `login` de nuestra DB falsa. Retorna boolean.
            if (login(email, password)) {
                // Si retorna true, mandamos pa' los parches (la vista principal).
                // { replace: true } borra el login del historial, para que no puedan volver atrás usando la flecha del navegador.
                navigate('/parches', { replace: true });
            } else {
                setError('Credenciales incorrectas');
            }
        } else {
             // -- FLUJO DE REGISTRO --
             // Validación extra de capricho frontend: Que nadie mande vacíos (a nivel frontend)
            if (!fullName || !email || !password || !major) {
                setError('Completa todos los campos'); 
                return; // Early return para detener la ejecución de este bloque
            }
            
            // Intentamos crear un registro nuevo pasando toda la metadata y una imagen avatar ficticia vacía
            // `register()` intentará insertarlo a la DB simulada, y retorna falso si choca por duplicado
            if (register({ fullName, email, password, major, avatarUrl: '' })) {
                navigate('/parches', { replace: true });
            } else {
                setError('El correo ya está registrado');
            }
        }
    };

    // ------------------------------------------
    // 4. Renderizado Visual (El JSX)
    // ------------------------------------------
    return (
        <div className="auth-page">
            <div className="auth-bg-shapes">
                <div className="shape shape-1" />
                <div className="shape shape-2" />
                <div className="shape shape-3" />
            </div>
            <div className="auth-card">
                <div className="auth-logo">
                    <span className="logo-icon">🎯</span>
                    <h1>ParchePlan U</h1>
                    <p className="auth-subtitle">University Group Plans</p>
                </div>

                <div className="auth-toggle">
                    {/* Botones Tipo Pestaña que alteran el bool para mostrar un Sub Form o el otro. Limpia error al alternar */}
                    <button className={isLogin ? 'active' : ''} onClick={() => { setIsLogin(true); setError(''); }}>Iniciar Sesión</button>
                    <button className={!isLogin ? 'active' : ''} onClick={() => { setIsLogin(false); setError(''); }}>Registrarse</button>
                </div>

                 {/* onSubmit atrapa el Form Envio. Muy distinto de Button onClick={...} */}
                <form onSubmit={handleSubmit} className="auth-form">
                    
                    {/* Renderizado Condicional: Usando el operador AND (&&) mostramos estos dos campos extra SOLO SI estamos modo Registro */}
                    {!isLogin && (
                         /* Fragmento: <> </> Nos ayuda a agrupar varios div sin meter cosas horribles y sueltas en el DOM (Caja Invisible) */
                        <>
                            <div className="input-group">
                                {/* Usa libreria remota "react-icons/fi" para meter iconos de vector (SVG) directo a los nodos */}
                                <FiUser className="input-icon" />
                                <input type="text" placeholder="Nombre completo" value={fullName} onChange={e => setFullName(e.target.value)} />
                            </div>
                            <div className="input-group">
                                <FiBook className="input-icon" />
                                <input type="text" placeholder="Programa / Major" value={major} onChange={e => setMajor(e.target.value)} />
                            </div>
                        </>
                    )}
                    <div className="input-group">
                        <FiMail className="input-icon" />
                        <input type="email" placeholder="Correo universitario" value={email} onChange={e => setEmail(e.target.value)} />
                    </div>
                    <div className="input-group">
                        <FiLock className="input-icon" />
                        <input type="password" placeholder="Contraseña" value={password} onChange={e => setPassword(e.target.value)} />
                    </div>
                    
                    {/* Renderizado Condicional de Corto Circuito: Muestra la roja p de Error SOLO si hay String en state error */}
                    {error && <p className="auth-error">{error}</p>}
                    
                    {/* Boton tipo submit que desencadena form Submit */}
                    <button type="submit" className="btn-primary">
                        {isLogin ? 'Entrar' : 'Crear cuenta'}
                        <FiArrowRight />
                    </button>
                </form>

                {isLogin && (
                    <div className="auth-hint">
                        <p>🧪 Demo: usa <strong>cmendez@uniandes.edu.co</strong> / <strong>1234</strong></p>
                    </div>
                )}
            </div>
        </div>
    );
}
