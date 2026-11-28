import React, { useEffect, useMemo, useState } from 'react';
import {
  AlertCircle,
  CheckCircle2,
  Clock,
  RotateCcw,
  Search,
  UserCheck,
  Utensils,
  Zap,
} from 'lucide-react';
import { useDining } from '../context/DiningContext';
import { formatDateLong, formatTimeExact, toLocalDateKey } from '../utils/dateUtils';

export default function DeliveryDesk() {
  const { students, meals, registerMeal, registerMealByQuery, undoMeal } = useDining();

  const [now, setNow] = useState(() => new Date());
  const [quickMatricula, setQuickMatricula] = useState('');
  const [quickFeedback, setQuickFeedback] = useState(null);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('all'); // 'all' | 'pending' | 'delivered'

  useEffect(() => {
    const timer = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  const todayKey = toLocalDateKey(now);

  const activeStudents = useMemo(
    () => students.filter((s) => s.activo),
    [students]
  );

  const todayMealsByStudent = useMemo(() => {
    const map = new Map();
    meals.forEach((m) => {
      if (m.dateKey === todayKey) {
        map.set(m.studentId, m);
      }
    });
    return map;
  }, [meals, todayKey]);

  const deliveredCount = useMemo(() => {
    let count = 0;
    activeStudents.forEach((s) => {
      if (todayMealsByStudent.has(s.id)) count += 1;
    });
    return count;
  }, [activeStudents, todayMealsByStudent]);

  const pendingCount = Math.max(0, activeStudents.length - deliveredCount);
  const progressPct =
    activeStudents.length > 0
      ? Math.round((deliveredCount / activeStudents.length) * 100)
      : 0;

  const filteredStudents = useMemo(() => {
    const q = search.trim().toLowerCase();
    return activeStudents
      .filter((s) => {
        const isDelivered = todayMealsByStudent.has(s.id);
        if (statusFilter === 'pending' && isDelivered) return false;
        if (statusFilter === 'delivered' && !isDelivered) return false;
        if (!q) return true;
        return (
          s.nombre.toLowerCase().includes(q) ||
          s.matricula.toLowerCase().includes(q) ||
          s.carrera.toLowerCase().includes(q)
        );
      })
      .sort((a, b) => {
        // Mostrar pendientes primero cuando se ve "Todos" para agilizar la fila
        const aDel = todayMealsByStudent.has(a.id) ? 1 : 0;
        const bDel = todayMealsByStudent.has(b.id) ? 1 : 0;
        if (statusFilter === 'all' && aDel !== bDel) return aDel - bDel;
        return a.nombre.localeCompare(b.nombre, 'es');
      });
  }, [activeStudents, search, statusFilter, todayMealsByStudent]);

  const handleQuickSubmit = (e) => {
    e.preventDefault();
    const res = registerMealByQuery(quickMatricula);
    if (res.ok) {
      setQuickFeedback({
        type: 'success',
        text: `Entrega registrada a ${res.student.nombre} (${res.student.matricula}) a las ${formatTimeExact(
          res.meal.timestamp
        )}.`,
      });
      setQuickMatricula('');
    } else {
      setQuickFeedback({
        type: 'error',
        text: res.error,
      });
    }
  };

  return (
    <section aria-labelledby="desk-heading">
      <div className="section-header">
        <div>
          <h1 id="desk-heading">Entrega de Comida del Día</h1>
          <p className="section-lead" style={{ textTransform: 'capitalize' }}>
            {formatDateLong(todayKey)} · Cada becario tiene derecho a 1 ración diaria.
          </p>
        </div>

        <div
          className="role-pill tabular"
          aria-label="Hora actual del comedor"
          style={{ fontSize: '1rem', padding: '0.5rem 0.95rem' }}
        >
          <Clock size={18} style={{ color: 'var(--accent-primary)' }} aria-hidden="true" />
          <span>{formatTimeExact(now.toISOString())} h</span>
        </div>
      </div>

      {/* Indicadores clave (KPIs) con jerarquía visual */}
      <div className="kpi-grid">
        <div className="kpi-card kpi-accent">
          <span className="kpi-label">
            <Utensils size={17} aria-hidden="true" /> Comidas entregadas hoy
          </span>
          <span className="kpi-value">
            {deliveredCount} <small style={{ fontSize: '1rem', fontWeight: 500 }}>de {activeStudents.length}</small>
          </span>
          <span className="kpi-sub">{progressPct}% del padrón activo atendido</span>
        </div>

        <div className="kpi-card">
          <span className="kpi-label">
            <Clock size={17} aria-hidden="true" /> Pendientes por asistir
          </span>
          <span className="kpi-value">{pendingCount}</span>
          <span className="kpi-sub">Becarios que aún no recogen su comida hoy</span>
        </div>

        <div className="kpi-card">
          <span className="kpi-label">
            <UserCheck size={17} aria-hidden="true" /> Becarios activos
          </span>
          <span className="kpi-value">{activeStudents.length}</span>
          <span className="kpi-sub">Con derecho vigente en el semestre</span>
        </div>
      </div>

      {/* Registro ultrarrápido por matrícula (pensado para la fila del comedor) */}
      <div className="quick-scan-card no-print">
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          <Zap size={19} style={{ color: 'var(--accent-primary)' }} aria-hidden="true" />
          <h2 style={{ fontSize: '1.18rem', margin: 0 }}>
            Registro rápido por matrícula o lector
          </h2>
        </div>
        <p style={{ margin: '0.25rem 0 0', fontSize: '0.92rem', color: 'var(--text-secondary)' }}>
          Escribe la matrícula del estudiante y presiona <strong>Enter</strong> para
          registrar la comida con fecha y hora exacta.
        </p>

        <form className="quick-scan-form" onSubmit={handleQuickSubmit}>
          <div style={{ flex: '1 1 260px' }}>
            <label htmlFor="quick-matricula-input" className="form-label" style={{ position: 'absolute', left: '-9999px' }}>
              Matrícula del alumno
            </label>
            <input
              id="quick-matricula-input"
              type="text"
              className="input tabular"
              placeholder="Ingresa matrícula (ej. 20220915 o 20250421)..."
              value={quickMatricula}
              onChange={(e) => {
                setQuickMatricula(e.target.value);
                if (quickFeedback) setQuickFeedback(null);
              }}
            />
          </div>
          <button type="submit" className="btn btn-primary">
            <Utensils size={17} aria-hidden="true" />
            Registrar entrega ahora
          </button>
        </form>

        {quickFeedback && (
          <div
            role="status"
            aria-live="polite"
            style={{
              marginTop: '0.75rem',
              padding: '0.6rem 0.9rem',
              borderRadius: '8px',
              display: 'flex',
              alignItems: 'center',
              gap: '0.5rem',
              fontSize: '0.92rem',
              fontWeight: 600,
              background:
                quickFeedback.type === 'success' ? 'var(--success-bg)' : 'var(--danger-bg)',
              color:
                quickFeedback.type === 'success'
                  ? 'var(--success-ink)'
                  : 'var(--danger-ink)',
              border: `1px solid ${
                quickFeedback.type === 'success'
                  ? 'var(--success-border)'
                  : 'var(--danger-border)'
              }`,
            }}
          >
            {quickFeedback.type === 'success' ? (
              <CheckCircle2 size={18} aria-hidden="true" />
            ) : (
              <AlertCircle size={18} aria-hidden="true" />
            )}
            <span>{quickFeedback.text}</span>
          </div>
        )}
      </div>

      {/* Listado interactivo con buscador y filtros agrupados */}
      <div className="card">
        <div className="toolbar no-print">
          <div className="search-box">
            <Search size={18} aria-hidden="true" />
            <input
              type="search"
              className="input"
              aria-label="Buscar becario por nombre, matrícula o carrera"
              placeholder="Buscar por nombre, matrícula o carrera..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>

          <div className="filter-pills" role="group" aria-label="Filtrar por estado de entrega de hoy">
            <button
              type="button"
              className="filter-pill"
              aria-pressed={statusFilter === 'all'}
              onClick={() => setStatusFilter('all')}
            >
              Todos ({activeStudents.length})
            </button>
            <button
              type="button"
              className="filter-pill"
              aria-pressed={statusFilter === 'pending'}
              onClick={() => setStatusFilter('pending')}
            >
              Pendientes ({pendingCount})
            </button>
            <button
              type="button"
              className="filter-pill"
              aria-pressed={statusFilter === 'delivered'}
              onClick={() => setStatusFilter('delivered')}
            >
              Ya entregados ({deliveredCount})
            </button>
          </div>
        </div>

        <div className="table-wrap">
          <table className="data-table">
            <thead>
              <tr>
                <th>Matrícula</th>
                <th>Alumno Becado</th>
                <th>Carrera</th>
                <th>Estado de Hoy</th>
                <th>Hora de Entrega</th>
                <th style={{ textAlign: 'right' }}>Acción</th>
              </tr>
            </thead>
            <tbody>
              {filteredStudents.length === 0 ? (
                <tr>
                  <td colSpan={6} style={{ textAlign: 'center', padding: '2rem', color: 'var(--text-secondary)' }}>
                    No se encontraron alumnos con ese criterio de búsqueda.
                  </td>
                </tr>
              ) : (
                filteredStudents.map((stu) => {
                  const delivery = todayMealsByStudent.get(stu.id);
                  return (
                    <tr key={stu.id} className={delivery ? 'row-delivered' : ''}>
                      <td className="tabular" style={{ fontWeight: 700 }}>
                        {stu.matricula}
                      </td>
                      <td>
                        <div style={{ fontWeight: 600 }}>{stu.nombre}</div>
                        <div style={{ fontSize: '0.82rem', color: 'var(--text-muted)' }}>
                          {stu.semestre}.° semestre
                        </div>
                      </td>
                      <td>{stu.carrera}</td>
                      <td>
                        {delivery ? (
                          <span className="badge badge-success">
                            <CheckCircle2 size={15} aria-hidden="true" />
                            Comida entregada
                          </span>
                        ) : (
                          <span className="badge badge-pending">
                            <Clock size={15} aria-hidden="true" />
                            Pendiente hoy
                          </span>
                        )}
                      </td>
                      <td className="tabular">
                        {delivery ? (
                          <div>
                            <strong>{formatTimeExact(delivery.timestamp)}</strong>
                            <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                              Por {delivery.encargado}
                            </div>
                          </div>
                        ) : (
                          <span style={{ color: 'var(--text-muted)' }}>Sin registro</span>
                        )}
                      </td>
                      <td style={{ textAlign: 'right' }}>
                        {delivery ? (
                          <button
                            type="button"
                            className="btn btn-secondary btn-sm"
                            onClick={() => undoMeal(delivery.id, stu.nombre)}
                            title="Anular entrega si se registró por error"
                          >
                            <RotateCcw size={15} aria-hidden="true" />
                            Deshacer
                          </button>
                        ) : (
                          <button
                            type="button"
                            className="btn btn-primary btn-sm"
                            onClick={() => registerMeal(stu.id)}
                          >
                            <Utensils size={15} aria-hidden="true" />
                            Entregar comida
                          </button>
                        )}
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>
    </section>
  );
}
