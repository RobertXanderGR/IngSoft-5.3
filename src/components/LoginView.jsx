import React, { useState } from 'react';
import {
  AlertCircle,
  BookOpen,
  CalendarCheck,
  Clock,
  GraduationCap,
  ShieldCheck,
  Utensils,
} from 'lucide-react';
import { useDining } from '../context/DiningContext';

export default function LoginView({ onOpenPrinciples }) {
  const { loginAsOrganizer, quickLoginOrganizer, loginAsStudent } = useDining();

  const [roleTab, setRoleTab] = useState('organizer'); // 'organizer' | 'student'
  const [usuario, setUsuario] = useState('');
  const [pin, setPin] = useState('');
  const [matricula, setMatricula] = useState('');
  const [errorMsg, setErrorMsg] = useState('');

  const handleOrganizerSubmit = (e) => {
    e.preventDefault();
    setErrorMsg('');
    if (!usuario.trim() || !pin.trim()) {
      setErrorMsg('Ingresa tu usuario y PIN de encargado para continuar.');
      return;
    }
    const res = loginAsOrganizer(usuario, pin);
    if (!res.ok) setErrorMsg(res.error);
  };

  const handleStudentSubmit = (e) => {
    e.preventDefault();
    setErrorMsg('');
    if (!matricula.trim()) {
      setErrorMsg('Escribe tu número de matrícula para consultar tu beca.');
      return;
    }
    const res = loginAsStudent(matricula);
    if (!res.ok) setErrorMsg(res.error);
  };

  const switchRole = (nextRole) => {
    setRoleTab(nextRole);
    setErrorMsg('');
  };

  return (
    <div className="login-layout">
      {/* Columna izquierda: recorrido en patrón Z con contexto claro y cálido */}
      <section className="hero-panel" aria-labelledby="welcome-heading">
        <span className="eyebrow">
          <Utensils size={16} aria-hidden="true" />
          Programa Institucional de Beca Alimenticia
        </span>
        <h1 id="welcome-heading">
          Comedor Universitario: registro ágil, cálido y transparente
        </h1>
        <p className="section-lead">
          Control diario de entrega de alimentos para estudiantes becados, con registro
          exacto de fecha y hora, historial semanal de asistencias y reportes claros para
          la coordinación.
        </p>

        <ul className="feature-list">
          <li className="feature-item">
            <div className="feature-icon" aria-hidden="true">
              <Clock size={19} />
            </div>
            <div>
              <strong>Una comida diaria con sello de fecha y hora</strong>
              <p style={{ margin: '0.2rem 0 0', color: 'var(--text-secondary)', fontSize: '0.92rem' }}>
                Horario de comedor de lunes a viernes, de 12:00 a 15:30 h. El sistema
                previene entregas duplicadas en el mismo día y permite deshacer errores al
                instante.
              </p>
            </div>
          </li>

          <li className="feature-item">
            <div className="feature-icon" aria-hidden="true">
              <CalendarCheck size={19} />
            </div>
            <div>
              <strong>Reportes diarios y semanales listos para exportar</strong>
              <p style={{ margin: '0.2rem 0 0', color: 'var(--text-secondary)', fontSize: '0.92rem' }}>
                Consulta quiénes recibieron su alimento cada día y cuántas veces asistió
                cada becario durante la semana, con descarga en CSV e impresión directa.
              </p>
            </div>
          </li>
        </ul>

        <button
          type="button"
          className="btn btn-secondary btn-sm"
          onClick={onOpenPrinciples}
        >
          <BookOpen size={16} aria-hidden="true" />
          Ver los 20 Principios de Diseño Web aplicados
        </button>
      </section>

      {/* Columna derecha: tarjeta de acceso enfocada y sin carga cognitiva */}
      <section className="card" aria-label="Inicio de sesión por perfil">
        <div
          className="filter-pills"
          role="tablist"
          aria-label="Selecciona tu tipo de usuario"
          style={{ width: '100%', display: 'grid', gridTemplateColumns: '1fr 1fr', marginBottom: '1.25rem' }}
        >
          <button
            type="button"
            role="tab"
            aria-selected={roleTab === 'organizer'}
            aria-pressed={roleTab === 'organizer'}
            className="filter-pill"
            onClick={() => switchRole('organizer')}
          >
            <ShieldCheck size={16} style={{ verticalAlign: 'text-bottom', marginRight: 6 }} aria-hidden="true" />
            Organizador
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={roleTab === 'student'}
            aria-pressed={roleTab === 'student'}
            className="filter-pill"
            onClick={() => switchRole('student')}
          >
            <GraduationCap size={16} style={{ verticalAlign: 'text-bottom', marginRight: 6 }} aria-hidden="true" />
            Alumno Becado
          </button>
        </div>

        {roleTab === 'organizer' ? (
          <form onSubmit={handleOrganizerSubmit} noValidate>
            <h2>Acceso para Organizadores</h2>
            <p style={{ color: 'var(--text-secondary)', fontSize: '0.93rem' }}>
              Registra entregas del día, administra el padrón y genera reportes oficiales.
            </p>

            <div className="form-group" style={{ marginTop: '1rem' }}>
              <label htmlFor="org-user" className="form-label">
                Usuario institucional
              </label>
              <input
                id="org-user"
                type="text"
                className={`input ${errorMsg ? 'input-error' : ''}`}
                placeholder="Ej. coordinacion o comedor"
                value={usuario}
                onChange={(e) => setUsuario(e.target.value)}
                autoComplete="username"
              />
            </div>

            <div className="form-group" style={{ marginTop: '0.9rem' }}>
              <label htmlFor="org-pin" className="form-label">
                PIN de acceso
              </label>
              <input
                id="org-pin"
                type="password"
                className={`input ${errorMsg ? 'input-error' : ''}`}
                placeholder="Ingresa tu PIN de 4 dígitos (1234)"
                value={pin}
                onChange={(e) => setPin(e.target.value)}
                autoComplete="current-password"
              />
            </div>

            {errorMsg && (
              <p className="form-error" role="alert" style={{ marginTop: '0.85rem' }}>
                <AlertCircle size={17} aria-hidden="true" />
                {errorMsg}
              </p>
            )}

            <button
              type="submit"
              className="btn btn-primary"
              style={{ width: '100%', marginTop: '1.15rem' }}
            >
              Entrar al panel del comedor
            </button>

            <div className="demo-box">
              <span className="form-hint" style={{ display: 'block', fontWeight: 600 }}>
                Acceso rápido de demostración (1 clic):
              </span>
              <div className="demo-grid">
                <button
                  type="button"
                  className="btn btn-secondary btn-sm"
                  onClick={() => quickLoginOrganizer('org-1')}
                >
                  Coordinadora Elena
                </button>
                <button
                  type="button"
                  className="btn btn-secondary btn-sm"
                  onClick={() => quickLoginOrganizer('org-2')}
                >
                  Encargado Carlos
                </button>
              </div>
            </div>
          </form>
        ) : (
          <form onSubmit={handleStudentSubmit} noValidate>
            <h2>Consulta de Alumno Becado</h2>
            <p style={{ color: 'var(--text-secondary)', fontSize: '0.93rem' }}>
              Revisa si ya registraste tu comida de hoy y consulta cuántas veces has
              asistido en la semana.
            </p>

            <div className="form-group" style={{ marginTop: '1rem' }}>
              <label htmlFor="stu-matricula" className="form-label">
                Tu matrícula universitaria
              </label>
              <input
                id="stu-matricula"
                type="text"
                className={`input tabular ${errorMsg ? 'input-error' : ''}`}
                placeholder="Ej. 20231408"
                value={matricula}
                onChange={(e) => setMatricula(e.target.value)}
              />
              <span className="form-hint">
                Ingresa los 8 dígitos de tu credencial de estudiante.
              </span>
            </div>

            {errorMsg && (
              <p className="form-error" role="alert" style={{ marginTop: '0.85rem' }}>
                <AlertCircle size={17} aria-hidden="true" />
                {errorMsg}
              </p>
            )}

            <button
              type="submit"
              className="btn btn-primary"
              style={{ width: '100%', marginTop: '1.15rem' }}
            >
              Consultar mi beca alimenticia
            </button>

            <div className="demo-box">
              <span className="form-hint" style={{ display: 'block', fontWeight: 600 }}>
                Probar con alumnos de ejemplo (1 clic):
              </span>
              <div className="demo-grid">
                <button
                  type="button"
                  className="btn btn-secondary btn-sm"
                  onClick={() => loginAsStudent('20231408')}
                >
                  Valeria (Entregada hoy)
                </button>
                <button
                  type="button"
                  className="btn btn-secondary btn-sm"
                  onClick={() => loginAsStudent('20220915')}
                >
                  Diego (Pendiente hoy)
                </button>
              </div>
            </div>
          </form>
        )}
      </section>
    </div>
  );
}
