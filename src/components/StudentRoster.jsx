import React, { useMemo, useState } from 'react';
import {
  AlertCircle,
  CheckCircle2,
  Edit3,
  Search,
  UserMinus,
  UserPlus,
  UserCheck,
  X,
} from 'lucide-react';
import { useDining } from '../context/DiningContext';

const CARRERAS_SUGERIDAS = [
  'Ingeniería de Software',
  'Ingeniería Civil',
  'Ingeniería Mecatrónica',
  'Ingeniería Química',
  'Licenciatura en Nutrición',
  'Arquitectura',
  'Contaduría Pública',
  'Psicología Educativa',
  'Derecho',
];

export default function StudentRoster() {
  const { students, addStudent, updateStudent, toggleStudentActive } = useDining();

  const [search, setSearch] = useState('');
  const [stateFilter, setStateFilter] = useState('active'); // 'active' | 'inactive' | 'all'
  const [modalOpen, setModalOpen] = useState(false);
  const [editingStudent, setEditingStudent] = useState(null);

  const [matricula, setMatricula] = useState('');
  const [nombre, setNombre] = useState('');
  const [carrera, setCarrera] = useState(CARRERAS_SUGERIDAS[0]);
  const [semestre, setSemestre] = useState('7');
  const [formError, setFormError] = useState('');

  const activeCount = useMemo(
    () => students.filter((s) => s.activo).length,
    [students]
  );
  const inactiveCount = students.length - activeCount;

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return students
      .filter((s) => {
        if (stateFilter === 'active' && !s.activo) return false;
        if (stateFilter === 'inactive' && s.activo) return false;
        if (!q) return true;
        return (
          s.nombre.toLowerCase().includes(q) ||
          s.matricula.toLowerCase().includes(q) ||
          s.carrera.toLowerCase().includes(q)
        );
      })
      .sort((a, b) => a.nombre.localeCompare(b.nombre, 'es'));
  }, [search, stateFilter, students]);

  const openCreateModal = () => {
    setEditingStudent(null);
    setMatricula('');
    setNombre('');
    setCarrera(CARRERAS_SUGERIDAS[0]);
    setSemestre('5');
    setFormError('');
    setModalOpen(true);
  };

  const openEditModal = (stu) => {
    setEditingStudent(stu);
    setMatricula(stu.matricula);
    setNombre(stu.nombre);
    setCarrera(stu.carrera);
    setSemestre(String(stu.semestre));
    setFormError('');
    setModalOpen(true);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    setFormError('');

    if (!/^[A-Za-z0-9-]{4,14}$/.test(matricula.trim())) {
      setFormError('La matrícula debe tener entre 4 y 14 caracteres alfanuméricos.');
      return;
    }
    if (nombre.trim().length < 5) {
      setFormError('Escribe el nombre y apellidos completos del estudiante.');
      return;
    }

    const res = editingStudent
      ? updateStudent(editingStudent.id, { matricula, nombre, carrera, semestre })
      : addStudent({ matricula, nombre, carrera, semestre });

    if (!res.ok) {
      setFormError(res.error);
      return;
    }
    setModalOpen(false);
  };

  return (
    <section aria-labelledby="roster-heading">
      <div className="section-header">
        <div>
          <h1 id="roster-heading">Padrón de Alumnos Becados</h1>
          <p className="section-lead">
            Administra el listado oficial de estudiantes beneficiarios de la beca
            alimenticia: altas, modificaciones y bajas con opción de deshacer.
          </p>
        </div>

        <button type="button" className="btn btn-primary" onClick={openCreateModal}>
          <UserPlus size={18} aria-hidden="true" />
          Agregar alumno becado
        </button>
      </div>

      <div className="card">
        <div className="toolbar">
          <div className="search-box">
            <Search size={18} aria-hidden="true" />
            <input
              type="search"
              className="input"
              aria-label="Buscar en el padrón por matrícula, nombre o carrera"
              placeholder="Buscar becario por matrícula, nombre o carrera..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>

          <div className="filter-pills" role="group" aria-label="Filtrar estado de beca">
            <button
              type="button"
              className="filter-pill"
              aria-pressed={stateFilter === 'active'}
              onClick={() => setStateFilter('active')}
            >
              Activos ({activeCount})
            </button>
            <button
              type="button"
              className="filter-pill"
              aria-pressed={stateFilter === 'inactive'}
              onClick={() => setStateFilter('inactive')}
            >
              Dados de baja ({inactiveCount})
            </button>
            <button
              type="button"
              className="filter-pill"
              aria-pressed={stateFilter === 'all'}
              onClick={() => setStateFilter('all')}
            >
              Todos ({students.length})
            </button>
          </div>
        </div>

        <div className="table-wrap">
          <table className="data-table">
            <thead>
              <tr>
                <th>Matrícula</th>
                <th>Nombre Completo</th>
                <th>Programa Educativo</th>
                <th>Semestre</th>
                <th>Estado de Beca</th>
                <th style={{ textAlign: 'right' }}>Acciones</th>
              </tr>
            </thead>
            <tbody>
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan={6} style={{ textAlign: 'center', padding: '2rem', color: 'var(--text-secondary)' }}>
                    No se encontraron estudiantes en esta vista del padrón.
                  </td>
                </tr>
              ) : (
                filtered.map((stu) => (
                  <tr key={stu.id}>
                    <td className="tabular" style={{ fontWeight: 700 }}>
                      {stu.matricula}
                    </td>
                    <td>
                      <div style={{ fontWeight: 600 }}>{stu.nombre}</div>
                      <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                        Alta: {stu.fechaAlta}
                      </div>
                    </td>
                    <td>{stu.carrera}</td>
                    <td className="tabular">{stu.semestre}.°</td>
                    <td>
                      {stu.activo ? (
                        <span className="badge badge-success">
                          <CheckCircle2 size={14} aria-hidden="true" /> Vigente
                        </span>
                      ) : (
                        <span className="badge badge-inactive">Baja temporal</span>
                      )}
                    </td>
                    <td style={{ textAlign: 'right' }}>
                      <div style={{ display: 'inline-flex', gap: '0.45rem' }}>
                        <button
                          type="button"
                          className="btn btn-secondary btn-sm"
                          onClick={() => openEditModal(stu)}
                        >
                          <Edit3 size={15} aria-hidden="true" />
                          Editar
                        </button>
                        {stu.activo ? (
                          <button
                            type="button"
                            className="btn btn-danger-soft btn-sm"
                            onClick={() => toggleStudentActive(stu.id)}
                          >
                            <UserMinus size={15} aria-hidden="true" />
                            Dar de baja
                          </button>
                        ) : (
                          <button
                            type="button"
                            className="btn btn-primary btn-sm"
                            onClick={() => toggleStudentActive(stu.id)}
                          >
                            <UserCheck size={15} aria-hidden="true" />
                            Reactivar
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {modalOpen && (
        <div
          className="modal-backdrop"
          role="dialog"
          aria-modal="true"
          aria-labelledby="student-modal-title"
          onClick={(e) => {
            if (e.target === e.currentTarget) setModalOpen(false);
          }}
        >
          <div className="modal-panel">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.75rem' }}>
              <h2 id="student-modal-title" style={{ margin: 0 }}>
                {editingStudent ? 'Editar datos del becario' : 'Alta de nuevo alumno becado'}
              </h2>
              <button
                type="button"
                className="btn btn-ghost btn-sm"
                onClick={() => setModalOpen(false)}
                aria-label="Cerrar formulario"
              >
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleSubmit} noValidate>
              <div className="form-group">
                <label htmlFor="form-matricula" className="form-label">
                  Matrícula universitaria *
                </label>
                <input
                  id="form-matricula"
                  type="text"
                  className="input tabular"
                  placeholder="Ej. 20231950"
                  value={matricula}
                  onChange={(e) => setMatricula(e.target.value)}
                  required
                />
              </div>

              <div className="form-group" style={{ marginTop: '0.85rem' }}>
                <label htmlFor="form-nombre" className="form-label">
                  Nombre completo del estudiante *
                </label>
                <input
                  id="form-nombre"
                  type="text"
                  className="input"
                  placeholder="Nombre(s) y apellidos"
                  value={nombre}
                  onChange={(e) => setNombre(e.target.value)}
                  required
                />
              </div>

              <div
                style={{
                  display: 'grid',
                  gridTemplateColumns: '1fr 125px',
                  gap: '0.85rem',
                  marginTop: '0.85rem',
                }}
              >
                <div className="form-group">
                  <label htmlFor="form-carrera" className="form-label">
                    Carrera / Programa *
                  </label>
                  <input
                    id="form-carrera"
                    list="carreras-list"
                    className="input"
                    value={carrera}
                    onChange={(e) => setCarrera(e.target.value)}
                    required
                  />
                  <datalist id="carreras-list">
                    {CARRERAS_SUGERIDAS.map((c) => (
                      <option key={c} value={c} />
                    ))}
                  </datalist>
                </div>

                <div className="form-group">
                  <label htmlFor="form-semestre" className="form-label">
                    Semestre
                  </label>
                  <select
                    id="form-semestre"
                    className="select tabular"
                    value={semestre}
                    onChange={(e) => setSemestre(e.target.value)}
                  >
                    {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((n) => (
                      <option key={n} value={n}>
                        {n}.°
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {formError && (
                <p className="form-error" role="alert" style={{ marginTop: '0.9rem' }}>
                  <AlertCircle size={17} aria-hidden="true" />
                  {formError}
                </p>
              )}

              <div
                style={{
                  display: 'flex',
                  justifyContent: 'flex-end',
                  gap: '0.65rem',
                  marginTop: '1.35rem',
                }}
              >
                <button
                  type="button"
                  className="btn btn-secondary"
                  onClick={() => setModalOpen(false)}
                >
                  Cancelar
                </button>
                <button type="submit" className="btn btn-primary">
                  {editingStudent ? 'Guardar cambios' : 'Registrar en el padrón'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </section>
  );
}
