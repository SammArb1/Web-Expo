# Proyecto "Parches" (IngeWeb) - Documentación Pedagógica

¡Bienvenido al código fuente de este proyecto! 🚀 

Esta versión ha sido **comentada exhaustiva y pedagógicamente línea por línea** (o bloque por bloque) para que sirva como material de estudio. Ideal para aprender cómo se estructura una aplicación Frontend moderna usando React.

---

## 📌 1. ¿De qué trata el proyecto?
Esta es una aplicación web llamada **"Parches"**. En la jerga colombiana, un "parche" es un grupo de amigos que se reúne para hacer planes. 

El objetivo de la app es permitir a los usuarios:
1. Crear y unirse a grupos ("Parches").
2. Proponer eventos o salidas ("Planes").
3. Votar por la mejor fecha y lugar para cada plan.
4. Confirmar asistencia y hacer "Check-in" el día del evento.
5. Ver un ranking gamificado que premia a los organizadores y penaliza a los que cancelan a última hora ("Fantasmas").

## 🛠 2. ¿Qué tecnologías utiliza?
El proyecto es un **Frontend puro**, lo cual significa que no tiene un Backend real conectado (todavía). Toda la información se guarda temporalmente en la memoria del navegador.

Las tecnologías principales son:
- **React (v18)**: Librería principal para construir la interfaz de usuario basada en componentes.
- **TypeScript**: Una versión mejorada de JavaScript que añade "tipos estáticos" (interfaces y tipos de datos estrictos) para evitar errores.
- **Vite**: Herramienta de compilación ultrarrápida. Es el motor que arranca el entorno de desarrollo (`npm run dev`) y empaqueta el código para producción (`npm run build`).
- **React Router DOM**: Manejador de rutas. Permite navegar entre la página de "Login", "Perfil" y "Parches" sin que toda la página web se recargue (creando una "Single Page Application" o SPA).
- **Context API**: Herramienta nativa de React usada para manejar el **Estado Global** (donde guardamos los usuarios, planes, etc. sin necesidad de librerías externas complejas como Redux).

## 📂 3. ¿Cómo están organizados los archivos?
La arquitectura sigue patrones estándar de React. Todo el código que escribimos vive dentro de la carpeta `src/`.

```text
src/
 ├── main.tsx           # 🚪 Punto de entrada principal. El "Big Bang" de React.
 ├── App.tsx            # 🔀 Componente raíz que maneja las Rutas (URLs) y el Layout.
 ├── index.css          # 🎨 Hoja de estilos globales y variables CSS.
 │
 ├── types/             # 🏷️ Interfaces TypeScript (el "Diccionario" de nuestra data).
 │    └── index.ts      # (User, Plan, Parche, etc.)
 │
 ├── data/              # 💾 Datos simulados (Mocking/Seeding).
 │    └── seed.ts       # Llena el sistema inicialmente para no tener la app vacía.
 │
 ├── store/             # 🧠 Estado Global de la App.
 │    └── StoreContext.tsx # Aquí viven los arrays de datos y funciones de negocio.
 │
 ├── pages/             # 📄 Componentes de Página Completa (Lo que ves en cada URL).
 │    ├── AuthPage.tsx
 │    ├── ParchesPage.tsx
 │    ├── ParcheDetailPage.tsx
 │    ├── etc...
 │
 └── components/        # 🧩 "Fichas de Lego" reutilizables.
      ├── layout/       # (Ej: Navbar superior)
      ├── ui/           # Elementos visuales puros (Botones, Tags, Alertas).
      └── [feature]/    # Componentes específicos (attendance, parches, plans, rankings).
```

## 📖 ¿Cómo leer este código?
Si estás aprendiendo, te recomiendo leer el código en este orden:
1. `src/types/index.ts`: Entiende las estructuras de datos primero.
2. `src/data/seed.ts`: Mira cómo se ven esos datos en la vida real.
3. `src/store/StoreContext.tsx`: Entiende cómo se guarda y modifica la información globalmente.
4. `src/main.tsx` y `src/App.tsx`: Observa cómo arranca el proyecto y cómo se configuran las rutas.
5. `src/pages/AuthPage.tsx`: Analiza cómo un usuario entra al sistema usando el estado global.
6. Navega por las otras páginas (`Pages`) y mira cómo reutilizan pequeñas piezas (`Components`).

¡Explora el código sintiéndote libre de romper cosas! Los comentarios te guiarán línea por línea.
