const FIELDS = [
  [
    "fechaEvento",
    "Fecha del evento",
    "date"
  ],
  [
    "horaEvento",
    "Hora del evento",
    "time"
  ],
  [
    "fechaReporte",
    "Fecha del reporte",
    "date"
  ],
  [
    "horaReporte",
    "Hora del reporte",
    "time"
  ],
  [
    "area",
    "Área donde ocurrió",
    "area"
  ],
  [
    "turno",
    "Turno",
    [
      "MAÑANA",
      "TARDE",
      "NOCHE"
    ]
  ],
  [
    "trabajador",
    "Nombre del trabajador",
    "text"
  ],
  [
    "aviso",
    "Nombre y puesto de la persona a la que dieron aviso",
    "text",
    false
  ],
  [
    "puesto",
    "Puesto",
    "text"
  ],
  [
    "supervisor",
    "Supervisor responsable",
    "text"
  ],
  [
    "evento",
    "Tipo de evento",
    [
      "ACCIDENTE DE TRABAJO",
      "INCIDENTE SIN LESIÓN",
      "CASI ACCIDENTE",
      "CONDICIÓN INSEGURA",
      "ACTO INSEGURO"
    ]
  ],
  [
    "lesion",
    "Tipo de lesión",
    [
      "GOLPE O MORETÓN",
      "CORTADURA O HERIDA",
      "RASPADURA O RASGUÑO",
      "QUEMADURA",
      "TORCEDURA (ESGUINCE)",
      "DOLOR O LESIÓN MUSCULAR",
      "FRACTURA (HUESO ROTO)",
      "HINCHAZÓN",
      "APLASTAMIENTO O ATRAPAMIENTO",
      "LESIÓN EN LA CABEZA",
      "SANGRADO",
      "AFECTACIÓN EMOCIONAL (CRISIS DE PANICO O SUSTO INTENSO)",
      "OTRA LESIÓN",
      "NO PRESENTA LESIÓN"
    ],
    true,
    "multi"
  ],
  [
    "clasificacion",
    "Clasificación inicial",
    [
      "LESIÓN LEVE",
      "REQUIERE VALORACIÓN MEDICA",
      "CON INCAPACIDAD",
      "POR DETERMINAR"
    ]
  ],
  [
    "actividad",
    "¿Qué actividad realizaba el trabajador?",
    "textarea"
  ],
  [
    "que",
    "¿Qué ocurrió?",
    "textarea"
  ],
  [
    "como",
    "¿Cómo ocurrió?",
    "textarea"
  ],
  [
    "objeto",
    "¿Qué objeto o maquinaria estuvo involucrado?",
    "textarea"
  ],
  [
    "parte",
    "Parte lesionada del cuerpo",
    [
      "CABEZA O ROSTRO",
      "OJOS",
      "CUELLO",
      "ESPALDA",
      "PECHO O ABDOMEN",
      "BRAZO U HOMBRO",
      "MANOS O DEDOS",
      "PIERNA O RODILLA",
      "PIE O TOBILLO",
      "OTRA"
    ],
    true,
    "multi"
  ],
  [
    "testigos",
    "En caso de haber testigos mencione su nombre completo",
    "text"
  ],
  [
    "acciones",
    "Indique las acciones inmediatas tomadas tras el incidente",
    "textarea"
  ],
  [
    "eppAdecuado",
    "¿Se considera que el área de trabajo involucrada cuenta con equipo de protección personal adecuado?",
    [
      "Sí",
      "No",
      "Parcialmente"
    ]
  ],
  [
    "severidad",
    "Severidad preliminar estimada del evento (1 muy baja – 5 crítica)",
    [
      "1",
      "2",
      "3",
      "4",
      "5"
    ]
  ],
  [
    "riesgos",
    "Seleccione los factores de riesgo o causas raíz que contribuyeron al evento",
    [
      "Falta de orden y limpieza",
      "Herramienta o equipo defectuoso",
      "Falta de capacitación o procedimiento",
      "Distracción o error humano",
      "Incumplimiento de normas de seguridad",
      "Fatiga o exceso de horas laborales",
      "Otro"
    ],
    true,
    "multi"
  ],
  [
    "epp",
    "Indique el tipo de equipo de protección personal (EPP) que portaba el trabajador al momento del evento",
    [
      "Casco de seguridad",
      "Lentes o goggles de protección",
      "Calzado industrial",
      "Guantes de protección",
      "Protección auditiva",
      "Arnés de seguridad",
      "Ninguno"
    ],
    true,
    "multi"
  ],
  [
    "traslado",
    "¿Se requirió el traslado del trabajador a un centro médico u hospital?",
    [
      "Sí",
      "No"
    ]
  ]
];
