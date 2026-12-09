// ===== NIMOLEARN · Contenido de los mundos =====
// Tipos de prueba: situacion, analiza, clasifica, ordena, abierta, recurso, caso
const WORLDS = [
{
  id: 1, name: "Bosque Formativo", tema: "Tema 1 · Evaluación como aprendizaje",
  theme: "forest", door: [3, 1],
  intro: "En este bosque nadie espera al final para evaluar. Aquí evaluar ES aprender: inicial, continua y final, con funciones diagnóstica, reguladora y motivadora.",
  challenges: [
    { id: "1a", type: "situacion", npc: "Profe Lía", look: 1, pos: [5, 4],
      title: "El examen del viernes",
      text: "Lía, profesora de 5.º de Primaria, solo evalúa con un examen al final de cada unidad. La mitad de la clase suspende y nadie sabe en qué ha fallado hasta que ya es tarde. Te pide ayuda. ¿Qué le propones?",
      options: [
        { t: "Hacer dos exámenes por unidad en vez de uno, para tener más notas.", ok: false, fb: "Más notas no es más información útil. Seguimos midiendo al final, sin margen para mejorar." },
        { t: "Evaluación inicial (KPSI o lluvia de ideas) para ver de dónde parten, seguimiento continuo con feedback durante la unidad y una evaluación final que recoja el proceso.", ok: true, fb: "¡Eso es! Los tres momentos (inicial, continua y final) con su función: diagnóstica, reguladora y motivadora. La evaluación pasa a formar parte del aprendizaje." },
        { t: "Quitar las notas: si no hay examen, no hay suspensos.", ok: false, fb: "Quitar la calificación no convierte la evaluación en formativa. Falta recoger evidencias y dar feedback útil." },
        { t: "Poner el examen más fácil.", ok: false, fb: "Bajar la exigencia no ayuda a aprender. El problema es CUÁNDO y PARA QUÉ se evalúa." }
      ] },
    { id: "1b", type: "clasifica", npc: "Búho Sabio", look: 5, pos: [14, 4],
      title: "Las tres funciones",
      text: "Clasifica cada acción según la función de la evaluación que cumple.",
      cats: ["Diagnóstica", "Reguladora", "Motivadora"],
      items: [
        { t: "KPSI al empezar la unidad para ver qué saben", c: 0 },
        { t: "Lluvia de ideas para detectar ideas previas erróneas", c: 0 },
        { t: "Reajustar la tarea tras ver errores en la parada de 3 minutos", c: 1 },
        { t: "Feedback a mitad del proyecto para reconducir el trabajo", c: 1 },
        { t: "El alumno ve en su mapa de progreso cuánto ha avanzado", c: 2 },
        { t: "Reconocer un logro concreto respecto a su punto de partida", c: 2 }
      ],
      fb: "Diagnóstica = ver de dónde partimos. Reguladora = ajustar sobre la marcha. Motivadora = que el alumnado vea su progreso y quiera seguir." },
    { id: "1c", type: "analiza", npc: "Pergamino roto", look: 9, pos: [4, 10],
      title: "¿Formativa o formadora?",
      text: "Este pergamino resume dos conceptos clave, pero tiene UNA afirmación incorrecta. Toca la que esté mal.",
      doc: { title: "Apuntes de evaluación", lines: [
        "La evaluación formativa recoge información durante el proceso para mejorar la enseñanza y el aprendizaje.",
        "La evaluación formadora busca que el alumnado se apropie de los criterios y regule su propio aprendizaje.",
        "La evaluación formativa solo sirve para justificar la nota final del trimestre.",
        "Autoevaluación y coevaluación son estrategias clave de la evaluación formadora."
      ] },
      wrong: [2],
      fb: "La formativa NO es para justificar la nota: sirve para regular el aprendizaje mientras ocurre. La formadora da un paso más: el alumnado se autorregula." },
    { id: "1d", type: "situacion", npc: "Marco", look: 2, pos: [15, 10],
      title: "Una evaluación para todos",
      text: "En tu clase hay un alumno con dislexia. Todas las evaluaciones son pruebas escritas largas y saca malas notas aunque, cuando lo explica en voz alta, demuestra que lo sabe. ¿Qué haces?",
      options: [
        { t: "Le bajo los criterios para que apruebe.", ok: false, fb: "Ojo: inclusión no es rebajar objetivos. Los criterios se mantienen; cambian las formas de demostrarlos." },
        { t: "Mantengo los mismos criterios y le ofrezco varias formas de demostrar lo aprendido (oral, visual, audiovisual), con apoyos como más tiempo o lectura de enunciados.", ok: true, fb: "¡Perfecto! Es la idea de práctica inclusiva y DUA: múltiples formas de acción y expresión con los mismos objetivos." },
        { t: "Le hago el mismo examen que al resto: tratar igual es ser justo.", ok: false, fb: "Equidad no es igualdad. Dar a todos lo mismo puede dejar fuera a quien necesita otro formato." },
        { t: "Le eximo de la evaluación escrita y le pongo la nota de la media de clase.", ok: false, fb: "Eximir sin evidencias no es evaluar. Necesitamos saber qué ha aprendido de verdad." }
      ] },
    { id: "1e", type: "recurso", npc: "Cofre de recursos", look: 8, pos: [10, 7],
      title: "Minecraft e inclusión",
      text: "Abre el recurso del tema sobre Minecraft y la Fundación Numen (inclusión a través del juego). Échale un ojo y responde.",
      links: [
        { label: "Minecraft y Fundación Numen", url: "https://l3tcrafteducacion.com/minecraft-fundacion-numen/" },
        { label: "LOMLOE en el BOE", url: "https://www.boe.es/buscar/doc.php?id=BOE-A-2020-17264" }
      ],
      prompt: "¿Qué adaptación o idea de este ejemplo podrías usar para que la EVALUACIÓN sea más inclusiva en tu aula? Escribe una idea concreta.",
      modelo: "Ejemplo: dejar que el alumnado demuestre lo aprendido construyendo en Minecraft y explicándolo en un vídeo corto, evaluado con la misma rúbrica que el resto." }
  ]
},
{
  id: 2, name: "Aldea Auténtica", tema: "Tema 2 · Tareas competenciales",
  theme: "village", door: [7, 1],
  intro: "En la aldea nadie memoriza listas: se resuelven problemas reales del barrio. Competencia = conocimientos + habilidades + actitudes en una situación con sentido.",
  challenges: [
    { id: "2a", type: "situacion", npc: "Alcaldesa Rut", look: 3, pos: [5, 4],
      title: "¿Cuál es auténtica?",
      text: "La aldea quiere premiar la tarea más AUTÉNTICA y competencial. ¿Cuál eliges?",
      options: [
        { t: "Memorizar la lista de ríos de España y escribirla en un examen.", ok: false, fb: "Memorístico y descontextualizado: no hay problema real ni transferencia." },
        { t: "Rellenar una ficha de definiciones sobre el reciclaje.", ok: false, fb: "Es una actividad, pero no hay situación real ni producto con destinatario." },
        { t: "Diseñar por equipos un plan para reducir los residuos del centro y presentarlo al consejo escolar con datos recogidos en el patio.", ok: true, fb: "¡Sí! Problema real del contexto, producto con destinatario real y movilización de conocimientos, habilidades y actitudes." },
        { t: "Copiar el tema del libro en el cuaderno con buena letra.", ok: false, fb: "No hay aplicación ni toma de decisiones." }
      ] },
    { id: "2b", type: "clasifica", npc: "Herrero Bruno", look: 4, pos: [15, 4],
      title: "Ingredientes de la competencia",
      text: "Tarea: «Ahorrar agua en casa». Clasifica cada evidencia.",
      cats: ["Conocimiento", "Habilidad", "Actitud"],
      items: [
        { t: "Explica qué es el consumo responsable de agua", c: 0 },
        { t: "Conoce cuántos litros gasta una ducha media", c: 0 },
        { t: "Calcula el consumo semanal de su familia con una tabla", c: 1 },
        { t: "Elabora una infografía con recomendaciones justificadas", c: 1 },
        { t: "Escucha y respeta las propuestas de su equipo", c: 2 },
        { t: "Se compromete a cambiar un hábito en casa", c: 2 }
      ],
      fb: "Una tarea competencial bien diseñada deja ver las tres dimensiones a la vez." },
    { id: "2c", type: "ordena", npc: "Arquitecta Noa", look: 6, pos: [4, 10],
      title: "Diseña una tarea auténtica",
      text: "Ordena los pasos para diseñar una tarea competencial (arrastra o usa las flechas).",
      items: [
        "Identificar competencias y criterios del currículo",
        "Plantear una situación-problema real y cercana al alumnado",
        "Definir el producto final y las evidencias que lo demostrarán",
        "Diseñar los instrumentos (rúbrica, lista de cotejo...)",
        "Acompañar con feedback durante el proceso",
        "Presentar el producto y reflexionar sobre lo aprendido"
      ],
      fb: "Del currículo al contexto, del contexto al producto, y de ahí a instrumentos, feedback y reflexión. Coherencia total." },
    { id: "2d", type: "abierta", npc: "Granjera Eva", look: 7, pos: [15, 10],
      title: "Del caso a un criterio",
      text: "CASO (sacado de un examen): Tu grupo prepara recomendaciones para ahorrar agua en casa. Algunos dan recomendaciones sin explicar por qué y a otros les cuesta aplicarlo a situaciones cotidianas.",
      prompt: "Escribe UN criterio de evaluación y UN indicador observable para este caso.",
      modelo: "Criterio: Justifica propuestas de ahorro de agua a partir de la información investigada. Indicador: cada recomendación incluye al menos un dato o motivo (p. ej., «cerrar el grifo al cepillarse ahorra unos 12 L al día»).",
      checklist: ["Mi criterio empieza por un verbo de acción", "El indicador se puede OBSERVAR o contar", "Está ligado al problema del caso (justificar y aplicar)"] },
    { id: "2e", type: "recurso", npc: "Cofre de recursos", look: 8, pos: [10, 7],
      title: "Escape room en el aula",
      text: "El tema propone juegos de escape y nuevas técnicas de evaluación. Abre uno de los recursos.",
      links: [
        { label: "Nuevas técnicas de evaluación (Educación 3.0)", url: "https://www.educaciontrespuntocero.com/noticias/nuevas-tecnicas-evaluacion/" },
        { label: "Genially (para crear escapes)", url: "https://genially.com/es/" }
      ],
      question: "Un escape room es una buena tarea competencial de evaluación SI...",
      options: [
        { t: "...tiene muchos candados y mucho tiempo.", ok: false },
        { t: "...cada reto está ligado a un criterio y recoge evidencias de lo que el alumnado sabe hacer.", ok: true },
        { t: "...gana quien termina primero.", ok: false }
      ],
      fb: "El juego es el envoltorio; lo que evaluamos son las evidencias ligadas a criterios." }
  ]
},
{
  id: 3, name: "Biblioteca de Rúbricas", tema: "Tema 3 · Criterios y rúbricas",
  theme: "library", door: [12, 1],
  intro: "Estanterías infinitas de rúbricas... pero algunas están mal hechas. Criterios claros, indicadores observables y niveles que se entienden.",
  challenges: [
    { id: "3a", type: "analiza", npc: "Bibliotecaria Iris", look: 3, pos: [5, 4],
      title: "La rúbrica tramposa",
      text: "Rúbrica para evaluar una exposición oral. UNA fila tiene descriptores tan vagos que no sirven para nada. Tócala.",
      doc: { title: "Rúbrica · Exposición oral", lines: [
        "Estructura → Excelente: introducción, desarrollo y cierre claros · Adecuado: falta una parte · En proceso: ideas sueltas",
        "Uso de ejemplos → Excelente: 2 o más ejemplos pertinentes · Adecuado: 1 ejemplo · En proceso: ningún ejemplo",
        "Actitud → Excelente: muy bien · Adecuado: bien · En proceso: regular",
        "Apoyo visual → Excelente: legible y ayuda a entender · Adecuado: legible · En proceso: sobrecargado o ilegible"
      ] },
      wrong: [2],
      fb: "«Muy bien / bien / regular» no describe nada observable. Cada nivel debe decir QUÉ se ve en el desempeño." },
    { id: "3b", type: "clasifica", npc: "Ratón de biblioteca", look: 10, pos: [15, 4],
      title: "¿Criterio o indicador?",
      text: "Separa criterios (lo que queremos valorar) de indicadores (lo que observamos para saber si se logra).",
      cats: ["Criterio", "Indicador"],
      items: [
        { t: "Comunica ideas de forma clara y organizada", c: 0 },
        { t: "Argumenta con evidencias sus conclusiones", c: 0 },
        { t: "Usa al menos tres conectores (además, por tanto, sin embargo)", c: 1 },
        { t: "Cita dos fuentes en su conclusión", c: 1 },
        { t: "Mantiene contacto visual con el público", c: 1 },
        { t: "Colabora de forma responsable en el equipo", c: 0 }
      ],
      fb: "El criterio es el «qué»; el indicador es la evidencia observable que lo concreta." },
    { id: "3c", type: "situacion", npc: "Orador Dani", look: 2, pos: [4, 10],
      title: "Debates a ojo",
      text: "CASO DE EXAMEN: Tus alumnos hacen debates, pero la nota depende de «la impresión general» y no saben cómo mejorar sus intervenciones. ¿Qué haces?",
      options: [
        { t: "Pongo nota al final del trimestre con lo que recuerde de cada uno.", ok: false, fb: "Eso es justo lo que hay que evitar: subjetivo y sin información para mejorar." },
        { t: "Construyo con ellos una rúbrica (argumentación, escucha, uso de evidencias), la compartimos ANTES del debate, la usan para autoevaluarse en un ensayo y después yo la aplico con feedback.", ok: true, fb: "¡Eso es! Criterios compartidos y conocidos de antemano + uso formativo de la rúbrica (auto/coevaluación) + feedback." },
        { t: "Cuento cuántas veces habla cada uno.", ok: false, fb: "Cantidad no es calidad. No mide pensamiento crítico ni argumentación." },
        { t: "Les pongo un examen escrito sobre el tema del debate.", ok: false, fb: "No evalúa la competencia comunicativa, que es lo que se trabaja en el debate." }
      ] },
    { id: "3d", type: "situacion", npc: "Científica Ada", look: 6, pos: [15, 10],
      title: "Elige el instrumento",
      text: "Quieres comprobar rápidamente si cada equipo ha seguido los 6 pasos del protocolo de un experimento (sí / no). ¿Qué instrumento usas?",
      options: [
        { t: "Rúbrica analítica con 4 niveles", ok: false, fb: "Demasiado para algo que es sí/no. La rúbrica brilla cuando hay grados de calidad." },
        { t: "Lista de cotejo", ok: true, fb: "¡Exacto! La lista de cotejo registra presencia/ausencia de conductas o pasos. Rápida y clara." },
        { t: "Diario reflexivo", ok: false, fb: "El diario es para que el alumnado reflexione, no para verificar pasos." },
        { t: "Examen tipo test", ok: false, fb: "No observa el desempeño real en el laboratorio." }
      ] },
    { id: "3e", type: "recurso", npc: "Cofre de recursos", look: 8, pos: [10, 7],
      title: "CoRubrics",
      text: "En el tema aparece CoRubrics, un complemento para evaluar con rúbricas. Ábrelo y responde.",
      links: [
        { label: "CoRubrics en el INTEF", url: "https://intef.es/observatorio_tecno/corubrics-complemento-para-la-evaluacion-mediante-rubricas/" },
        { label: "Listas de cotejo con ejemplos", url: "https://docentesaldia.com/2020/02/09/listas-de-cotejo-que-son-como-se-hacen-y-ejemplos-descargables/" }
      ],
      question: "¿Qué permite hacer CoRubrics?",
      options: [
        { t: "Generar automáticamente la nota del alumnado sin que el docente intervenga.", ok: false },
        { t: "Evaluar con rúbricas desde Hojas de cálculo de Google (también coevaluación) y enviar los resultados al alumnado.", ok: true },
        { t: "Crear presentaciones animadas.", ok: false }
      ],
      fb: "Herramienta digital al servicio de la rúbrica: facilita la coevaluación y devolver resultados." }
  ]
},
{
  id: 4, name: "Lago del Espejo", tema: "Tema 4 · Auto y coevaluación · Portafolio",
  theme: "lake", door: [16, 1],
  intro: "El lago refleja lo que haces. Aquí cada uno se mira (autoevaluación) y mira a los demás con respeto (coevaluación).",
  challenges: [
    { id: "4a", type: "situacion", npc: "Barquera Sol", look: 7, pos: [5, 4],
      title: "Unos reman, otros miran",
      text: "CASO DE EXAMEN: En los grupos cooperativos, algunos hacen casi todo y otros apenas participan ni reflexionan. ¿Qué propones?",
      options: [
        { t: "Nota igual para todo el grupo: así aprenden a cooperar.", ok: false, fb: "Esconde la aportación individual y genera sensación de injusticia." },
        { t: "Roles rotativos + coevaluación con una rúbrica de aportaciones conocida desde el inicio + diario de equipo + autoevaluación individual, contrastado con mi observación.", ok: true, fb: "¡Eso es! Responsabilidad individual + reflexión + instrumentos compartidos + criterio docente." },
        { t: "Que cada uno haga su parte por separado y la junten al final.", ok: false, fb: "Eso ya no es aprendizaje cooperativo." },
        { t: "Que el grupo vote quién ha trabajado menos y bajarle la nota.", ok: false, fb: "Punitivo y sin criterios. La coevaluación necesita criterios claros y foco en mejorar." }
      ] },
    { id: "4b", type: "analiza", npc: "Rana Portafolio", look: 10, pos: [15, 4],
      title: "Un portafolio vacío por dentro",
      text: "CASO DE EXAMEN: Este es el portafolio digital de Leo (Primaria). Toca el elemento que demuestra que su portafolio NO es aún una herramienta de aprendizaje.",
      doc: { title: "Portafolio de Leo", lines: [
        "Sección: Mis trabajos → 12 actividades subidas, todas terminadas",
        "Cada entrada solo tiene el archivo: no hay explicación de qué aprendió ni qué le costó",
        "Tiene una portada bonita con su avatar",
        "Está organizado por trimestres"
      ] },
      wrong: [1],
      fb: "Un portafolio es selección de evidencias + reflexión (qué aprendí, qué me costó, qué haré después). Si solo es un almacén, no es portafolio." },
    { id: "4c", type: "ordena", npc: "Pescador Teo", look: 4, pos: [4, 10],
      title: "Coevaluación paso a paso",
      text: "Ordena los pasos para introducir la coevaluación en el aula.",
      items: [
        "Compartir los criterios y modelar con un ejemplo",
        "Practicar con un trabajo anónimo de otro curso",
        "Coevaluar el trabajo de un compañero con la rúbrica",
        "Dar feedback: «dos estrellas y un deseo»",
        "Revisar y mejorar el propio trabajo",
        "Autoevaluarse y fijar una meta"
      ],
      fb: "Primero se aprende a evaluar (modelado y práctica segura), luego se coevalúa, se mejora y se cierra con autoevaluación." },
    { id: "4d", type: "abierta", npc: "Espíritu del lago", look: 9, pos: [15, 10],
      title: "Preguntas para el diario",
      text: "Tu clase trabaja por retos y casi no reflexiona sobre sus dificultades.",
      prompt: "Escribe 3 preguntas para un diario reflexivo al final de cada reto.",
      modelo: "1) ¿Qué he aprendido hoy que antes no sabía hacer? 2) ¿Qué me ha costado más y qué hice para resolverlo? 3) ¿Qué voy a hacer diferente en el próximo reto?",
      checklist: ["Una pregunta mira lo aprendido", "Una pregunta mira las dificultades o estrategias", "Una pregunta mira hacia delante (próximo paso)"] },
    { id: "4e", type: "recurso", npc: "Cofre de recursos", look: 8, pos: [10, 7],
      title: "Portafolios digitales",
      text: "Mira un ejemplo de portafolio con Sway o el artículo sobre portafolio y Flipped Classroom.",
      links: [
        { label: "Ejemplo de portafolio en Sway", url: "https://sway.cloud.microsoft/Q84baAc1Mtb6hbe7?ref=Link" },
        { label: "Portafolio digital y Flipped Classroom", url: "https://www.evirtualplus.com/el-portafolio-digital-como-una-estrategia-de-flipped-classroom/" },
        { label: "Colección en Wakelet", url: "https://wakelet.com/wake/FRDErmVTFgbV5MhkYK5S" }
      ],
      question: "¿Qué convierte un portafolio en instrumento de EVALUACIÓN formativa?",
      options: [
        { t: "Que esté en una plataforma digital.", ok: false },
        { t: "Que el alumnado seleccione evidencias, reflexione sobre su progreso y reciba feedback para mejorar.", ok: true },
        { t: "Que tenga muchos trabajos.", ok: false }
      ],
      fb: "La herramienta da igual (Sway, Sites, Canva, Genially...): lo que importa es selección + reflexión + feedback." }
  ]
},
{
  id: 5, name: "Cueva del Eco", tema: "Tema 5 · Feedback efectivo",
  theme: "cave", door: [1, 5],
  intro: "En esta cueva todo lo que dices vuelve... pero solo el feedback claro, específico, continuo y comprensible ilumina el camino. Feed-up, feedback y feed-forward.",
  challenges: [
    { id: "5a", type: "analiza", npc: "Minero Gus", look: 4, pos: [5, 4],
      title: "¿Cuál ilumina?",
      text: "Cuatro comentarios sobre el mismo informe. Toca el que SÍ es feedback efectivo con feed-forward.",
      doc: { title: "Comentarios al informe de Sara", lines: [
        "«¡Muy bien! Sigue así 😊»",
        "«Un 6. Revisa todo.»",
        "«Tu introducción plantea bien el problema. En el apartado 3 das recomendaciones sin justificar: la próxima vez, acompaña cada una con un dato, como hiciste en el apartado 2.»",
        "«Está mal organizado.»"
      ] },
      wrong: [2], pickRight: true,
      fb: "Específico (dice qué está bien y qué no), comprensible, y mira hacia delante con un paso concreto (feed-forward)." },
    { id: "5b", type: "clasifica", npc: "Murciélago Eco", look: 10, pos: [15, 4],
      title: "Feed-up, feedback, feed-forward",
      text: "Clasifica cada acción en su momento del ciclo.",
      cats: ["Feed-up (¿adónde voy?)", "Feedback (¿cómo voy?)", "Feed-forward (¿qué sigue?)"],
      items: [
        { t: "Compartir la meta y los criterios antes de empezar", c: 0 },
        { t: "Mostrar un ejemplo de producto final de calidad", c: 0 },
        { t: "«Tu gráfico no indica las unidades en el eje Y»", c: 1 },
        { t: "«Has usado bien dos fuentes para justificar»", c: 1 },
        { t: "«En el próximo informe, revisa las unidades con esta lista»", c: 2 },
        { t: "Acordar una meta de mejora para la siguiente tarea", c: 2 }
      ],
      fb: "Hattie y Timperley: ¿hacia dónde voy?, ¿cómo voy?, ¿cuál es el siguiente paso?" },
    { id: "5c", type: "abierta", npc: "Eco de la cueva", look: 9, pos: [4, 10],
      title: "Reescribe el eco",
      text: "Un docente escribió en un trabajo: «Mal organizado. Un 5.»",
      prompt: "Reescríbelo como feedback efectivo (claro, específico, comprensible y con un próximo paso).",
      modelo: "«Tus ideas sobre hábitos saludables son buenas y los ejemplos del deporte están muy bien elegidos. Ahora mismo cuesta seguirlas porque saltan de un tema a otro. Para la versión final, agrupa las ideas en tres bloques (alimentación, descanso, ejercicio) y empieza cada uno con una frase que lo presente.»",
      checklist: ["Empiezo por algo concreto que está bien", "Digo exactamente qué mejorar (no «todo»)", "Doy un paso concreto para la próxima vez", "Se entiende sin explicaciones extra"] },
    { id: "5d", type: "situacion", npc: "Guía Lúa", look: 7, pos: [15, 10],
      title: "Siempre los mismos errores",
      text: "CASO DE EXAMEN: Corriges y escribes comentarios, pero tus alumnos repiten los mismos errores. A algunos les cuesta interpretar las indicaciones y otros necesitan apoyos visuales. ¿Qué haces?",
      options: [
        { t: "Escribo comentarios más largos y detallados.", ok: false, fb: "Si ya no entienden el texto, más texto no ayuda." },
        { t: "Combino formatos (audio, vídeo corto con la pantalla, anotaciones visuales) y dejo tiempo en clase para aplicar el feedback y comprobar la mejora.", ok: true, fb: "¡Eso es! Formatos accesibles (textual, visual, sonoro, audiovisual) + tiempo para usar el feedback. Si no se usa, no sirve." },
        { t: "Pongo solo la nota: los comentarios no los leen.", ok: false, fb: "Justo al revés: hay que conseguir que el feedback se lea y se use." },
        { t: "Repito la explicación de toda la unidad.", ok: false, fb: "No es personalizado ni se centra en el error de cada uno." }
      ] },
    { id: "5e", type: "recurso", npc: "Cofre de recursos", look: 8, pos: [10, 7],
      title: "Feedback en acción",
      text: "Mira un recurso del tema. El kamishibai en Padlet es de Jero (¡feedback visual entre iguales!).",
      links: [
        { label: "Fundamentos y estrategias para un feedback escrito", url: "https://domingochica.com/fundamentos-y-estrategias-para-un-feedback-escrito/" },
        { label: "Padlet de Jero: Kamishibai 4.º Primaria", url: "https://padlet.com/jerogarcia89/kamishibai-de-4-de-primaria-cuentos-populares-2lj8g7lv3js6p5lr" },
        { label: "Vídeo: Feedforward", url: "https://www.youtube.com/watch?v=k1uOJ36Tkyc" }
      ],
      prompt: "Imagina que comentas un kamishibai del Padlet. Escribe un feedback de 2 frases: una fortaleza concreta y un próximo paso.",
      modelo: "«Las ilustraciones de tu kamishibai cuentan la historia sin necesidad de texto, ¡muy bien! Para la próxima, prueba a cambiar el tono de voz en cada personaje para que el público los distinga.»" }
  ]
},
{
  id: 6, name: "Isla Gamificada", tema: "Tema 6 · Evaluación gamificada",
  theme: "island", door: [1, 9],
  intro: "Puntos, insignias, niveles... En esta isla el juego solo vale si deja ver lo que se aprende. Mecánicas, dinámicas y narrativa al servicio de la evaluación.",
  challenges: [
    { id: "6a", type: "situacion", npc: "Capitana Mai", look: 3, pos: [5, 4],
      title: "Cazadores de puntos",
      text: "CASO DE EXAMEN: Has gamificado tu aula con misiones, puntos e insignias. Participan más, pero algunos solo persiguen recompensas y no saben qué están aprendiendo. ¿Qué cambias?",
      options: [
        { t: "Doy más puntos para que sigan motivados.", ok: false, fb: "Refuerza el problema: motivación extrínseca sin aprendizaje visible." },
        { t: "Vinculo cada misión e insignia a un criterio, las insignias se ganan con evidencias, añado una reflexión al subir de nivel y un mapa de progreso de aprendizajes (no solo un ranking).", ok: true, fb: "¡Eso es! Mecánicas que recogen evidencias, feedback y progreso visible. El juego al servicio de la evaluación." },
        { t: "Quito la gamificación: no funciona.", ok: false, fb: "El problema no es el juego, es el diseño de la evaluación dentro del juego." },
        { t: "Hago un ranking público para que compitan más.", ok: false, fb: "Puede desmotivar a quien va por detrás y no dice nada del aprendizaje." }
      ] },
    { id: "6b", type: "clasifica", npc: "Loro Pixel", look: 10, pos: [15, 4],
      title: "Mecánicas, dinámicas, narrativa",
      text: "Clasifica cada elemento del juego.",
      cats: ["Mecánica", "Dinámica", "Narrativa"],
      items: [
        { t: "Puntos de experiencia", c: 0 },
        { t: "Insignias y niveles", c: 0 },
        { t: "Sensación de progreso", c: 1 },
        { t: "Colaboración entre equipos", c: 1 },
        { t: "Rescatar la biblioteca perdida del reino", c: 2 },
        { t: "Cada alumno es un explorador con su diario de viaje", c: 2 }
      ],
      fb: "Mecánicas = reglas y elementos (puntos, insignias). Dinámicas = lo que provocan (progreso, colaboración, emoción). Narrativa = la historia que da sentido." },
    { id: "6c", type: "situacion", npc: "Mercader Kai", look: 4, pos: [4, 10],
      title: "Plataforma A o B",
      text: "CASO DE EXAMEN: Vas a usar una plataforma para evaluar el progreso en retos. A: puntos, insignias y clasificaciones. B: progreso por criterios, comentarios del docente y espacio de reflexión del alumnado. ¿Cuál y por qué?",
      options: [
        { t: "A, porque motiva más y es más divertida.", ok: false, fb: "Puede motivar, pero no informa de QUÉ se aprende ni ayuda a mejorar." },
        { t: "B, porque recoge evidencias por criterio, permite feedback y autorregulación. (Puedo añadir alguna mecánica de A, pero ligada a criterios.)", ok: true, fb: "¡Bien! Justificas desde la evaluación formativa y no descartas el juego: lo pones a su servicio." },
        { t: "Da igual, lo importante es usar tecnología.", ok: false, fb: "La herramienta nunca es neutral: depende de para qué la uses." }
      ] },
    { id: "6d", type: "situacion", npc: "Exploradora Zoe", look: 6, pos: [15, 10],
      title: "Cada uno a su ritmo",
      text: "CASO DE EXAMEN: En tu aventura gamificada unos avanzan muy rápido y otros necesitan más tiempo y apoyo. ¿Cómo adaptas la evaluación?",
      options: [
        { t: "Todos la misma misión al mismo tiempo; quien no llegue, suspende.", ok: false, fb: "No atiende a la diversidad de ritmos." },
        { t: "Mismos objetivos para todos, con itinerarios por niveles, misiones de refuerzo y de ampliación, ayudas (pistas) y varias formas de demostrar lo aprendido.", ok: true, fb: "¡Eso es! Personalización y accesibilidad sin perder los objetivos comunes." },
        { t: "A los rápidos les doy más misiones iguales para que esperen.", ok: false, fb: "Más de lo mismo no es enriquecer. La ampliación debe ser más profunda, no más larga." }
      ] },
    { id: "6e", type: "recurso", npc: "Cofre de recursos", look: 8, pos: [10, 7],
      title: "Gamification Model Canvas",
      text: "Abre el Gamification Model Canvas y las herramientas del tema. ¡Y mira cómo lo hace Jero en @NimoLearn!",
      links: [
        { label: "Gamification Model Canvas (PDF)", url: "http://gecon.es/wp-content/uploads/2016/04/gamification_model_canvas_v02.pdf" },
        { label: "Herramientas para gamificar (El Maestro Manu)", url: "https://elmaestromanu.com/herramientas-para-gamificar/" },
        { label: "MyClassGame", url: "https://www.myclassgame.es/" },
        { label: "@NimoLearn en X", url: "https://x.com/NimoLearn/status/1383397094107406336" }
      ],
      question: "En el Gamification Model Canvas, ¿por dónde conviene empezar a diseñar?",
      options: [
        { t: "Por elegir las insignias más bonitas.", ok: false },
        { t: "Por los objetivos y los comportamientos que queremos provocar en los jugadores (alumnado).", ok: true },
        { t: "Por la plataforma digital.", ok: false }
      ],
      fb: "Primero el para qué y el quién; las mecánicas y la plataforma vienen después." }
  ]
},
{
  id: 7, name: "Observatorio de Datos", tema: "Tema 7 · Análisis de resultados e IA",
  theme: "observatory", door: [18, 5],
  intro: "Bajo las estrellas, los datos cuentan historias... si sabes leerlos. Técnicas de recogida, analítica e IA, siempre con criterio docente y protección de datos.",
  challenges: [
    { id: "7a", type: "clasifica", npc: "Astrónoma Vera", look: 6, pos: [5, 4],
      title: "Técnicas en su momento",
      text: "Clasifica cada técnica del tema según cuándo la usarías sobre todo.",
      cats: ["Antes (diagnóstica)", "Durante", "Al final (comunicar)"],
      items: [
        { t: "KPSI", c: 0 },
        { t: "Q-SORT", c: 0 },
        { t: "Verdadero/falso argumentado", c: 0 },
        { t: "Pregunta bisagra", c: 1 },
        { t: "Pase de salida", c: 1 },
        { t: "Parada de 3 minutos", c: 1 },
        { t: "Informe cualitativo", c: 2 },
        { t: "Autoinforme del alumnado", c: 2 }
      ],
      fb: "Diagnóstica para ver ideas previas, microevidencias durante el proceso y formatos de retorno con sentido al final." },
    { id: "7b", type: "situacion", npc: "Robot Dato", look: 11, pos: [15, 4],
      title: "Lee los datos",
      text: "CASO DE EXAMEN: 25 alumnos tras una actividad de resolución de problemas.\n• Identifica los datos del problema: 22/25 ✔\n• Elige la estrategia adecuada: 10/25 ✔\n• Comunica el resultado con unidades: 19/25 ✔\n¿Qué decisión tomas?",
      options: [
        { t: "Repetir toda la unidad desde el principio.", ok: false, fb: "Los datos dicen que el problema está en UN criterio. No hace falta repetirlo todo." },
        { t: "Centrar la siguiente sesión en elegir estrategias: modelado con ejemplos resueltos, grupos pequeños con quienes no lo lograron y reto de ampliación para el resto.", ok: true, fb: "¡Eso es! Del dato a la decisión: intervención focalizada y personalizada." },
        { t: "Poner nota y pasar al siguiente tema.", ok: false, fb: "Recoger datos sin usarlos para decidir no es evaluación formativa." },
        { t: "Felicitar al grupo: la mayoría va bien.", ok: false, fb: "Más de la mitad falla en la estrategia: es la clave del problema." }
      ] },
    { id: "7c", type: "situacion", npc: "IA Lumen", look: 11, pos: [4, 10],
      title: "La IA se equivoca",
      text: "CASO DE EXAMEN: Usas una IA que analiza respuestas y propone comentarios. Algunos son demasiado generales y otros señalan errores que NO están en los trabajos. ¿Qué procedimiento estableces?",
      options: [
        { t: "Dejar de usarla para siempre.", ok: false, fb: "Puede ser útil como apoyo; el problema es usarla sin supervisión." },
        { t: "La IA propone un borrador; yo reviso cada comentario contra la rúbrica y las evidencias del trabajo, contextualizo, corrijo lo que falle y decido. Sin datos personales.", ok: true, fb: "¡Eso es! IA como apoyo, el criterio pedagógico es del docente y con uso ético y responsable." },
        { t: "Enviar los comentarios tal cual: la IA ahorra tiempo.", ok: false, fb: "Delegar la decisión evaluativa en la IA es justo el riesgo que pregunta el examen." },
        { t: "Pedirle a otra IA que revise la primera.", ok: false, fb: "Seguimos sin criterio docente en el proceso." }
      ] },
    { id: "7d", type: "situacion", npc: "Guardiana RGPD", look: 3, pos: [15, 10],
      title: "Datos con cuidado",
      text: "Quieres que una IA te ayude a analizar los trabajos de tu clase. ¿Qué haces con los datos del alumnado?",
      options: [
        { t: "Subo los trabajos con nombre y apellidos para que la IA los identifique mejor.", ok: false, fb: "Datos personales de menores en una herramienta externa: choca con el RGPD y la LOPDGDD." },
        { t: "Anonimizo los trabajos, uso herramientas autorizadas por el centro y la decisión final la tomo yo.", ok: true, fb: "¡Eso es! Minimización de datos, herramientas autorizadas y supervisión docente." },
        { t: "Pido a los alumnos que suban ellos sus trabajos a la IA que quieran.", ok: false, fb: "Trasladas el problema al alumnado y pierdes el control del uso de datos." }
      ] },
    { id: "7e", type: "abierta", npc: "Telescopio", look: 9, pos: [10, 7],
      title: "Crea una pregunta bisagra",
      text: "Una pregunta bisagra te dice en 1 minuto si puedes seguir o tienes que volver atrás. Cada opción incorrecta revela un error típico.",
      prompt: "Escribe una pregunta bisagra sobre evaluación (o tu materia) con 3 opciones y di qué error revela cada opción incorrecta.",
      modelo: "¿Qué es una evaluación formativa? A) La que se hace al final para poner nota (confunde con sumativa). B) La que se hace durante el proceso para ajustar la enseñanza y el aprendizaje (✔). C) La que hace siempre el alumnado (confunde con autoevaluación).",
      checklist: ["Solo hay una respuesta correcta", "Cada opción incorrecta corresponde a un error típico", "Se responde en menos de 1 minuto"],
      links: [
        { label: "Mathew: cuaderno de seguimiento", url: "https://mathew.ai/cuaderno-de-seguimiento" },
        { label: "Reflect (Microsoft)", url: "https://reflect.microsoft.com/es" }
      ] }
  ]
},
{
  id: 8, name: "Ciudadela del Plan", tema: "Tema 8 · Plan de evaluación integral",
  theme: "castle", door: [18, 9],
  intro: "La ciudadela solo se sostiene si todo encaja: objetivos, evidencias, criterios, instrumentos, momentos y adaptaciones. Bienvenida al plan integral.",
  challenges: [
    { id: "8a", type: "ordena", npc: "Arquitecto Íker", look: 4, pos: [5, 4],
      title: "Temporaliza la evaluación",
      text: "Ordena las fases de un plan de evaluación integral.",
      items: [
        "Evaluación inicial para conocer al grupo",
        "Ajustar objetivos, tareas e instrumentos al grupo",
        "Seguimiento con instrumentos variados (observación, coevaluación, portafolio)",
        "Feedback y oportunidades de mejora",
        "Evaluación final de los aprendizajes",
        "Analizar resultados y decidir cambios para la próxima vez"
      ],
      fb: "Inicial → ajuste → seguimiento → feedback → final → mejora del propio proceso. Un ciclo, no una línea." },
    { id: "8b", type: "situacion", npc: "Consejera Alba", look: 3, pos: [15, 4],
      title: "Tres profes, un proyecto",
      text: "CASO DE EXAMEN: Situación de aprendizaje interdisciplinar de 3 semanas. Cada docente usa instrumentos distintos y evalúa en momentos diferentes: el alumnado acumula entregas. ¿Qué propones?",
      options: [
        { t: "Que cada docente siga a lo suyo pero lo avise en clase.", ok: false, fb: "No resuelve la descoordinación ni la sobrecarga." },
        { t: "Un plan común: matriz que cruce criterios, evidencias e instrumentos; calendario compartido de entregas; rúbrica común para el producto final y evidencias que sirvan a varias materias.", ok: true, fb: "¡Eso es! Coherencia y coordinación: una evidencia puede valer para varios criterios y materias." },
        { t: "Un único examen final conjunto.", ok: false, fb: "Pierdes el proceso y la evaluación formativa." }
      ] },
    { id: "8c", type: "clasifica", npc: "Bardo DUA", look: 2, pos: [4, 10],
      title: "Los principios del DUA",
      text: "Clasifica cada medida según el principio del Diseño Universal para el Aprendizaje.",
      cats: ["Implicación (el porqué)", "Representación (el qué)", "Acción y expresión (el cómo)"],
      items: [
        { t: "Dejar elegir el tema del proyecto según sus intereses", c: 0 },
        { t: "Metas a corto plazo con feedback frecuente", c: 0 },
        { t: "Presentar la información en vídeo, texto e infografía", c: 1 },
        { t: "Glosario con pictogramas", c: 1 },
        { t: "Demostrar lo aprendido con un podcast, un mural o un texto", c: 2 },
        { t: "Plantillas y organizadores gráficos para planificar", c: 2 }
      ],
      fb: "Implicación (motivación), representación (formas de acceder a la información) y acción y expresión (formas de demostrar lo aprendido)." },
    { id: "8d", type: "situacion", npc: "Maestra Elena", look: 7, pos: [15, 10],
      title: "ACNEE, ACNEAE y altas capacidades",
      text: "CASO DE EXAMEN: En tu grupo hay alumnado con necesidades específicas de apoyo y alumnado de altas capacidades. Todos hacen lo mismo y se evalúan con un único instrumento. ¿Qué cambias?",
      options: [
        { t: "Para altas capacidades, el doble de ejercicios.", ok: false, fb: "Más cantidad no es enriquecimiento. Buscamos profundidad, creatividad y retos de mayor complejidad." },
        { t: "Mismos criterios de referencia, instrumentos y formatos variados, apoyos y ajustes para ACNEE/ACNEAE, y enriquecimiento en profundidad para AACC.", ok: true, fb: "¡Eso es! Evaluación inclusiva: variedad de instrumentos, ajustes razonables y retos de calidad." },
        { t: "Evaluar al alumnado con NEAE con una prueba aparte más fácil y sin criterios.", ok: false, fb: "Las adaptaciones deben tener criterios claros (los de su adaptación si la hay)." }
      ] },
    { id: "8e", type: "recurso", npc: "Cofre de recursos", look: 8, pos: [10, 7],
      title: "Planes de verdad",
      text: "Mira cómo se diseña la evaluación en proyectos reales del tema.",
      links: [
        { label: "Zombiología (proyecto gamificado)", url: "https://sites.google.com/view/zombiologia/home" },
        { label: "Sitio web de Elena Nubes", url: "https://sites.google.com/view/elenanubes/p%C3%A1gina-principal" },
        { label: "Claves de la gamificación con éxito (UOC)", url: "https://www.uoc.edu/es/news/2023/232-claves-de-la-gamificacion-en-educacion-con-exito" }
      ],
      prompt: "De lo que has visto, ¿qué elemento de su plan de evaluación te llevarías a tu propuesta del examen? Explícalo en 2-3 líneas.",
      modelo: "Ejemplo: me llevaría el uso de misiones ligadas a criterios con un diario de progreso, para que cada evidencia tenga feedback antes del producto final." }
  ]
}
];

