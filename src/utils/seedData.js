import { addDaysToDateKey, getMondayDateKey, parseLocalDateKey, toLocalDateKey } from './dateUtils';

export const ORGANIZADORES = [
  {
    id: 'org-1',
    usuario: 'coordinacion',
    pin: '1234',
    nombre: 'Lic. Elena Morales Vega',
    cargo: 'Coordinadora de Becas Alimenticias',
  },
  {
    id: 'org-2',
    usuario: 'comedor',
    pin: '1234',
    nombre: 'Mtro. Carlos Rivera Soto',
    cargo: 'Encargado de Turno — Barra Principal',
  },
];

const INITIAL_STUDENTS = [
  {
    id: 'stu-1',
    matricula: '20231408',
    nombre: 'Valeria Hernández Ríos',
    carrera: 'Ingeniería de Software',
    semestre: 7,
    activo: true,
    fechaAlta: '2026-08-10',
  },
  {
    id: 'stu-2',
    matricula: '20220915',
    nombre: 'Diego Alejandro Mendoza Cruz',
    carrera: 'Ingeniería Civil',
    semestre: 8,
    activo: true,
    fechaAlta: '2026-08-10',
  },
  {
    id: 'stu-3',
    matricula: '20241132',
    nombre: 'Camila Sofía Ortega Reyes',
    carrera: 'Licenciatura en Nutrición',
    semestre: 5,
    activo: true,
    fechaAlta: '2026-08-12',
  },
  {
    id: 'stu-4',
    matricula: '20231840',
    nombre: 'Mateo Sebastián Vargas Luna',
    carrera: 'Ingeniería de Software',
    semestre: 7,
    activo: true,
    fechaAlta: '2026-08-12',
  },
  {
    id: 'stu-5',
    matricula: '20250421',
    nombre: 'Fernanda Guadalupe Castro Paz',
    carrera: 'Arquitectura',
    semestre: 3,
    activo: true,
    fechaAlta: '2026-08-14',
  },
  {
    id: 'stu-6',
    matricula: '20221679',
    nombre: 'Emiliano Torres Domínguez',
    carrera: 'Contaduría Pública',
    semestre: 9,
    activo: true,
    fechaAlta: '2026-08-14',
  },
  {
    id: 'stu-7',
    matricula: '20240755',
    nombre: 'Ximena Paola Navarro Solís',
    carrera: 'Psicología Educativa',
    semestre: 4,
    activo: true,
    fechaAlta: '2026-08-15',
  },
  {
    id: 'stu-8',
    matricula: '20230298',
    nombre: 'Santiago Iván Aguilar Mora',
    carrera: 'Ingeniería Mecatrónica',
    semestre: 6,
    activo: true,
    fechaAlta: '2026-08-15',
  },
  {
    id: 'stu-9',
    matricula: '20251064',
    nombre: 'Mariana Isabel Delgado Flores',
    carrera: 'Derecho',
    semestre: 2,
    activo: true,
    fechaAlta: '2026-08-17',
  },
  {
    id: 'stu-10',
    matricula: '20210883',
    nombre: 'Rodrigo Arturo Peña Salazar',
    carrera: 'Ingeniería Química',
    semestre: 9,
    activo: false,
    fechaAlta: '2026-08-10',
  },
];

function buildTimestamp(dateKey, hour, minute, second) {
  const d = parseLocalDateKey(dateKey);
  d.setHours(hour, minute, second, 0);
  return d.toISOString();
}

/**
 * Genera registros de entrega realistas anclados a la semana actual y semana pasada
 * para que tanto el reporte diario como el semanal muestren datos inmediatos.
 */
export function buildInitialSeed() {
  const todayKey = toLocalDateKey();
  const currentMonday = getMondayDateKey(todayKey);
  const prevMonday = addDaysToDateKey(currentMonday, -7);

  const entregas = [];
  let seq = 1;

  const pushMeal = (studentId, dateKey, hour, minute, second, encargado) => {
    entregas.push({
      id: `meal-seed-${seq++}`,
      studentId,
      dateKey,
      timestamp: buildTimestamp(dateKey, hour, minute, second),
      encargado,
    });
  };

  // Semana anterior (Lun a Vie) para historial comparativo
  const prevPatterns = [
    ['stu-1', [0, 1, 2, 3, 4]],
    ['stu-2', [0, 2, 3, 4]],
    ['stu-3', [0, 1, 2, 3, 4]],
    ['stu-4', [1, 2, 4]],
    ['stu-5', [0, 1, 3, 4]],
    ['stu-6', [0, 1, 2, 3]],
    ['stu-7', [0, 2, 4]],
    ['stu-8', [0, 1, 2, 3, 4]],
    ['stu-9', [1, 3, 4]],
  ];

  prevPatterns.forEach(([stuId, days], sIdx) => {
    days.forEach((dayOffset, dIdx) => {
      const dateKey = addDaysToDateKey(prevMonday, dayOffset);
      pushMeal(
        stuId,
        dateKey,
        12 + ((sIdx + dIdx) % 3),
        10 + ((sIdx * 7 + dIdx * 5) % 45),
        12 + ((sIdx * 11) % 40),
        dIdx % 2 === 0 ? ORGANIZADORES[0].nombre : ORGANIZADORES[1].nombre
      );
    });
  });

  // Semana actual hasta el día anterior a hoy
  const currentPatterns = [
    ['stu-1', [0, 1, 2, 3, 4]],
    ['stu-2', [0, 1, 3]],
    ['stu-3', [0, 1, 2, 3, 4]],
    ['stu-4', [0, 2, 3]],
    ['stu-5', [1, 2, 3, 4]],
    ['stu-6', [0, 1, 2]],
    ['stu-7', [0, 1, 3, 4]],
    ['stu-8', [0, 2, 4]],
    ['stu-9', [0, 1, 2, 3]],
  ];

  for (let offset = 0; offset < 5; offset++) {
    const dateKey = addDaysToDateKey(currentMonday, offset);
    if (dateKey < todayKey) {
      currentPatterns.forEach(([stuId, days], sIdx) => {
        if (days.includes(offset)) {
          pushMeal(
            stuId,
            dateKey,
            12 + ((sIdx + offset) % 3),
            8 + ((sIdx * 6 + offset * 9) % 48),
            15 + ((sIdx * 9) % 40),
            offset % 2 === 0 ? ORGANIZADORES[0].nombre : ORGANIZADORES[1].nombre
          );
        }
      });
    }
  }

  // Entregas ya registradas HOY (dejamos varios pendientes para que el usuario pruebe registrar en vivo)
  const todayDelivered = [
    ['stu-1', 12, 14, 28, ORGANIZADORES[0].nombre],
    ['stu-3', 12, 32, 5, ORGANIZADORES[0].nombre],
    ['stu-4', 13, 6, 44, ORGANIZADORES[1].nombre],
    ['stu-7', 13, 21, 19, ORGANIZADORES[1].nombre],
  ];

  todayDelivered.forEach(([stuId, h, m, s, enc]) => {
    pushMeal(stuId, todayKey, h, m, s, enc);
  });

  return {
    students: INITIAL_STUDENTS,
    meals: entregas,
  };
}
