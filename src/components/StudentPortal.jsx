import React, { useMemo, useState } from 'react';
import {
  CalendarCheck,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Clock,
  Download,
  Printer,
  Utensils,
} from 'lucide-react';
import { useDining } from '../context/DiningContext';
import {
  addDaysToDateKey,
  formatDateLong,
  formatTimeExact,
  formatWeekRange,
  getMondayDateKey,
  getWeekDays,
  toLocalDateKey,
} from '../utils/dateUtils';
import { downloadCsv, printCurrentReport } from '../utils/exportUtils';

export default function StudentPortal() {
  const { session, students, meals, trackExport } = useDining();

  const todayKey = toLocalDateKey();
  const currentMonday = getMondayDateKey(todayKey);
  const [mondayKey, setMondayKey] = useState(currentMonday);

  const student = useMemo(
    () => students.find((s) => s.id === session?.studentId),
    [session?.studentId, students]
  );

  const studentMeals = useMemo(
    () =>
      meals
        .filter((m) => m.studentId === student?.id)
        .sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp)),
    [meals, student?.id]
  );

  const todayDelivery = useMemo(
    () => studentMeals.find((m) => m.dateKey === todayKey) || null,
    [studentMeals, todayKey]
  );

  const weekDays = useMemo(() => getWeekDays(mondayKey), [mondayKey]);

  const weekBreakdown = useMemo(() => {
    const byDate = new Map();
    studentMeals.forEach((m) => byDate.set(m.dateKey, m));
    return weekDays.map((d) => ({
      ...d,
      meal: byDate.get(d.dateKey) || null,
    }));
  }, [studentMeals, weekDays]);

  const weekCount = weekBreakdown.filter((d) => Boolean(d.meal)).length;

  if (!student) {
    return (
      <div className="card">
        <h2>No se encontró tu expediente</h2>
        <p>Cierra sesión y vuelve a ingresar tu matrícula universitaria.</p>
      </div>
    );
  }

  const handleDownloadMyHistory = () => {
    trackExport();
    const headers = ['Fecha', 'Hora de Entrega', 'Matrícula', 'Alumno', 'Entregado Por'];
    const rows = studentMeals.map((m) => [
      m.dateKey,
      formatTimeExact(m.timestamp),
      student.matricula,
      student.nombre,
      m.encargado,
    ]);
    downloadCsv(`historial_beca_${student.matricula}.csv`, headers, rows);
  };

  return (
    <section aria-labelledby="student-portal-heading">
      <div className="print-only">
        <h2>Comprobante Semanal de Beca Alimenticia</h2>
        <p style={{ margin: 0 }}>
          Alumno: {student.nombre} ({student.matricula}) · {student.carrera}
        </p>
      </div>

      <div className="section-header">
        <div>
          <h1 id="student-portal-heading">Hola, {student.nombre}</h1>
          <p className="section-lead">
            Matrícula <strong className="tabular">{student.matricula}</strong> ·{' '}
            {student.carrera} ({student.semestre}.° semestre)
          </p>
        </div>

        <div className="no-print" style={{ display: 'flex', gap: '0.6rem', flexWrap: 'wrap' }}>
          <button
            type="button"
            className="btn btn-secondary"
            onClick={handleDownloadMyHistory}
          >
            <Download size={17} aria-hidden="true" />
            Descargar mi historial CSV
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
            Imprimir comprobante
          </button>
        </div>
      </div>

      {/* Tarjeta principal: Estado de la comida de HOY */}
      <div
        className="card"
        style={{
          background: todayDelivery
            ? 'linear-gradient(135deg, #f3faf4 0%, #e5f3e7 100%)'
            : 'linear-gradient(135deg, #fffaf1 0%, #fbedd4 100%)',
          borderColor: todayDelivery ? 'var(--success-border)' : 'var(--amber-border)',
          marginBottom: '1.5rem',
        }}
      >
        <div
          style={{
            display: 'flex',
            flexWrap: 'wrap',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: '1rem',
          }}
        >
          <div>
            <span
              className={`badge ${todayDelivery ? 'badge-success' : 'badge-pending'}`}
              style={{ marginBottom: '0.5rem' }}
            >
              {todayDelivery ? (
                <>
                  <CheckCircle2 size={15} aria-hidden="true" /> Comida de hoy recibida
                </>
              ) : (
                <>
                  <Clock size={15} aria-hidden="true" /> Disponible para recoger hoy
                </>
              )}
            </span>

            <h2 style={{ marginBottom: '0.25rem' }}>
              {todayDelivery
                ? `Recibiste tu comida hoy a las ${formatTimeExact(todayDelivery.timestamp)} h`
                : 'Aún no has recogido tu comida del día de hoy'}
            </h2>

            <p style={{ margin: 0, color: 'var(--text-secondary)' }}>
              {todayDelivery
                ? `Registrada el ${formatDateLong(todayKey)} por ${todayDelivery.encargado}.`
                : student.activo
                ? 'Acude a la barra del Comedor Universitario con tu credencial en horario de 12:00 a 15:30 h.'
                : 'Tu beca aparece como inactiva temporalmente. Acude a Coordinación de Becas para revisarla.'}
            </p>
          </div>

          <div
            style={{
              background: 'rgba(255, 253, 249, 0.85)',
              padding: '0.9rem 1.2rem',
              borderRadius: '12px',
              border: '1px solid var(--border-soft)',
              textAlign: 'center',
              minWidth: 180,
            }}
          >
            <div style={{ fontSize: '0.84rem', color: 'var(--text-secondary)', fontWeight: 600 }}>
              Esta semana llevas
            </div>
            <div
              className="tabular"
              style={{
                fontFamily: 'var(--font-display)',
                fontSize: '1.85rem',
                fontWeight: 700,
                color: 'var(--text-primary)',
              }}
            >
              {weekCount} de 5
            </div>
            <div style={{ fontSize: '0.82rem', color: 'var(--text-muted)' }}>
              comidas registradas
            </div>
          </div>
        </div>
      </div>

      {/* Reporte semanal personal del alumno */}
      <div className="card">
        <div className="toolbar">
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <CalendarCheck size={20} style={{ color: 'var(--accent-primary)' }} aria-hidden="true" />
            <h2 style={{ fontSize: '1.25rem', margin: 0 }}>
              Mi reporte semanal ({formatWeekRange(mondayKey)})
            </h2>
          </div>

          <div className="no-print" style={{ display: 'flex', gap: '0.45rem', flexWrap: 'wrap' }}>
            <button
              type="button"
              className="btn btn-secondary btn-sm"
              onClick={() => setMondayKey((k) => addDaysToDateKey(k, -7))}
            >
              <ChevronLeft size={16} aria-hidden="true" /> Semana anterior
            </button>
            <button
              type="button"
              className="btn btn-secondary btn-sm"
              onClick={() => setMondayKey((k) => addDaysToDateKey(k, 7))}
            >
              Semana siguiente <ChevronRight size={16} aria-hidden="true" />
            </button>
            {mondayKey !== currentMonday && (
              <button
                type="button"
                className="btn btn-ghost btn-sm"
                onClick={() => setMondayKey(currentMonday)}
              >
                Semana actual
              </button>
            )}
          </div>
        </div>

        <p style={{ color: 'var(--text-secondary)', marginBottom: '0.75rem' }}>
          Asististe <strong>{weekCount} veces</strong> por tu comida en esta semana:
        </p>

        <div className="student-week-grid">
          {weekBreakdown.map((day) => {
            const isToday = day.dateKey === todayKey;
            return (
              <div
                key={day.dateKey}
                className={`student-day-card ${day.meal ? 'attended' : ''} ${
                  isToday ? 'today' : ''
                }`}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <strong style={{ fontFamily: 'var(--font-display)', fontSize: '1.05rem' }}>
                    {day.longLabel}
                  </strong>
                  {isToday && (
                    <span
                      style={{
                        fontSize: '0.74rem',
                        fontWeight: 700,
                        color: 'var(--accent-primary)',
                      }}
                    >
                      HOY
                    </span>
                  )}
                </div>
                <span style={{ fontSize: '0.84rem', color: 'var(--text-muted)' }}>
                  {day.shortDate}
                </span>

                {day.meal ? (
                  <div style={{ marginTop: '0.35rem' }}>
                    <span className="badge badge-success">
                      <Utensils size={13} aria-hidden="true" /> Entregada
                    </span>
                    <div
                      className="tabular"
                      style={{ marginTop: '0.35rem', fontWeight: 700, fontSize: '0.95rem' }}
                    >
                      {formatTimeExact(day.meal.timestamp)} h
                    </div>
                  </div>
                ) : (
                  <div style={{ marginTop: '0.35rem' }}>
                    <span className="badge badge-pending">Sin registro</span>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