// Torre final: dudas del foro + estrategia de examen
const TOWER = {
  id: 9, name: "Torre de las Dudas", tema: "Repaso final · Vuestras dudas del foro",
  theme: "tower", door: [10, 13],
  intro: "En lo alto de la torre os esperan las dudas que pedisteis en el foro para el último día. Subid juntos: aquí se gana el examen.",
  challenges: [] // se rellena en forum.js
};

// Banco de casos de examen (modelos reales de la asignatura) para el reto final
const EXAM_CASES = [
  "Un centro desarrolla proyectos interdisciplinares, pero la evaluación se centra en los productos finales y apenas recoge información sobre el proceso y la participación individual.",
  "Un equipo usa el aula invertida, pero parte del alumnado llega sin comprender los materiales previos y la evaluación solo comprueba aciertos y errores.",
  "En un centro con aprendizaje cooperativo, algunos estudiantes asumen casi todo el trabajo y otros participan poco y apenas reflexionan.",
  "La evaluación inicial es un cuestionario cuyos resultados apenas influyen en la planificación; el docente quiere una evaluación diagnóstica útil.",
  "El alumnado completa los retos de un trimestre pero apenas reflexiona sobre sus dificultades; el docente quiere incorporar un portafolio.",
  "Experiencia gamificada con puntos e insignias: algunos estudiantes solo persiguen recompensas y no comprenden qué aprenden.",
  "Una plataforma gamificada registra intentos, aciertos y tiempos: unos completan rápido sin consolidar, otros necesitan varios intentos.",
  "Una IA propone comentarios de mejora, pero algunos son genéricos y otros señalan errores inexistentes.",
  "Alumnado de Primaria prepara una exposición sobre hábitos saludables; solo reciben feedback tras la exposición definitiva.",
  "Situación de aprendizaje interdisciplinar de tres semanas: cada docente evalúa con instrumentos y momentos distintos.",
  "Aprendizaje-servicio para mejorar un espacio comunitario: el alumnado tiene conocimientos previos muy diferentes.",
  "Un grupo con NEAE y altas capacidades: todos hacen las mismas tareas y se evalúan con un único instrumento."
];

