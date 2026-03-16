# Plantilla Maestra · App Educativa Pro

Esta plantilla está pensada para subirla directamente a GitHub Pages sin frameworks ni pasos técnicos extra.

## Archivos

- `index.html` → estructura completa de la app
- `style.css` → diseño visual pergamino/enciclopedia
- `app.js` → lógica de navegación, práctica, examen, errores y estadísticas
- `data.js` → contenido editable del tema
- `README.md` → instrucciones

## Cómo subirla a GitHub Pages

1. Crea un repositorio nuevo en GitHub.
2. Sube **estos cinco archivos** a la raíz del repositorio.
3. En GitHub, entra en **Settings > Pages**.
4. En **Build and deployment**, elige:
   - **Source:** Deploy from a branch
   - **Branch:** `main` / root
5. Guarda los cambios.
6. GitHub te dará una URL pública en unos minutos.

## Qué debes editar primero

### 1. `data.js`
Cambia:
- título del tema
- curso
- bloques
- esquemas
- textos
- preguntas cortas
- quiz

### 2. No cambies los nombres de archivo
Deben seguir exactamente así:
- `index.html`
- `style.css`
- `app.js`
- `data.js`

## Qué incluye

- menú lateral estable
- responsive móvil
- bloques de estudio
- cuaderno
- análisis guiado
- preguntas cortas autocorregibles
- quiz por bloques
- selector de errores
- modo examen
- quiz final
- estadísticas
- repaso inteligente

## Consejo práctico

Antes de tocar el diseño, rellena primero `data.js`. Así la app seguirá funcionando sin romper botones.
