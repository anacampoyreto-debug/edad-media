window.APP_DATA = {
  meta: {
    title: 'Plantilla maestra de app educativa',
    course: 'Rellena aquí el curso',
    description: 'Plantilla reutilizable para crear apps de estudio en GitHub con estructura clara, progresiva, visual y adaptable a cualquier tema sin romper botones ni depender de frameworks.',
    structure: [
      'Inicio',
      'Esquema general del tema',
      'Bloques',
      'Cuaderno',
      'Práctica',
      'Modo examen',
      'Errores',
      'Quiz final',
      'Estadísticas',
      'Repaso inteligente'
    ],
    outline: [
      '1. Introducción general del tema',
      '2. División por bloques de contenido',
      '3. Esquemas visuales y conceptos clave',
      '4. Trabajo de cuaderno y análisis',
      '5. Quiz por bloques y modo examen',
      '6. Corrección, errores y repaso inteligente'
    ]
  },
  blocks: [
    {
      id: 'bloque-1',
      title: 'Bloque 1 · Rellena el título',
      section: 'Sección 1',
      author: 'AUTOR EN MAYÚSCULAS',
      work: 'OBRA EN MAYÚSCULAS',
      explanation: 'Aquí va la explicación general del bloque. Sustituye este texto por tu contenido real.',
      schema: [
        'Idea principal del bloque',
        'Concepto clave 1',
        'Concepto clave 2',
        'Dato o ejemplo relevante'
      ],
      notebook: [
        'Copia el esquema en tu cuaderno',
        'Usa colores según el código sugerido',
        'Escribe 3 palabras clave',
        'Resume el bloque en 2 o 3 líneas'
      ],
      text: 'TEXTO O EJEMPLO BREVE PARA ANALIZAR.',
      analysis: {
        question: '¿Qué idea principal aparece en este texto?',
        start: 'En este texto aparece...',
        model: 'En este texto aparece la idea de... porque se observa que...',
        validKeywords: ['idea principal', 'tema', 'concepto', 'ejemplo']
      },
      shortQuestions: [
        {
          id: 'b1-short-1',
          prompt: 'Define el concepto principal del bloque en una frase.',
          start: 'El concepto principal es...',
          model: 'El concepto principal es... y se caracteriza por...',
          validKeywords: ['concepto', 'caracteriza'],
          qualityChecklist: ['idea principal', 'precisión', 'vocabulario']
        },
        {
          id: 'b1-short-2',
          prompt: 'Nombra dos rasgos importantes del bloque.',
          start: 'Dos rasgos importantes son...',
          model: 'Dos rasgos importantes son... y... porque ambos definen...',
          validKeywords: ['dos', 'rasgos'],
          qualityChecklist: ['estructura', 'precisión']
        }
      ],
      quiz: [
        {
          id: 'b1-q1',
          question: '¿Cuál es el objetivo principal de este bloque de ejemplo?',
          options: ['Memorizar fechas sin comprender', 'Comprender y practicar el contenido', 'Solo copiar sin pensar', 'Evitar hacer esquemas'],
          answer: 1,
          explanation: 'La respuesta correcta es “Comprender y practicar el contenido” porque esta plantilla combina esquema, cuaderno, análisis, quiz y revisión de errores.'
        },
        {
          id: 'b1-q2',
          question: '¿Qué tarea desbloquea el trabajo activo del bloque?',
          options: ['Cerrar la app', 'Hacer cuaderno y práctica', 'Borrar el tema', 'No leer el texto'],
          answer: 1,
          explanation: 'El cuaderno y la práctica forman parte del aprendizaje activo del bloque.'
        },
        {
          id: 'b1-q3',
          question: '¿Qué función tiene el análisis de texto?',
          options: ['Rellenar por rellenar', 'Entrenar comprensión y expresión', 'Quitar contenido', 'Evitar escribir'],
          answer: 1,
          explanation: 'El análisis de texto entrena comprensión, extracción de ideas y escritura guiada.'
        }
      ]
    },
    {
      id: 'bloque-2',
      title: 'Bloque 2 · Rellena el título',
      section: 'Sección 2',
      author: 'AUTOR EN MAYÚSCULAS',
      work: 'OBRA EN MAYÚSCULAS',
      explanation: 'Segundo bloque de muestra para que la navegación y las estadísticas funcionen desde el principio.',
      schema: [
        'Tema secundario del bloque',
        'Rasgo relevante 1',
        'Rasgo relevante 2',
        'Aplicación o ejemplo práctico'
      ],
      notebook: [
        'Copia este segundo esquema',
        'Marca en azul las ideas principales',
        'Escribe una pregunta propia',
        'Pulsa “ya lo he hecho”'
      ],
      text: 'SEGUNDO TEXTO DE EJEMPLO PARA ANALIZAR.',
      analysis: {
        question: '¿Qué relación principal ves en este ejemplo?',
        start: 'La relación principal es...',
        model: 'La relación principal es... y se aprecia cuando...',
        validKeywords: ['relación', 'principal', 'ejemplo']
      },
      shortQuestions: [
        {
          id: 'b2-short-1',
          prompt: 'Explica en una frase qué aporta este bloque al tema general.',
          start: 'Este bloque aporta...',
          model: 'Este bloque aporta... porque amplía...',
          validKeywords: ['bloque', 'aporta', 'tema'],
          qualityChecklist: ['idea principal', 'justificación']
        }
      ],
      quiz: [
        {
          id: 'b2-q1',
          question: '¿Qué mejora convierte esta plantilla en aprendizaje pro?',
          options: ['No revisar errores', 'Añadir selector de errores y preguntas cortas', 'Quitar el modo examen', 'Eliminar estadísticas'],
          answer: 1,
          explanation: 'El salto a aprendizaje pro aparece cuando el fallo se analiza y la respuesta corta obliga a pensar y escribir.'
        },
        {
          id: 'b2-q2',
          question: '¿Qué sección sirve para repetir automáticamente preguntas falladas?',
          options: ['Inicio', 'Repaso inteligente', 'Portada', 'Menú lateral'],
          answer: 1,
          explanation: 'Repaso inteligente recoge fallos y los vuelve a lanzar hasta consolidarlos.'
        },
        {
          id: 'b2-q3',
          question: '¿Qué hace el modo examen?',
          options: ['Da pistas en cada pregunta', 'Corrige solo al final', 'Muestra siempre el modelo', 'Oculta la nota'],
          answer: 1,
          explanation: 'El modo examen simula una situación real y por eso la corrección aparece al final.'
        }
      ]
    }
  ],
  errorTypes: [
    'No entendí la pregunta',
    'Confundí conceptos',
    'No recordaba el contenido',
    'Leí demasiado rápido',
    'Dudé y cambié la respuesta',
    'Me faltó explicar mejor',
    'Otro'
  ],
  reviewSchedule: ['Hoy', 'Mañana', 'En 3 días', 'En 7 días']
};