// Habitantes con dudas rápidas (dan monedas). 2 por mundo.
const QUICK = {
  1: [ { q: "«La evaluación inicial sirve sobre todo para poner la primera nota del trimestre.»", a: false, fb: "Su función es diagnóstica: conocer ideas previas y ajustar la planificación." },
       { q: "«La evaluación formadora busca que el alumnado regule su propio aprendizaje.»", a: true, fb: "Exacto: se apropia de los criterios y se autorregula." } ],
  2: [ { q: "«Una tarea es auténtica si se parece a lo que se hace fuera del aula y tiene un producto con sentido.»", a: true, fb: "Relevancia y autenticidad contextual." },
       { q: "«Evaluar por competencias es poner más exámenes tipo test.»", a: false, fb: "Se evalúa el desempeño en situaciones reales, con evidencias observables." } ],
  3: [ { q: "«Una rúbrica conviene darla al final para que no copien los criterios.»", a: false, fb: "¡Al revés! Se comparte antes para orientar y autorregular." },
       { q: "«Un indicador de logro debe ser observable.»", a: true, fb: "Si no se puede observar, no se puede evaluar con justicia." } ],
  4: [ { q: "«La coevaluación sustituye por completo la evaluación del docente.»", a: false, fb: "La complementa; el docente mantiene el criterio final." },
       { q: "«Un portafolio sin reflexión es solo un archivador.»", a: true, fb: "La reflexión sobre las evidencias es lo que lo convierte en herramienta de aprendizaje." } ],
  5: [ { q: "«El feed-forward mira hacia la próxima tarea.»", a: true, fb: "Responde a «¿qué hago ahora para mejorar?»." },
       { q: "«Un buen feedback es largo y corrige todos los errores a la vez.»", a: false, fb: "Mejor específico, priorizado y comprensible: pocos pasos claros." } ],
  6: [ { q: "«Las insignias deberían ligarse a evidencias de aprendizaje.»", a: true, fb: "Así el juego hace visible lo que se aprende." },
       { q: "«Un ranking público siempre aumenta la motivación de todo el grupo.»", a: false, fb: "Puede desmotivar a quien va por detrás. Mejor progreso individual y retos cooperativos." } ],
  7: [ { q: "«Tener muchos datos garantiza una evaluación formativa.»", a: false, fb: "Solo si se analizan y se convierten en decisiones pedagógicas." },
       { q: "«La IA puede proponer, pero la decisión evaluativa es del docente.»", a: true, fb: "Supervisión y criterio pedagógico siempre." } ],
  8: [ { q: "«En un plan integral, cada instrumento debe estar ligado a criterios y momentos concretos.»", a: true, fb: "Coherencia: objetivos-evidencias-criterios-instrumentos-feedback." },
       { q: "«Para altas capacidades, la mejor adaptación es dar más ejercicios.»", a: false, fb: "Enriquecimiento = más profundidad y complejidad, no más cantidad." } ],
  9: [ { q: "«En el examen, si contestas a los dos casos sin indicar cuál vale, se corrige solo el primero.»", a: true, fb: "Elige uno y dilo claramente." },
       { q: "«Si defines bien los conceptos pero no los relacionas con el caso, sacas la máxima nota.»", a: false, fb: "Sin relación con el caso o sin coherencia: máximo 0,5 puntos." } ]
};

