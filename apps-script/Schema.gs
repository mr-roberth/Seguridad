const FIELDS = [
  [
    "fechaEvento",
    "¿Cuándo ocurrió? · Fecha",
    "date"
  ],
  [
    "horaEvento",
    "Hora aproximada del evento",
    "time"
  ],
  [
    "fechaReporte",
    "Fecha del reporte (automática)",
    "date"
  ],
  [
    "horaReporte",
    "Hora del reporte (automática)",
    "time"
  ],
  [
    "area",
    "Área o departamento",
    "area"
  ],
  [
    "turno",
    "Turno del evento",
    [
      "MAÑANA",
      "TARDE",
      "NOCHE"
    ]
  ],
  [
    "trabajador",
    "Nombre de la persona involucrada",
    "text"
  ],
  [
    "puesto",
    "Puesto de la persona involucrada",
    "text"
  ],
  [
    "supervisor",
    "Supervisor del área",
    "text"
  ],
  [
    "evento",
    "¿Qué deseas reportar?",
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
    "¿Qué lesiones presenta?",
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
      "NO PRESENTA LESIÓN",
      "POR DETERMINAR"
    ],
    true,
    "multi"
  ],
  [
    "clasificacion",
    "Clasificación inicial de la lesión",
    [
      "LESIÓN LEVE",
      "REQUIERE VALORACIÓN MEDICA",
      "CON INCAPACIDAD",
      "POR DETERMINAR"
    ]
  ],
  [
    "actividad",
    "¿Qué actividad se realizaba?",
    "textarea"
  ],
  [
    "que",
    "Describe lo ocurrido o el riesgo observado",
    "textarea"
  ],
  [
    "como",
    "¿Cómo ocurrió?",
    "textarea"
  ],
  [
    "objeto",
    "Equipo, herramienta u objeto involucrado",
    "textarea",
    false
  ],
  [
    "parte",
    "¿Qué partes del cuerpo resultaron lesionadas?",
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
    "Nombre de los testigos, si los hubo",
    "text",
    false
  ],
  [
    "acciones",
    "¿Qué acciones inmediatas se tomaron?",
    "textarea"
  ],
  [
    "eppAdecuado",
    "¿El área cuenta con EPP adecuado?",
    [
      "Sí",
      "No",
      "Parcialmente"
    ],
    false
  ],
  [
    "severidad",
    "Severidad preliminar del evento (1 baja – 5 crítica)",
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
    "¿Qué factores de riesgo identificaste?",
    [
      "Falta de orden y limpieza",
      "Herramienta o equipo defectuoso",
      "Falta de capacitación o procedimiento",
      "Distracción o error humano",
      "Incumplimiento de normas de seguridad",
      "Fatiga o exceso de horas laborales",
      "Otro"
    ],
    false,
    "multi"
  ],
  [
    "epp",
    "¿Qué EPP utilizaba la persona?",
    [
      "Casco de seguridad",
      "Lentes o goggles de protección",
      "Calzado industrial",
      "Guantes de protección",
      "Protección auditiva",
      "Arnés de seguridad",
      "Ninguno"
    ],
    false,
    "multi"
  ],
  [
    "traslado",
    "¿Se requirió traslado a un centro médico?",
    [
      "Sí",
      "No"
    ]
  ],
  [
    "avisoNombre",
    "¿A quién se informó? · Nombre",
    "text",
    false
  ],
  [
    "avisoPuesto",
    "Puesto de la persona informada",
    "text",
    false
  ],
  [
    "aviso",
    "Persona informada (registro anterior)",
    "text",
    false
  ]
];
function applicable_(k,d){const e=d.evento,acc=e==='ACCIDENTE DE TRABAJO',incident=e==='INCIDENTE SIN LESIÓN'||e==='CASI ACCIDENTE',act=e==='ACTO INSEGURO',condition=e==='CONDICIÓN INSEGURA',known=acc||incident||act||condition;if(k==='evento')return true;if(!known)return false;if(['fechaReporte','horaReporte','aviso'].includes(k))return false;if(['lesion','clasificacion','traslado'].includes(k))return acc;if(k==='parte')return acc&&Array.isArray(d.lesion)&&d.lesion.some(x=>!['NO PRESENTA LESIÓN','POR DETERMINAR'].includes(x));if(k==='severidad')return acc||incident;if(['trabajador','puesto','epp'].includes(k))return !condition;if(k==='como')return acc||incident;if(k==='actividad')return !condition;return true}
function required_(f,d){if(!applicable_(f[0],d))return false;if(['trabajador','puesto'].includes(f[0]))return d.evento==='ACCIDENTE DE TRABAJO';if(f[0]==='clasificacion')return !((d.lesion||[]).includes('NO PRESENTA LESIÓN'));return f[3]!==false}
function selectedValid_(k,v){if(!Array.isArray(v))return true;const exclusive=k==='lesion'?['NO PRESENTA LESIÓN','POR DETERMINAR']:k==='epp'?['Ninguno']:[];return !v.some(x=>exclusive.includes(x))||v.length===1}
