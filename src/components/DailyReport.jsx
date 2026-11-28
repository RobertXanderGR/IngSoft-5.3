import React, { useMemo, useState } from 'react';
import {
  BarChart3,
  Calendar,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Clock,
  Download,
  Printer,
  Users,
} from 'lucide-react';
import { useDining } from '../context/DiningContext';
import {
  addDaysToDateKey,
  formatDateLong,
  formatTimeExact,
  toLocalDateKey,
} from '../utils/dateUtils';
import { downloadCsv, printCurrentReport } from '../utils/exportUtils';

export default function DailyReport() {
  const { students, meals, trackExport } = useDining();

  const todayKey = toLocalDateKey();
  const [selectedDate, setSelectedDate] = useState(todayKey);
  const [viewFilter, setViewFilter] = useState('delivered'); // 'delivered' | 'absent' | 'all'

  const studentMap = useMemo(() => {
    const m = new Map();
    students.forEach((s) => m.set(s.id, s));
    return m;
  }, [students]);

  const activeStudents = useMemo(
    () => students.filter((s) => s.activo),
    [students]
  );

  // Entregas ordenadas cronológicamente para la fecha elegida
  const dayMeals = useMemo(() => {
    return meals
      .filter((m) => m.dateKey === selectedDate)
      .sort((a, b) => new Date(a.timestamp) - new Date(b.timestamp));
  }, [meals, selectedDate]);

  const deliveredIds = useMemo(
    () => new Set(dayMeals.map((m) => m.studentId)),
    [dayMeals]
  );

  const absentStudents = useMemo(
    () => activeStudents.filter((s) => !deliveredIds.has(s.id)),
    [activeStudents, deliveredIds]
  );

  // Distribución por franja horaria (Principio 20: Iteración basada en datos reales)
  const hourlyBuckets = useMemo(() => {
    const buckets = [
      { label: '12:00 – 12:59', count: 0 },
      { label: '13:00 – 13:59', count: 0 },
      { label: '14:00 – 14:59', count: 0 },
      { label: 'Otro horario', count: 0 },
    ];
    dayMeals.forEach((m) => {
      const hr = new Date(m.timestamp).getHours();
      if (hr === 12) buckets[0].count += 1;
      else if (hr === 13) buckets[1].count += 1;
      else if (hr === 14) buckets[2].count += 1;
      else buckets[3].count += 1;
    });
    const max = Math.max(1, ...buckets.map((b) => b.count));
    return buckets.map((b) => ({
      ...b,
      pct: Math.round((b.count / max) * 100),
    }));
  }, [dayMeals]);

  const handleExportCsv = () => {
    trackExport();
    const headers = [
      'Fecha',
      'Hora de Entrega',
      'Matrícula',
      'Nombre del Alumno',
      'Carrera',
      'Semestre',
      'Estado en el Día',
      'Registrado Por',
    ];

    const deliveredRows = dayMeals.map((m) => {
      const stu = studentMap.get(m.studentId);
      return [
        m.dateKey,
        formatTimeExact(m.timestamp),
        stu?.matricula || '—',
        stu?.nombre || 'Alumno no encontrado',
        stu?.carrera || '—',
        stu?.semestre || '—',
        'Comida entregada',
        m.encargado || '—',
      ];
    });

    const absentRows =
      viewFilter === 'delivered'
        ? []
        : absentStudents.map((stu) => [
            selectedDate,
            '—',
            stu.matricula,
            stu.nombre,
            stu.carrera,
            stu.semestre,
            'No asistió',
            '—',
          ]);

    const rows =
      viewFilter === 'absent' ? absentRows : [...deliveredRows, ...absentRows];

    downloadCsv(`reporte_diario_comedor_${selectedDate}.csv`, headers, rows);
  };

  const firstTime = dayMeals.length > 0 ? formatTimeExact(dayMeals[0].timestamp) : '—';
  const lastTime =
    dayMeals.length > 0
      ? formatTimeExact(dayMeals[dayMeals.length - 1].timestamp)
      : '—';

  return (
    <section aria-labelledby="daily-report-heading">
      <div className="print-only">
        <h2>Comedor Universitario — Reporte Diario de Entregas</h2>
        <p style={{ textTransform: 'capitalize', margin: 0 }}>
          Fecha consultada: {formatDateLong(selectedDate)}
        </p>
      </div>

      <div className="section-header">
        <div>
          <h1 id="daily-report-heading">Reporte Diario para Organizadores</h1>
          <p className="section-lead">
            Registro cronológico por día de los alumnos becados a quienes se les entregó
            su comida, con fecha y hora exacta.
          </p>
        </div>

        <div className="no-print" style={{ display: 'flex', gap: '0.6rem', flexWrap: 'wrap' }}>
          <button type="button" className="btn btn-secondary" onClick={handleExportCsv}>
            <Download size={17} aria-hidden="true" />
            Exportar CSV del día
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

      {/* Selector de día claro e intuitivo */}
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
              onClick={() => setSelectedDate((d) => addDaysToDateKey(d, -1))}
              aria-label="Ver día anterior"
            >
              <ChevronLeft size={17} aria-hidden="true" /> Día anterior
            </button>

            <div style={{ display: 'flex', alignItems: 'center', gap: '0.45rem' }}>
              <Calendar size={18} style={{ color: 'var(--accent-primary)' }} aria-hidden="true" />
              <label htmlFor="daily-date-picker" className="form-label" style={{ margin: 0 }}>
                Fecha:
              </label>
              <input
                id="daily-date-picker"
                type="date"
                className="input tabular"
                style={{ width: 'auto', minHeight: 38, padding: '0.35rem 0.65rem' }}
                value={selectedDate}
                onChange={(e) => {
                  if (e.target.value) setSelectedDate(e.target.value);
                }}
              />
            </div>

            <button
              type="button"
              className="btn btn-secondary btn-sm"
              onClick={() => setSelectedDate((d) => addDaysToDateKey(d, 1))}
              aria-label="Ver día siguiente"
            >
              Día siguiente <ChevronRight size={17} aria-hidden="true" />
            </button>

            {selectedDate !== todayKey && (
              <button
                type="button"
                className="btn btn-ghost btn-sm"
                onClick={() => setSelectedDate(todayKey)}
              >
                Ir a hoy
              </button>
            )}
          </div>

          <span style={{ fontWeight: 600, textTransform: 'capitalize', color: 'var(--text-secondary)' }}>
            {formatDateLong(selectedDate)}
          </span>
        </div>
      </div>

      {/* KPIs del día */}
      <div className="kpi-grid">
        <div className="kpi-card kpi-accent">
          <span className="kpi-label">
            <CheckCircle2 size={17} aria-hidden="true" /> Raciones entregadas
          </span>
          <span className="kpi-value">{dayMeals.length}</span>
          <span className="kpi-sub">Alumnos que recibieron su comida ese día</span>
        </div>

        <div className="kpi-card">
          <span className="kpi-label">
            <Users size={17} aria-hidden="true" /> Becarios sin asistir
          </span>
          <span className="kpi-value">{absentStudents.length}</span>
          <span className="kpi-sub">De {activeStudents.length} becarios activos</span>
        </div>

        <div className="kpi-card">
          <span className="kpi-label">
            <Clock size={17} aria-hidden="true" /> Ventana de entregas
          </span>
          <span className="kpi-value" style={{ fontSize: '1.35rem' }}>
            {firstTime} – {lastTime}
          </span>
          <span className="kpi-sub">Primera y última comida registrada</span>
        </div>
      </div>

      {/* Gráfica de horarios pico (Principio 20: datos reales para toma de decisiones) */}
      <div className="card" style={{ marginBottom: '1.25rem' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          <BarChart3 size={19} style={{ color: 'var(--accent-primary)' }} aria-hidden="true" />
          <h2 style={{ fontSize: '1.15rem', margin: 0 }}>
            Afluencia por franja horaria en esta fecha
          </h2>
        </div>
        <div className="hour-bars">
          {hourlyBuckets.map((b) => (
            <div className="hour-row" key={b.label}>
              <span className="tabular" style={{ color: 'var(--text-secondary)', fontWeight: 600 }}>
                {b.label}
              </span>
              <div className="hour-track" aria-hidden="true">
                <div className="hour-fill" style={{ width: `${b.count === 0 ? 0 : Math.max(8, b.pct)}%` }} />
              </div>
              <span className="tabular" style={{ textAlign: 'right', fontWeight: 700 }}>
                {b.count}
              </span>
            </div>
          ))}
        </div>
      </div>

      {/* Tabla principal del reporte diario */}
      <div className="card">
        <div className="toolbar no-print">
          <h2 style={{ fontSize: '1.2rem', margin: 0 }}>Detalle de registros del día</h2>

          <div className="filter-pills" role="group" aria-label="Seleccionar qué registros mostrar">
            <button
              type="button"
              className="filter-pill"
              aria-pressed={viewFilter === 'delivered'}
              onClick={() => setViewFilter('delivered')}
            >
              Con comida entregada ({dayMeals.length})
            </button>
            <button
              type="button"
              className="filter-pill"
              aria-pressed={viewFilter === 'absent'}
              onClick={() => setViewFilter('absent')}
            >
              No asistieron ({absentStudents.length})
            </button>
            <button
              type="button"
              className="filter-pill"
              aria-pressed={viewFilter === 'all'}
              onClick={() => setViewFilter('all')}
            >
              Todos ({dayMeals.length + absentStudents.length})
            </button>
          </div>
        </div>

        <div className="table-wrap">
          <table className="data-table">
            <thead>
              <tr>
                <th>#</th>
                <th>Fecha</th>
                <th>Hora Exacta</th>
                <th>Matrícula</th>
                <th>Alumno Becado</th>
                <th>Carrera</th>
                <th>Estado / Responsable</th>
              </tr>
            </thead>
            <tbody>
              {viewFilter !== 'absent' &&
                dayMeals.map((m, idx) => {
                  const stu = studentMap.get(m.studentId);
                  return (
                    <tr key={m.id} className="row-delivered">
                      <td className="tabular">{idx + 1}</td>
                      <td className="tabular">{m.dateKey}</td>
                      <td className="tabular" style={{ fontWeight: 700 }}>
                        {formatTimeExact(m.timestamp)}
                      </td>
                      <td className="tabular" style={{ fontWeight: 600 }}>
                        {stu?.matricula || '—'}
                      </td>
                      <td style={{ fontWeight: 600 }}>
                        {stu?.nombre || 'Registro histórico'}
                      </td>
                      <td>{stu?.carrera || '—'}</td>
                      <td>
                        <span className="badge badge-success">Entregada</span>
                        <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)', marginTop: 2 }}>
                          {m.encargado}
                        </div>
                      </td>
                    </tr>
                  );
                })}

              {viewFilter !== 'delivered' &&
                absentStudents.map((stu, idx) => (
                  <tr key={`abs-${stu.id}`}>
                    <td className="tabular">
                      {(viewFilter === 'all' ? dayMeals.length : 0) + idx + 1}
                    </td>
                    <td className="tabular">{selectedDate}</td>
                    <td className="tabular" style={{ color: 'var(--text-muted)' }}>
                      —
                    </td>
                    <td className="tabular" style={{ fontWeight: 600 }}>
                      {stu.matricula}
                    </td>
                    <td style={{ fontWeight: 600 }}>{stu.nombre}</td>
                    <td>{stu.carrera}</td>
                    <td>
                      <span className="badge badge-pending">Sin recoger ese día</span>
                    </td>
                  </tr>
                ))}

              {((viewFilter === 'delivered' && dayMeals.length === 0) ||
                (viewFilter === 'absent' && absentStudents.length === 0) ||
                (viewFilter === 'all' &&
                  dayMeals.length === 0 &&
                  absentStudents.length === 0)) && (
                <tr>
                  <td colSpan={7} style={{ textAlign: 'center', padding: '2rem', color: 'var(--text-secondary)' }}>
                    No hay registros para mostrar en la fecha y filtro seleccionados.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </section>
  );
}