// Tienda de atuendos (estilo tienda de disfraces). El primero es gratis.
const SKINS = [
  { id: "aprendiz", name: "Aprendiz", price: 0, shirt: "#9aa0a6", pants: "#5f6368", hat: null, desc: "Tal como llegas. ¡Todo por ganar!" },
  { id: "exploradora", name: "Exploradora", price: 120, shirt: "#5aa05a", pants: "#7a5a3a", hat: "cap", hatc: "#d9a441", desc: "Para recorrer los 8 mundos." },
  { id: "maga", name: "Maga del Feedback", price: 200, shirt: "#6c4bd1", pants: "#3b2a7a", hat: "wizard", hatc: "#6c4bd1", cape: "#3b2a7a", desc: "Convierte comentarios en magia." },
  { id: "caballero", name: "Caballero Rúbrica", price: 280, shirt: "#b8c0cc", pants: "#6f7b8a", hat: "helmet", hatc: "#d0d6de", desc: "Armadura de criterios claros." },
  { id: "pirata", name: "Pirata Gamificada", price: 360, shirt: "#e8e8e8", pants: "#2c3e8a", hat: "bandana", hatc: "#d63a3a", desc: "Busca tesoros... de aprendizaje." },
  { id: "astro", name: "Astronauta de Datos", price: 440, shirt: "#f2f2f2", pants: "#c9c9c9", hat: "space", hatc: "#9ad8ff", desc: "Lee los datos desde el espacio." },
  { id: "ninja", name: "Ninja Formativo", price: 520, shirt: "#2a2a3a", pants: "#2a2a3a", hat: "ninja", hatc: "#2a2a3a", desc: "Feedback rápido y certero." },
  { id: "robot", name: "Robot IA", price: 600, shirt: "#7f8fa6", pants: "#57606f", hat: "antenna", hatc: "#ff6b6b", desc: "Asistente... bajo supervisión docente." },
  { id: "zorro", name: "Zorro Nimo", price: 760, shirt: "#f15a24", pants: "#ffffff", hat: "fox", hatc: "#f15a24", desc: "El traje oficial de @NimoLearn." },
  { id: "leyenda", name: "Leyenda Dorada", price: 960, shirt: "#f5c542", pants: "#b8860b", hat: "crown", hatc: "#ffd700", cape: "#c0392b", desc: "Solo para quien domina la evaluación." }
];

