/**
 * Utilidades de fecha y hora locales para el registro exacto de entregas
 * y cálculo de semanas (Lunes a Viernes) sin desfases de zona horaria UTC.
 */

export const DIAS_SEMANA_CORTOS = ['Lun', 'Mar', 'Mié', 'Jue', 'Vie'];
export const DIAS_SEMANA_LARGOS = ['Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes'];

export function toLocalDateKey(date = new Date()) {
  const d = date instanceof Date ? date : new Date(date);
  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function parseLocalDateKey(dateKey) {
  const [year, month, day] = dateKey.split('-').map(Number);
  return new Date(year, month - 1, day, 12, 0, 0);
}

export function formatTimeExact(isoTimestamp) {
  if (!isoTimestamp) return '—';
  const d = new Date(isoTimestamp);
  return d.toLocaleTimeString('es-MX', {
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hour12: false,
  });
}

export function formatTimeShort(isoTimestamp) {
  if (!isoTimestamp) return '—';
  const d = new Date(isoTimestamp);
  return d.toLocaleTimeString('es-MX', {
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
  });
}

export function formatDateLong(dateKey) {
  if (!dateKey) return '';
  const d = parseLocalDateKey(dateKey);
  return d.toLocaleDateString('es-MX', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });
}

export function formatDateShort(dateKey) {
  if (!dateKey) return '';
  const d = parseLocalDateKey(dateKey);
  return d.toLocaleDateString('es-MX', {
    day: '2-digit',
    month: 'short',
  });
}

/**
 * Obtiene el lunes de la semana correspondiente a una fecha dada (YYYY-MM-DD).
 * Si es sábado o domingo, devuelve el lunes de esa misma semana que recién cursó.
 */
export function getMondayDateKey(referenceDateKey = toLocalDateKey()) {
  const d = parseLocalDateKey(referenceDateKey);
  const dayOfWeek = d.getDay(); // 0 = Dom, 1 = Lun ... 6 = Sáb
  const diffToMonday = dayOfWeek === 0 ? -6 : 1 - dayOfWeek;
  d.setDate(d.getDate() + diffToMonday);
  return toLocalDateKey(d);
}

export function addDaysToDateKey(dateKey, days) {
  const d = parseLocalDateKey(dateKey);
  d.setDate(d.getDate() + days);
  return toLocalDateKey(d);
}

/**
 * Devuelve los 5 días hábiles del comedor (Lunes a Viernes) a partir del lunes indicado.
 */
export function getWeekDays(mondayKey) {
  return DIAS_SEMANA_CORTOS.map((shortLabel, idx) => {
    const dateKey = addDaysToDateKey(mondayKey, idx);
    return {
      index: idx,
      shortLabel,
      longLabel: DIAS_SEMANA_LARGOS[idx],
      dateKey,
      shortDate: formatDateShort(dateKey),
    };
  });
}

export function formatWeekRange(mondayKey) {
  const fridayKey = addDaysToDateKey(mondayKey, 4);
  const start = parseLocalDateKey(mondayKey);
  const end = parseLocalDateKey(fridayKey);
  const startTxt = start.toLocaleDateString('es-MX', { day: 'numeric', month: 'short' });
  const endTxt = end.toLocaleDateString('es-MX', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
  return `${startTxt} – ${endTxt}`;
}
