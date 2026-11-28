import React, { useMemo, useState } from 'react';
import {
  Award,
  CalendarRange,
  ChevronLeft,
  ChevronRight,
  Download,
  Eye,
  Printer,
  Search,
  TrendingUp,
  Utensils,
  X,
} from 'lucide-react';
import { useDining } from '../context/DiningContext';
import {
  addDaysToDateKey,
  formatDateLong,
  formatTimeExact,
  formatTimeShort,
  formatWeekRange,
  getMondayDateKey,
  getWeekDays,
  toLocalDateKey,
} from '../utils/dateUtils';
import { downloadCsv, printCurrentReport } from '../utils/exportUtils';

export default function WeeklyStudentReport() {
  const { students, meals, trackExport } = useDining();

  const currentMonday = getMondayDateKey(toLocalDateKey());
  const [mondayKey, setMondayKey] = useState(currentMonday);
  const [search, setSearch] = useState('');
  const [levelFilter, setLevelFilter] = useState('all'); // 'all' | 'full' | 'partial' | 'none'
  const [detailRow, setDetailRow] = useState(null);

  const weekDays = useMemo(() => getWeekDays(mondayKey), [mondayKey]);

  const weeklySummary = useMemo(() => {
    const weekKeys = new Set(weekDays.map((d) => d.dateKey));
    const mealsByStuDate = new Map();

    meals.forEach((m) => {
      if (weekKeys.has(m.dateKey)) {
        mealsByStuDate.set(`${m.studentId}__${m.dateKey}`, m);
      }
    });

    return students
      .map((stu) => {
        const byDay = weekDays.map((day) => ({
          ...day,
          meal: mealsByStuDate.get(`${stu.id}__${day.dateKey}`) || null,
        }));
        const totalAttended = byDay.filter((d) => Boolean(d.meal)).length;
        return {
          student: stu,
          byDay,
          totalAttended,
          pct: Math.round((totalAttended / 5) * 100),
        };
      })
      .sort((a, b) => {
        if (b.totalAttended !== a.totalAttended) return b.totalAttended - a.totalAttended;
        return a.student.nombre.localeCompare(b.student.nombre, 'es');
      });
  }, [meals, students, weekDays]);

  const filteredRows = useMemo(() => {
    const q = search.trim().toLowerCase();
    return weeklySummary.filter((row) => {
      if (levelFilter === 'full' && row.totalAttended < 5) return false;
      if (
        levelFilter === 'partial' &&
        (row.totalAttended === 0 || row.totalAttended === 5)
      )
        return false;
      if (levelFilter === 'none' && row.totalAttended > 0) return false;

      if (!q) return true;
      return (
        row.student.nombre.toLowerCase().includes(q) ||
        row.student.matricula.toLowerCase().includes(q) ||
        row.student.carrera.toLowerCase().includes(q)
      );
    });
  }, [levelFilter, search, weeklySummary]);

  const totalMealsInWeek = useMemo(
    () => weeklySummary.reduce((acc, r) => acc + r.totalAttended, 0),
    [weeklySummary]
  );

  const activeRows = useMemo(
    () => weeklySummary.filter((r) => r.student.activo),
    [weeklySummary]
  );

  const avgMeals =
    activeRows.length > 0
      ? (
          activeRows.reduce((acc, r) => acc + r.totalAttended, 0) / activeRows.length
        ).toFixed(1)
      : '0.0';

  const fullAttendanceCount = useMemo(
    () => weeklySummary.filter((r) => r.totalAttended === 5).length,
    [weeklySummary]
  );

  const handleExportWeeklyCsv = () => {
    trackExport();
    const headers = [
      'Semana',
      'Matrícula',
      'Nombre del Alumno',
      'Carrera',
      'Estado Beca',
      ...weekDays.map((d) => `${d.shortLabel} (${d.dateKey})`),
      'Total Comidas en Semana',
      'Porcentaje de Asistencia',
    ];

    const rows = filteredRows.map((row) => [
      formatWeekRange(mondayKey),
      row.student.matricula,
      row.student.nombre,
      row.student.carrera,
      row.student.activo ? 'Activa' : 'Baja',
      ...row.byDay.map((d) =>
        d.meal ? `Sí (${formatTimeExact(d.meal.timestamp)})` : 'No asistió'
      ),
      `${row.totalAttended} de 5`,
      `${row.pct}%`,
    ]);

    downloadCsv(`reporte_semanal_alumnos_${mondayKey}.csv`, headers, rows);
  };

  return (
    <section aria-labelledby="weekly-report-heading">
      <div className="print-only">
        <h2>Comedor Universitario — Reporte Semanal por Alumno</h2>
        <p style={{ margin: 0 }}>Semana consultada: {formatWeekRange(mondayKey)}</p>
      </div>

      <div className="section-header">
        <div>
          <h1 id="weekly-report-heading">Reporte Semanal por Cada Alumno</h1>
          <p className="section-lead">
            Consulta cuántas veces asistió cada estudiante por su comida durante la semana y
            a qué hora se registró cada entrega.
          </p>
        </div>

        <div className="no-print" style={{ display: 'flex', gap: '0.6rem', flexWrap: 'wrap' }}>
          <button
            type="button"
            className="btn btn-secondary"
            onClick={handleExportWeeklyCsv}
          >
            <Download size={17} aria-hidden="true" />
            Exportar reporte semanal CSV
          </button>
          <button
            type="button"
            className="btn btn-primary"
            onClick={() => {
              trackExport();
              printCurrentReport();
            }}
          >
            <Printer size={17} aria-hidden="true" />
            Imprimir / Guardar PDF
          </button>
        </div>
      </div>

      {/* Navegador de semanas */}
      <div className="card no-print" style={{ marginBottom: '1.25rem' }}>
        <div
          style={{
            display: 'flex',
            flexWrap: 'wrap',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: '1rem',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem', flexWrap: 'wrap' }}>
            <button
              type="button"
              className="btn btn-secondary btn-sm"
              onClick={() => setMondayKey((k) => addDaysToDateKey(k, -7))}
            >
              <ChevronLeft size={17} aria-hidden="true" /> Semana anterior
            </button>

            <div className="role-pill tabular">
              <CalendarRange size={17} style={{ color: 'var(--accent-primary)' }} aria-hidden="true" />
              <span>{formatWeekRange(mondayKey)}</span>
            </div>

            <button
              type="button"
              className="btn btn-secondary btn-sm"
              onClick={() => setMondayKey((k) => addDaysToDateKey(k, 7))}
            >
              Semana siguiente <ChevronRight size={17} aria-hidden="true" />
            </button>

            {mondayKey !== currentMonday && (
              <button
                type="button"
                className="btn btn-ghost btn-sm"
                onClick={() => setMondayKey(currentMonday)}
              >
                Volver a semana actual
              </button>
            )}
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <label htmlFor="week-ref-date" className="form-label" style={{ margin: 0, fontSize: '0.88rem' }}>
              Elegir por fecha:
            </label>
            <input
              id="week-ref-date"
              type="date"
              className="input tabular"
              style={{ width: 'auto', minHeight: 38, padding: '0.3rem 0.65rem' }}
              value={mondayKey}
              onChange={(e) => {
                if (e.target.value) setMondayKey(getMondayDateKey(e.target.value));
              }}
            />
          </div>
        </div>
      </div>

      {/* Resumen semanal */}
      <div className="kpi-grid">
        <div className="kpi-card kpi-accent">
          <span className="kpi-label">
            <Utensils size={17} aria-hidden="true" /> Comidas en la semana
          </span>
          <span className="kpi-value">{totalMealsInWeek}</span>
          <span className="kpi-sub">Total entregadas de lunes a viernes</span>
        </div>

        <div className="kpi-card">
          <span className="kpi-label">
            <TrendingUp size={17} aria-hidden="true" /> Promedio por becario
          </span>
          <span className="kpi-value">
            {avgMeals} <small style={{ fontSize: '1rem', fontWeight: 500 }}>de 5 días</small>
          </span>
          <span className="kpi-sub">Aprovechamiento semanal promedio</span>
        </div>

        <div className="kpi-card">
          <span className="kpi-label">
            <Award size={17} aria-hidden="true" /> Asistencia completa (5/5)
          </span>
          <span className="kpi-value">{fullAttendanceCount}</span>
          <span className="kpi-sub">Alumnos que acudieron los 5 días hábiles</span>
        </div>
      </div>

      {/* Tabla semanal por alumno */}
      <div className="card">
        <div className="toolbar no-print">
          <div className="search-box">
            <Search size={18} aria-hidden="true" />
            <input
              type="search"
              className="input"
              aria-label="Buscar alumno en el reporte semanal"
              placeholder="Buscar alumno por nombre, matrícula o carrera..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>

          <div className="filter-pills" role="group" aria-label="Filtrar por frecuencia semanal">
            <button
              type="button"
              className="filter-pill"
              aria-pressed={levelFilter === 'all'}
              onClick={() => setLevelFilter('all')}
            >
              Todos
            </button>
            <button
              type="button"
              className="filter-pill"
              aria-pressed={levelFilter === 'full'}
              onClick={() => setLevelFilter('full')}
            >
              5 de 5 comidas
            </button>
            <button
              type="button"
              className="filter-pill"
              aria-pressed={levelFilter === 'partial'}
              onClick={() => setLevelFilter('partial')}
            >
              1 a 4 comidas
            </button>
            <button
              type="button"
              className="filter-pill"
              aria-pressed={levelFilter === 'none'}
              onClick={() => setLevelFilter('none')}
            >
              0 comidas
            </button>
          </div>
        </div>

        <div className="table-wrap">
          <table className="data-table">
            <thead>
              <tr>
                <th>Matrícula</th>
                <th>Alumno Becado</th>
                <th>Desglose Lun – Vie (con hora)</th>
                <th>Veces que asistió</th>
                <th className="no-print" style={{ textAlign: 'right' }}>
                  Ficha
                </th>
              </tr>
            </thead>
            <tbody>
              {filteredRows.length === 0 ? (
                <tr>
                  <td colSpan={5} style={{ textAlign: 'center', padding: '2rem', color: 'var(--text-secondary)' }}>
                    No se encontraron alumnos para este filtro semanal.
                  </td>
                </tr>
              ) : (
                filteredRows.map((row) => (
                  <tr key={row.student.id}>
                    <td className="tabular" style={{ fontWeight: 700 }}>
                      {row.student.matricula}
                    </td>
                    <td>
                      <div style={{ fontWeight: 600 }}>
                        {row.student.nombre}{' '}
                        {!row.student.activo && (
                          <span className="badge badge-inactive" style={{ marginLeft: 6 }}>
                            Baja
                          </span>
                        )}
                      </div>
                      <div style={{ fontSize: '0.82rem', color: 'var(--text-muted)' }}>
                        {row.student.carrera}
                      </div>
                    </td>
                    <td>
                      <div className="day-dots">
                        {row.byDay.map((d) => (
                          <div
                            key={d.dateKey}
                            className={`day-chip tabular ${d.meal ? 'attended' : ''}`}
                            title={
                              d.meal
                                ? `${d.longLabel} (${d.shortDate}): Entregada a las ${formatTimeExact(
                                    d.meal.timestamp
                                  )}`
                                : `${d.longLabel} (${d.shortDate}): Sin registro`
                            }
                          >
                            <div>{d.shortLabel}</div>
                            <div style={{ fontSize: '0.72rem' }}>
                              {d.meal ? formatTimeShort(d.meal.timestamp) : '—'}
                            </div>
                          </div>
                        ))}
                      </div>
                    </td>
                    <td>
                      <div className="week-progress">
                        <div className="week-bar-track" aria-hidden="true">
                          <div
                            className="week-bar-fill"
                            style={{ width: `${row.pct}%` }}
                          />
                        </div>
                        <strong className="tabular">
                          {row.totalAttended} de 5 comidas
                        </strong>
                      </div>
                    </td>
                    <td className="no-print" style={{ textAlign: 'right' }}>
                      <button
                        type="button"
                        className="btn btn-secondary btn-sm"
                        onClick={() => setDetailRow(row)}
                      >
                        <Eye size={15} aria-hidden="true" />
                        Detalle
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Modal con ficha semanal individual del alumno */}
      {detailRow && (
        <div
          className="modal-backdrop"
          role="dialog"
          aria-modal="true"
          aria-labelledby="stu-detail-title"
          onClick={(e) => {
            if (e.target === e.currentTarget) setDetailRow(null);
          }}
        >
          <div className="modal-panel">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
              <div>
                <h2 id="stu-detail-title" style={{ marginBottom: '0.15rem' }}>
                  {detailRow.student.nombre}
                </h2>
                <p style={{ margin: 0, color: 'var(--text-secondary)', fontSize: '0.9rem' }}>
                  Matrícula <strong>{detailRow.student.matricula}</strong> ·{' '}
                  {detailRow.student.carrera}
                </p>
              </div>
              <button
                type="button"
                className="btn btn-ghost btn-sm"
                onClick={() => setDetailRow(null)}
                aria-label="Cerrar ficha semanal"
              >
                <X size={20} />
              </button>
            </div>

            <div
              style={{
                marginTop: '1rem',
                padding: '0.8rem 1rem',
                borderRadius: '10px',
                background: 'var(--bg-subtle)',
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
              }}
            >
              <span>Semana {formatWeekRange(mondayKey)}</span>
              <strong>{detailRow.totalAttended} de 5 comidas recibidas</strong>
            </div>

            <div style={{ display: 'grid', gap: '0.55rem', marginTop: '1rem' }}>
              {detailRow.byDay.map((d) => (
                <div
                  key={d.dateKey}
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    padding: '0.7rem 0.9rem',
                    borderRadius: '8px',
                    border: '1px solid var(--border-soft)',
                    background: d.meal ? '#f6fbf7' : 'var(--bg-surface)',
                  }}
                >
                  <div>
                    <strong style={{ textTransform: 'capitalize' }}>
                      {formatDateLong(d.dateKey)}
                    </strong>
                    {d.meal && (
                      <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                        Entregó: {d.meal.encargado}
                      </div>
                    )}
                  </div>
                  <div className="tabular" style={{ textAlign: 'right' }}>
                    {d.meal ? (
                      <span className="badge badge-success">
                        {formatTimeExact(d.meal.timestamp)} h
                      </span>
                    ) : (
                      <span className="badge badge-pending">No asistió</span>
                    )}
                  </div>
                </div>
              ))}
            </div>

            <div style={{ marginTop: '1.25rem', textAlign: 'right' }}>
              <button
                type="button"
                className="btn btn-primary"
                onClick={() => setDetailRow(null)}
              >
                Cerrar ficha
              </button>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
