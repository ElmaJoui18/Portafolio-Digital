# Portafolio Digital

Portafolio personal de Elma Joui: proyectos, habilidades, trayectoria y bitácora de desarrollo.

## Ver en línea

https://github.com/ElmaJoui18/Portafolio-Digital.git

## Estructura

```text
.
├── index.html
├── project-1.html
├── css/
│   └── style.css
├── js/
│   └── main.js
└── assets/
    ├── captura-juego-1.webp
    ├── captura-juego-2.webp
    ├── captura-juego-3.webp
    ├── captura-juego-4.webp
    ├── favicon.svg
    ├── foto-perfil.jpeg
    └── video.mp4
```

El sitio está creado con HTML, CSS y JavaScript vanilla; no requiere frameworks, compilación ni dependencias locales. Puede abrirse directamente en un navegador o publicarse en GitHub Pages. La tipografía Space Grotesk se carga desde Google Fonts.

## Secciones y diseño

La página principal presenta siete secciones: Inicio, Sobre mí, Proyectos, Conclusiones, Referencias, Metacognición y Contacto. El diseño neo-brutalista usa bordes y sombras marcados, con paletas diferenciadas para los temas claro y oscuro.

## Funciones

- **Tema claro/oscuro:** sigue la preferencia del sistema al inicio y permite guardar la selección en este navegador.
- **Modo sustentación:** en `index.html`, permite recorrer las siete secciones con Anterior/Siguiente o las flechas izquierda/derecha; Escape o Salir cierra el modo.
- **Navegación responsive:** el menú lateral se adapta a pantallas pequeñas y puede cerrarse con Escape.
- **Proyecto y bitácora:** `project-1.html` presenta Space Invaders: Neo Version. Las entradas originales se editan en el HTML; las notas nuevas se guardan en localStorage de este navegador y no se publican para otros visitantes.
- **Metacognición:** `index.html` incluye respuestas iniciales editables. Al guardar, las respuestas se almacenan y restauran desde localStorage de este navegador.
- **Herramientas presentadas:** Java, Python, Linux, Git, GitHub, VS Code, Google Gemini, NotebookLM, Claude Code e itch.io.
- **Referencias:** gestiona las fuentes con Mendeley y expórtalas en formato APA 7. Completa los marcadores pendientes con datos y enlaces verificados antes de entregar el portafolio.

## Publicar en GitHub Pages

1. Confirma que `index.html` está en la raíz del repositorio.
2. En GitHub, abre **Settings → Pages**.
3. En **Build and deployment**, elige **Deploy from a branch**, selecciona `main` y la carpeta `/(root)`.
4. Guarda la configuración y abre la URL pública indicada por GitHub Pages.
