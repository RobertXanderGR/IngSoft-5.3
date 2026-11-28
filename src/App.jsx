import React, { useMemo, useState } from 'react';
import {
  BookOpen,
  Calendar,
  CalendarRange,
  GraduationCap,
  LogOut,
  RefreshCw,
  ShieldCheck,
  Users,
  Utensils,
  X,
} from 'lucide-react';
import { useDining } from './context/DiningContext';
import LoginView from './components/LoginView';
import DeliveryDesk from './components/DeliveryDesk';
import DailyReport from './components/DailyReport';
import WeeklyStudentReport from './components/WeeklyStudentReport';
import StudentRoster from './components/StudentRoster';
import StudentPortal from './components/StudentPortal';
import PrinciplesModal from './components/PrinciplesModal';
import { toLocalDateKey } from './utils/dateUtils';

export default function App() {
  const {
    session,
    logout,
    students,
    meals,
    toasts,
    dismissToast,
    resetDemoData,
  } = useDining();

  const [activeTab, setActiveTab] = useState('desk'); // 'desk' | 'daily' | 'weekly' | 'roster'
  const [principlesOpen, setPrinciplesOpen] = useState(false);

  const todayKey = toLocalDateKey();

  const pendingTodayCount = useMemo(() => {
    const active = students.filter((s) => s.activo);
    const deliveredSet = new Set(
      meals.filter((m) => m.dateKey === todayKey).map((m) => m.studentId)
    );
    return active.filter((s) => !deliveredSet.has(s.id)).length;
  }, [meals, students, todayKey]);

  const todayMealsCount = useMemo(
    () => meals.filter((m) => m.dateKey === todayKey).length,
    [meals, todayKey]
  );

  return (
    <div className="app-shell">
      <a href="#contenido-principal" className="skip-link">
        Saltar al contenido principal
      </a>

      {/* Barra superior consistente y predecible */}
      <header className="topbar">
        <div className="topbar-inner">
          <div className="brand">
            <div className="brand-emblem" aria-hidden="true">
              <Utensils size={23} />
            </div>
            <div>
              <span className="brand-title">Comedor Universitario</span>
              <span className="brand-subtitle">
                Sistema de Control de Beca Alimenticia
              </span>
            </div>
          </div>

          <div className="user-session-bar">
            <button
              type="button"
              className="btn btn-ghost btn-sm"
              onClick={() => setPrinciplesOpen(true)}
            >
              <BookOpen size={16} aria-hidden="true" />
              20 Principios UI
            </button>

            {session && (
              <>
                <span className="role-pill">
                  {session.role === 'organizer' ? (
                    <ShieldCheck size={16} style={{ color: 'var(--accent-primary)' }} aria-hidden="true" />
                  ) : (
                    <GraduationCap size={16} style={{ color: 'var(--accent-primary)' }} aria-hidden="true" />
                  )}
                  <span>{session.nombre}</span>
                </span>

                <button
                  type="button"
                  className="btn btn-secondary btn-sm"
                  onClick={logout}
                >
                  <LogOut size={16} aria-hidden="true" />
                  Cerrar sesión
                </button>
              </>
            )}
          </div>
        </div>

        {/* Navegación principal exclusiva para Organizadores */}
        {session?.role === 'organizer' && (
          <nav className="nav-tabs-wrap" aria-label="Secciones del panel de organizadores">
            <div className="nav-tabs" role="tablist">
              <button
                type="button"
                role="tab"
                aria-selected={activeTab === 'desk'}
                className="nav-tab"
                onClick={() => setActiveTab('desk')}
              >
                <Utensils size={17} aria-hidden="true" />
                Entrega del Día
                <span className="tab-count tabular" title="Pendientes hoy">
                  {pendingTodayCount} pend.
                </span>
              </button>

              <button
                type="button"
                role="tab"
                aria-selected={activeTab === 'daily'}
                className="nav-tab"
                onClick={() => setActiveTab('daily')}
              >
                <Calendar size={17} aria-hidden="true" />
                Reporte Diario
                <span className="tab-count tabular">{todayMealsCount} hoy</span>
              </button>

              <button
                type="button"
                role="tab"
                aria-selected={activeTab === 'weekly'}
                className="nav-tab"
                onClick={() => setActiveTab('weekly')}
              >
                <CalendarRange size={17} aria-hidden="true" />
                Reporte Semanal por Alumno
              </button>

              <button
                type="button"
                role="tab"
                aria-selected={activeTab === 'roster'}
                className="nav-tab"
                onClick={() => setActiveTab('roster')}
              >
                <Users size={17} aria-hidden="true" />
                Padrón de Becarios
                <span className="tab-count tabular">{students.length}</span>
              </button>
            </div>
          </nav>
        )}
      </header>

      {/* Contenido principal */}
      <main id="contenido-principal" className="main-container" tabIndex={-1}>
        {!session ? (
          <LoginView onOpenPrinciples={() => setPrinciplesOpen(true)} />
        ) : session.role === 'student' ? (
          <StudentPortal />
        ) : (
          <>
            {activeTab === 'desk' && <DeliveryDesk />}
            {activeTab === 'daily' && <DailyReport />}
            {activeTab === 'weekly' && <WeeklyStudentReport />}
            {activeTab === 'roster' && <StudentRoster />}
          </>
        )}
      </main>

      {/* Pie de página institucional con opción de restaurar datos de prueba */}
      <footer className="footer">
        <div className="footer-inner">
          <span>
            <strong>Comedor Universitario</strong> · Beca de 1 alimento diario · Horario
            Lun–Vie 12:00 a 15:30 h
          </span>
          <div style={{ display: 'flex', gap: '0.85rem', alignItems: 'center', flexWrap: 'wrap' }}>
            <button
              type="button"
              className="btn btn-ghost btn-sm"
              style={{ padding: '0.2rem 0.55rem', minHeight: 32 }}
              onClick={resetDemoData}
              title="Restaurar los datos iniciales de ejemplo"
            >
              <RefreshCw size={14} aria-hidden="true" />
              Restaurar datos de ejemplo
            </button>
          </div>
        </div>
      </footer>

      {/* Región accesible de notificaciones inmediatas con botón Deshacer */}
      <div className="toast-region" role="status" aria-live="polite">
        {toasts.map((t) => (
          <div key={t.id} className={`toast toast-${t.type}`}>
            <span style={{ fontSize: '0.93rem' }}>{t.message}</span>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.45rem' }}>
              {t.onUndo && (
                <button
                  type="button"
                  className="toast-undo-btn"
                  onClick={() => {
                    t.onUndo();
                    dismissToast(t.id);
                  }}
                >
                  {t.undoLabel || 'Deshacer'}
                </button>
              )}
              <button
                type="button"
                onClick={() => dismissToast(t.id)}
                aria-label="Cerrar aviso"
                style={{
                  background: 'transparent',
                  border: 'none',
                  color: '#fffdf9',
                  cursor: 'pointer',
                  padding: 4,
                  display: 'grid',
                }}
              >
                <X size={16} />
              </button>
            </div>
          </div>
        ))}
      </div>

      <PrinciplesModal
        open={principlesOpen}
        onClose={() => setPrinciplesOpen(false)}
      />
    </div>
  );
}
