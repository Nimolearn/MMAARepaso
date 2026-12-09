// ===== Torre de las Dudas: lo que pidió el alumnado en el foro (sesión de repaso) =====
// Petición (foro, 8/12): repasar lo clave de cada tema y CÓMO aplicarlo al caso práctico;
// el razonamiento para analizar un supuesto, elegir estrategias e instrumentos y justificar;
// y practicar con casos parecidos a los del examen.
TOWER.challenges = [
  { id: "9a", type: "ordena", npc: "Nimo", look: 12, pos: [10, 3],
    title: "El razonamiento ante un caso",
    text: "DUDA DEL FORO: «¿Qué razonamiento seguimos para analizar un supuesto?» Ordena los pasos.",
    items: [
      "Leer el caso y subrayar el problema: qué falla y qué se quiere conseguir",
      "Mirar qué temas indica cada apartado (vienen entre paréntesis)",
      "a) Fundamentar con 2 o más conceptos, SIEMPRE ligados al caso",
      "b) Contextualizar: etapa, curso y características del alumnado",
      "b) Diseñar tarea, criterios con indicadores, instrumentos y momentos coherentes",
      "b) Feedback y una decisión docente basada en las evidencias",
      "c) Reflexión: riesgos o dificultades y medidas justificadas",
      "Revisar la coherencia entre a), b) y c) antes de entregar"
    ],
    fb: "Problema → temas → fundamentación aplicada → diseño coherente → decisión con evidencias → reflexión. Y revisar coherencia: sin ella, máximo 0,5." },
  { id: "9b", type: "clasifica", npc: "Bibliotecario", look: 4, pos: [4, 5],
    title: "Cada concepto, su tema",
    text: "DUDA DEL FORO: «¿Qué es lo fundamental de cada tema?» Une cada concepto clave con su tema.",
    cats: ["T1", "T2", "T3", "T4", "T5", "T6", "T7", "T8"],
    items: [
      { t: "Funciones diagnóstica, reguladora y motivadora; evaluación formadora", c: 0 },
      { t: "Tarea auténtica y relevancia contextual", c: 1 },
      { t: "Criterios, indicadores de logro y rúbricas", c: 2 },
      { t: "Coevaluación, diario reflexivo y portafolio", c: 3 },
      { t: "Feed-up, feedback y feed-forward", c: 4 },
      { t: "Mecánicas, dinámicas y Gamification Model Canvas", c: 5 },
      { t: "KPSI, pregunta bisagra, analítica e IA responsable", c: 6 },
      { t: "Plan integral, temporalización, DUA, ACNEE/AACC", c: 7 }
    ],
    fb: "¡Este es tu mapa! En el examen, cada apartado te dice qué temas usar: tira de estos conceptos." },
  { id: "9c", type: "recurso", npc: "Pergamino", look: 9, pos: [16, 5],
    title: "La chuleta de los 8 temas",
    text: "DUDA DEL FORO: «¿Cómo aplico cada tema al caso?» Aquí tienes la chuleta. Léela y responde.",
    links: [{ label: "📄 Supuesto práctico resuelto paso a paso (PDF)", url: "supuesto-resuelto.pdf" }],
    sheet: [
      ["T1", "Si el caso habla de evaluar solo al final o de diversidad → evaluación inicial/continua/final, funciones, inclusión."],
      ["T2", "Si hay actividades memorísticas o descontextualizadas → tarea auténtica con producto y destinatario real."],
      ["T3", "Si la nota es «a ojo» o no conocen los criterios → criterios + indicadores observables + rúbrica compartida."],
      ["T4", "Si unos trabajan y otros no, o no reflexionan → autoevaluación, coevaluación, diario, portafolio."],
      ["T5", "Si repiten errores o el feedback llega tarde → feed-up/feedback/feed-forward y formatos accesibles."],
      ["T6", "Si solo persiguen puntos o insignias → mecánicas ligadas a criterios, progreso visible, reflexión."],
      ["T7", "Si hay muchos datos o IA → analizar, decidir; IA como apoyo con supervisión y protección de datos."],
      ["T8", "Si hay descoordinación, sobrecarga o NEAE/AACC → plan integral, temporalización, DUA."]
    ],
    question: "Caso: «Los alumnos reciben la nota de su exposición después de hacerla y no pueden mejorar». ¿Qué temas son los protagonistas?",
    options: [
      { t: "T6 y T7", ok: false },
      { t: "T5 (feedback durante la preparación) y T4/T3 (criterios compartidos y autoevaluación en los ensayos)", ok: true },
      { t: "Solo T8", ok: false }
    ],
    fb: "Feedback a tiempo (feed-up, feedback, feed-forward) + criterios claros para que se autoevalúen en los ensayos." },
  { id: "9d", type: "situacion", npc: "Examinadora", look: 3, pos: [4, 9],
    title: "Justificar pedagógicamente",
    text: "DUDA DEL FORO: «¿Cómo justifico mis decisiones?» Caso: elegiste una rúbrica de coevaluación para un trabajo cooperativo. ¿Qué justificación es mejor?",
    options: [
      { t: "«Uso una rúbrica porque es un instrumento muy utilizado.»", ok: false, fb: "Genérico: no dice para qué ni lo relaciona con el caso." },
      { t: "«Uso una rúbrica de coevaluación porque el problema es que algunos no aportan: con criterios conocidos desde el inicio, cada miembro valora aportaciones concretas, lo que hace visible el trabajo individual y fomenta la responsabilidad (Tema 4).»", ok: true, fb: "¡Así! Problema del caso → decisión → por qué ayuda → concepto del tema." },
      { t: "«Uso una rúbrica porque me lo dice la ley.»", ok: false, fb: "No es una justificación pedagógica." }
    ] },
  { id: "9e", type: "analiza", npc: "Corrector", look: 2, pos: [16, 9],
    title: "Detecta la incoherencia",
    text: "Esta respuesta al apartado b) de un caso de aula invertida en 2.º de ESO tiene UN elemento incoherente con el resto. Tócalo.",
    doc: { title: "Respuesta b) de un compañero", lines: [
      "Contexto: 2.º ESO, 25 alumnos, 3 con dificultades lectoras. Tema: ecosistemas.",
      "Diagnóstica: cuestionario breve de 4 preguntas tras el vídeo, antes de clase.",
      "Criterio: explica relaciones tróficas con ejemplos. Indicador: describe 2 cadenas con 3 eslabones.",
      "Instrumento de seguimiento: examen final tipo test al acabar el trimestre.",
      "Feedback: comentario en clase + feed-forward para el siguiente vídeo; quien falle 2 preguntas, minitutoría."
    ] },
    wrong: [3],
    fb: "Un test al final del trimestre no es un instrumento de SEGUIMIENTO: llega tarde. Mejor lista de cotejo u observación durante la clase." },
  { id: "9f", type: "caso", npc: "Guardiana de la Torre", look: 11, pos: [10, 7],
    title: "Caso de examen real",
    text: "DUDA DEL FORO: «Practicar con casos parecidos a los del examen». Te toca uno de los modelos. Esquematiza tu respuesta y autoevalúate con los criterios reales." }
];