const TEMA_RESUMEN = {
  1: { t: "Evaluación como aprendizaje", ideas: ["Evaluar no es algo del final: forma parte de la enseñanza y sirve para aprender.", "Tres momentos: inicial (de dónde parten), continua (cómo avanzan) y final (qué han logrado).", "Tres funciones: diagnóstica, reguladora (ajustar la enseñanza a tiempo) y motivadora.", "Ciclo: recoger evidencias → analizarlas → tomar decisiones de mejora.", "Formativa (para mejorar) frente a sumativa (para calificar); formadora = el alumnado se autorregula.", "Auto, co y heteroevaluación dan autonomía y metacognición. Evaluar también es incluir: adaptar sin bajar los criterios."] },
  2: { t: "Tareas competenciales", ideas: ["Evaluar competencias es valorar cómo el alumnado usa conocimientos, habilidades y actitudes en situaciones reales.", "Tarea auténtica: problema real, producto con sentido y destinatario real.", "Criterios de relevancia y autenticidad: conectar con el contexto del alumnado y evitar ejercicios descontextualizados.", "Formatos: problemas reales, proyectos y simulaciones.", "Alinear qué se evalúa, cómo se evalúa y para qué se evalúa.", "La retroalimentación continua y la auto/coevaluación fortalecen la autorregulación."] },
  3: { t: "Criterios y rúbricas", ideas: ["La evaluación es una herramienta de desarrollo, no solo de calificación.", "Coherencia: propósito ↔ estrategia ↔ instrumento.", "Criterios e indicadores de logro observables, compartidos y en lenguaje del alumnado.", "Rúbricas analíticas (por criterios) y holísticas (visión global), usadas desde el inicio con fin formativo.", "Listas de cotejo para el seguimiento continuo (sí/no, se observa/no se observa).", "Rúbricas digitales cuando ayudan; auto y coevaluación con las mismas rúbricas."] },
  4: { t: "Coevaluación y autoevaluación", ideas: ["Evaluación compartida: el alumnado participa evaluándose y evaluando a sus iguales.", "Autoevaluación y coevaluación en ABP, ABR, ABJ, gamificación o flipped learning, con preguntas guía.", "Instrumentos: escalas, rúbricas compartidas, diarios reflexivos, listas de cotejo, dianas.", "Estrategias de reflexión crítica: DAFO, 3R, contrastes, revisar el propio feedback, horizonte de logro.", "Portafolio digital: reúne evidencias, reflexiones y metas, y muestra el progreso.", "Formar al alumnado para evaluar con criterios evita que puntúen por amistad."] },
  5: { t: "Feedback efectivo", ideas: ["El feedback es un diálogo: claro, continuo, específico y comprensible.", "Feed-up: ¿adónde voy? (metas y criterios).", "Feedback: ¿cómo voy? (lo logrado y lo que falta).", "Feed-forward: ¿qué hago después? (próximos pasos concretos).", "Formatos accesibles: texto, imagen, audio y vídeo, para personalizar la devolución.", "Dejar tiempo para usar el feedback (revisión guiada); si no se usa, no sirve."] },
  6: { t: "Evaluación gamificada", ideas: ["La gamificación evalúa, no solo motiva: debe llevar a la autorregulación y la mejora.", "Elementos: mecánicas (puntos, insignias, niveles), dinámicas y narrativa.", "Los puntos e insignias deben estar ligados a criterios de aprendizaje.", "Gamification Model Canvas para planificar el proyecto gamificado.", "Adaptar a distintos perfiles y ritmos: retos por niveles, rutas alternativas.", "Plataformas digitales para el seguimiento y el feedback. Riesgo: que solo importen las recompensas."] },
  7: { t: "Análisis de resultados", ideas: ["El feedback regula el aprendizaje: los datos solo valen si se usan para decidir.", "Diagnóstico de ideas previas: KPSI, Q-SORT, verdadero/falso argumentado, rutina 3-2-1.", "Seguimiento en el proceso: preguntas bisagra, tickets de salida, parada de 3 minutos.", "Decidir con evidencias: avanzar, reforzar o reorientar la enseñanza.", "Comunicar el progreso con informes cualitativos, entrevistas o autoinformes, no solo un boletín.", "IA y herramientas digitales como apoyo, siempre con supervisión docente y protección de datos."] },
  8: { t: "Plan de evaluación integral", ideas: ["Un plan integral alinea objetivos, tareas, criterios, instrumentos y competencias.", "Parte del conocimiento real del grupo.", "Combina instrumentos: rúbricas, portafolios, observación, coevaluación, dinámicas gamificadas.", "Temporaliza y secuencia: qué se evalúa en cada momento (inicio, proceso y final) y quién lo hace.", "Inclusión: DUA (múltiples formas de implicación, representación y expresión) y adaptaciones para ACNEE, ACNEAE y altas capacidades.", "Coordinación docente para evitar la sobrecarga de pruebas."] }
};
const CAMPUS = {
  temas: "https://campusvirtual.educacion.unir.net/mod/lti/view.php?id=362083",
  docs: "https://campusvirtual.educacion.unir.net/mod/folder/view.php?id=372619",
  clases: "https://campusvirtual.educacion.unir.net/mod/lti/view.php?id=362086",
  clasePdfs: {4: [{ label: "Clase 10 · Tema 4 (problema 2)", url: "https://campusvirtual.educacion.unir.net/pluginfile.php/647035/mod_folder/content/0/Clase%2010%20-%20Tema%204%20-%20problema%202.pdf" }], 5: [{ label: "Clase 11 · Tema 5 (problema 1)", url: "https://campusvirtual.educacion.unir.net/pluginfile.php/647035/mod_folder/content/0/Clase%2011%20-%20Tema%205%20-%20Problema%201.pdf" }, { label: "Clases 12 y 13 · Tema 5 (problema 2)", url: "https://campusvirtual.educacion.unir.net/pluginfile.php/647035/mod_folder/content/0/Clase%2012%20y%2013%20-%20Tema%205%20-%20Problema%202.pdf" }, { label: "5.4 Formatos y herramientas de retroalimentación", url: "https://campusvirtual.educacion.unir.net/pluginfile.php/647035/mod_folder/content/0/5.4_Formatos_y_herramientas_de_retroalimentacion.pdf" }], 6: [{ label: "Clases 14 y 15 · Tema 6 y examen", url: "https://campusvirtual.educacion.unir.net/pluginfile.php/647035/mod_folder/content/0/Clase%2014%20y%2015%20-%20Tema%206%20y%20examen.pdf" }], 7: [{ label: "Clase 17 · Tema 7 (problema 1)", url: "https://campusvirtual.educacion.unir.net/pluginfile.php/647035/mod_folder/content/0/Clase%2017%20-%20Tema%207%20-%20Problema%201.pdf" }], 8: [{ label: "Clase 18 · Tema 8 (problema 1)", url: "https://campusvirtual.educacion.unir.net/pluginfile.php/647035/mod_folder/content/0/Clase%2018%20-%20Tema%208%20-%20Problema%201.pdf" }]},
  videos: { 1: "https://unir.cloud.panopto.eu/Panopto/Pages/Embed.aspx?id=19d29da8-cb87-48ac-b24c-b3a70143e7ed", 2: "https://unir.cloud.panopto.eu/Panopto/Pages/Embed.aspx?id=4472ed95-2255-400b-8ebd-b3a8016308f0", 3: "https://unir.cloud.panopto.eu/Panopto/Pages/Embed.aspx?id=43561d4a-feb2-48dd-87b2-b3a90142e615", 4: "https://unir.cloud.panopto.eu/Panopto/Pages/Embed.aspx?id=03a86816-cb34-4291-b9a2-b3a9015aa220", 5: "https://unir.cloud.panopto.eu/Panopto/Pages/Embed.aspx?id=b2bee01c-4b2f-42ac-8d7f-b3aa011d566f", 6: "https://unir.cloud.panopto.eu/Panopto/Pages/Embed.aspx?id=20e80a23-b7d5-4cf8-a67b-b3ab00acef87", 7: "https://unir.cloud.panopto.eu/Panopto/Pages/Embed.aspx?id=24123a19-569e-4ab6-bc35-b3ab00bc441e", 8: "https://unir.cloud.panopto.eu/Panopto/Pages/Embed.aspx?id=3e1fd945-6b48-4b2f-8480-b3ab00d265a9" }
};
const PETS = [
  { id: "miau", name: "Piskis", price: 140, power: "coins", desc: "Encuentra monedas: +3 🪙 extra en cada reto." },
  { id: "gotita", name: "Gotita", price: 220, power: "veiled", desc: "Mira de reojo la buena respuesta (sin decirla) una vez por reto." },
  { id: "zorrito", name: "Zorrito Nimo", price: 300, power: "hint", desc: "Te da una pista del concepto clave antes de responder." },
  { id: "buho", name: "Búho Sabio", price: 360, power: "links", desc: "Te lleva al tema, al vídeo del campus y a la Documentación." },
  { id: "bip", name: "Bip", price: 480, power: "remove", desc: "Tacha una opción incorrecta en cada reto." },
  { id: "chispa", name: "Jeyu", price: 640, power: "heal", desc: "Recupera 1 ❤️ cada vez que superas un reto." }
];

// Casos prácticos elaborados (3 opciones, una correcta). Sirven en los mundos (NPC «Caso práctico») y en los minijuegos.
const CASOS = {
  1: [
    { q: "Marta empieza una unidad de fracciones en 5.º. Quiere saber de qué parte su grupo antes de planificar. ¿Qué hace mejor?", o: ["Pasa un KPSI y una pregunta abierta con un dibujo, y con eso ajusta las primeras sesiones.", "Pone un examen corto y usa la nota como 10 % de la evaluación final.", "Empieza por el tema 1 del libro, ya que todos lo han visto el curso pasado."], ok: 0, fb: "Evaluación inicial con función diagnóstica: recoge evidencias para decidir, no para calificar." },
    { q: "A mitad de un proyecto, Luis ve que medio grupo no entiende el concepto clave. ¿Qué función de la evaluación debería activar?", o: ["La reguladora: reajusta la enseñanza ya, con una explicación distinta y una tarea de refuerzo.", "La sumativa: lo apunta para bajar la nota final a quien no lo entienda.", "Ninguna: espera al examen final para comprobar si lo han entendido."], ok: 0, fb: "Evaluar durante el proceso sirve para regular a tiempo (recoger → analizar → decidir)." },
    { q: "¿Cuál de estas prácticas convierte la evaluación en formadora?", o: ["El alumnado usa los criterios para revisar su borrador y decide qué mejorar antes de entregarlo.", "La profesora corrige todo con bolígrafo rojo y devuelve la nota.", "Se hace un test final con preguntas cerradas para todo el grupo."], ok: 0, fb: "Formadora = el alumnado se apropia de los criterios y autorregula su aprendizaje." }
  ],
  2: [
    { q: "Hay que evaluar la competencia matemática en un 6.º. ¿Qué tarea es más auténtica?", o: ["Presupuestar la excursión de fin de curso con precios reales y presentarlo a la dirección.", "Resolver 20 operaciones con decimales de la página 54.", "Copiar las reglas de la suma de decimales en el cuaderno."], ok: 0, fb: "Problema real, producto con sentido y destinatario real: eso es una tarea auténtica." },
    { q: "Un docente dice: «Mi tarea es competencial porque es en grupo». ¿Qué le falta casi seguro?", o: ["Un contexto real y que el alumnado movilice conocimientos, destrezas y actitudes para resolver algo.", "Más tiempo de clase para hacerla.", "Una nota numérica para cada miembro del grupo."], ok: 0, fb: "Agrupamiento ≠ competencia. Lo clave es movilizar saberes en una situación real." },
    { q: "En una tarea sobre el consumo de agua del centro, ¿qué criterio de evaluación está bien formulado?", o: ["Analiza datos reales de consumo y propone medidas justificadas para reducirlo.", "Trabaja bien y se porta bien en clase.", "Sabe el tema del agua."], ok: 0, fb: "Un criterio observable y ligado a la competencia; «trabaja bien» o «sabe» no se pueden evaluar con evidencias." }
  ],
  3: [
    { q: "Ana quiere valorar por separado la argumentación, la estructura y la ortografía de un texto. ¿Qué instrumento le encaja?", o: ["Una rúbrica analítica, con niveles de logro descritos para cada criterio.", "Una rúbrica holística con una sola nota global.", "Una lista de cotejo de sí/no sobre la portada."], ok: 0, fb: "Analítica = por criterios. Da información detallada para el feedback." },
    { q: "¿Cuándo es más útil compartir la rúbrica con el alumnado?", o: ["Al inicio de la tarea, para que sepan qué se espera y puedan autorregularse.", "Solo al final, junto con la nota.", "Nunca, porque así no copian los criterios."], ok: 0, fb: "Compartida desde el inicio, la rúbrica tiene un uso formativo." },
    { q: "Un docente evalúa una exposición oral solo con un examen escrito de teoría. ¿Qué falla?", o: ["La coherencia: el instrumento no recoge evidencias de lo que se quiere evaluar.", "Que el examen es demasiado corto.", "Nada, el examen escrito vale para cualquier cosa."], ok: 0, fb: "Coherencia propósito ↔ estrategia ↔ instrumento." }
  ],
  4: [
    { q: "En un ABP los equipos van a coevaluarse por primera vez. ¿Qué hace que salga bien?", o: ["Practicar antes con un ejemplo y una rúbrica compartida, con preguntas guía para dar comentarios.", "Que cada uno ponga una nota del 1 al 10 a sus compañeros sin más.", "Que lo hagan en secreto y la nota cuente un 50 %."], ok: 0, fb: "La coevaluación se entrena: criterios compartidos, modelo y preguntas guía." },
    { q: "Al final de un trimestre gamificado, ¿qué estrategia fomenta mejor la autoevaluación crítica?", o: ["Un diario reflexivo o un DAFO personal sobre su propio proceso, con metas para el siguiente.", "Una encuesta de satisfacción con caritas.", "Que el docente lea en voz alta las notas de todos."], ok: 0, fb: "Reflexión crítica sobre el propio proceso (DAFO, 3R, diarios)." },
    { q: "Un alumno se pone un 10 en todo en la autoevaluación. ¿Qué hace la docente?", o: ["Contrasta su valoración con evidencias y con la rúbrica en una breve conversación.", "Le pone un 0 por exagerar.", "Acepta el 10 sin más, porque es su opinión."], ok: 0, fb: "La autoevaluación se contrasta con evidencias y criterios: así aprende a ajustarla." }
  ],
  5: [
    { q: "¿Cuál de estos comentarios es un feedback más eficaz para un informe?", o: ["Tus datos están bien recogidos; te falta explicar qué significan. Añade una conclusión por cada gráfica.", "¡Muy bien! Sigue así.", "Regular. Un 6."], ok: 0, fb: "Específico, sobre lo logrado y lo que falta, con un próximo paso (feed-forward)." },
    { q: "Pablo da feedback detallado, pero el alumnado lo lee y lo olvida. ¿Qué cambio funcionaría mejor?", o: ["Dejar tiempo en clase para que usen el feedback y mejoren la tarea antes de la entrega final.", "Escribir comentarios todavía más largos.", "Dar el feedback solo al terminar el trimestre."], ok: 0, fb: "El feedback hay que poder usarlo: si no hay oportunidad de mejora, no regula." },
    { q: "«¿Adónde voy?», «¿cómo voy?» y «¿qué hago después?» corresponden a…", o: ["Feed-up, feedback y feed-forward.", "Evaluación inicial, final y extraordinaria.", "Autoevaluación, coevaluación y heteroevaluación."], ok: 0, fb: "Modelo de las tres preguntas del feedback (Hattie y Timperley)." }
  ],
  6: [
    { q: "En un aula gamificada todos acumulan insignias, pero no mejoran. ¿Qué cambiarías?", o: ["Ligar cada insignia a un criterio de aprendizaje y a evidencias concretas de logro.", "Dar más puntos para que se motiven más.", "Quitar las insignias y volver al examen."], ok: 0, fb: "Gamificar es evaluar: los elementos de juego deben ir ligados a criterios." },
    { q: "Para planificar un proyecto gamificado con sentido, ¿qué herramienta te ayuda?", o: ["El Gamification Model Canvas.", "Un ranking público semanal.", "Una plantilla de examen tipo test."], ok: 0, fb: "El Canvas ordena objetivos, perfiles, mecánicas, dinámicas y recursos." },
    { q: "Hay un ranking y los últimos se desconectan. ¿Qué haces?", o: ["Ofrecer retos a distintos ritmos, progreso individual y logros por mejora, no solo por posición.", "Hacer el ranking más grande y visible.", "Castigar con puntos negativos a los últimos."], ok: 0, fb: "Adaptar a perfiles y ritmos; que la mecánica no excluya." }
  ],
  7: [
    { q: "El ticket de salida muestra que el 70 % confunde área y perímetro. ¿Qué decisión tomas?", o: ["Reorientar la siguiente sesión con una actividad específica sobre esa confusión.", "Seguir con el temario; ya lo estudiarán para el examen.", "Bajar la nota a ese 70 %."], ok: 0, fb: "Los datos solo valen si se usan para decidir: avanzar, reforzar o reorientar." },
    { q: "¿Qué técnica te da evidencias rápidas en mitad de una clase?", o: ["Una pregunta bisagra con opciones que delaten los errores típicos.", "Un trabajo trimestral.", "Una entrevista a las familias."], ok: 0, fb: "Pregunta bisagra: diagnóstico inmediato para decidir sobre la marcha." },
    { q: "¿Cuál es una buena forma de conocer las ideas previas antes de empezar?", o: ["Un verdadero/falso argumentado o una rutina 3-2-1.", "Un examen final del tema.", "Una rúbrica de exposición oral."], ok: 0, fb: "KPSI, Q-SORT, V/F argumentado o 3-2-1 sirven para diagnosticar." }
  ],
  8: [
    { q: "Diseñas el plan de evaluación de una situación de aprendizaje. ¿Por dónde empiezas?", o: ["Por los objetivos y criterios, conociendo bien al grupo; luego eliges tareas e instrumentos coherentes.", "Por elegir el instrumento que te guste más.", "Por fijar la fecha del examen."], ok: 0, fb: "Plan integral: objetivos ↔ tareas ↔ criterios ↔ instrumentos ↔ competencias." },
    { q: "Hay alumnado con dislexia en el grupo. ¿Qué medida es coherente con el DUA en la evaluación?", o: ["Mantener los criterios y ofrecer varias formas de demostrar lo aprendido (oral, visual, escrita).", "Rebajar los criterios solo para ese alumnado.", "Evaluarlo igual, sin ninguna adaptación."], ok: 0, fb: "DUA: múltiples formas de acción y expresión, sin rebajar lo que se evalúa." },
    { q: "¿Qué combinación de instrumentos da una visión más completa del aprendizaje?", o: ["Portafolio, observación con rúbrica y coevaluación, en distintos momentos.", "Solo un examen final.", "Solo la nota de los deberes."], ok: 0, fb: "Combinar instrumentos, agentes y momentos (inicio, proceso y final)." }
  ]
};
