import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { formatTimeExact, toLocalDateKey } from '../utils/dateUtils';
import { buildInitialSeed, ORGANIZADORES } from '../utils/seedData';

const STORAGE_KEYS = {
  STUDENTS: 'comedor_uni_v1_students',
  MEALS: 'comedor_uni_v1_meals',
  SESSION: 'comedor_uni_v1_session',
  METRICS: 'comedor_uni_v1_metrics',
};

const DiningContext = createContext(null);

function loadFromStorage(key, fallbackFactory) {
  try {
    const raw = localStorage.getItem(key);
    if (raw) return JSON.parse(raw);
  } catch {
    // Si falla el parseo, usamos respaldo limpio
  }
  return fallbackFactory();
}

export function DiningProvider({ children }) {
  const initialSeed = useMemo(() => buildInitialSeed(), []);

  const [students, setStudents] = useState(() =>
    loadFromStorage(STORAGE_KEYS.STUDENTS, () => initialSeed.students)
  );
  const [meals, setMeals] = useState(() =>
    loadFromStorage(STORAGE_KEYS.MEALS, () => initialSeed.meals)
  );
  const [session, setSession] = useState(() =>
    loadFromStorage(STORAGE_KEYS.SESSION, () => null)
  );
  const [metrics, setMetrics] = useState(() =>
    loadFromStorage(STORAGE_KEYS.METRICS, () => ({
      entregasEnSesion: 0,
      exportacionesRealizadas: 0,
      accionesDeshechas: 0,
    }))
  );
  const [toasts, setToasts] = useState([]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.STUDENTS, JSON.stringify(students));
    } catch {
      // Ignorar cuota excedida
    }
  }, [students]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.MEALS, JSON.stringify(meals));
    } catch {
      // Ignorar cuota excedida
    }
  }, [meals]);

  useEffect(() => {
    try {
      if (session) {
        localStorage.setItem(STORAGE_KEYS.SESSION, JSON.stringify(session));
      } else {
        localStorage.removeItem(STORAGE_KEYS.SESSION);
      }
    } catch {
      // Ignorar
    }
  }, [session]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.METRICS, JSON.stringify(metrics));
    } catch {
      // Ignorar
    }
  }, [metrics]);

  const dismissToast = useCallback((id) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const pushToast = useCallback(
    ({ message, type = 'success', undoLabel = 'Deshacer', onUndo = null }) => {
      const id = `toast-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
      setToasts((prev) => [...prev.slice(-2), { id, message, type, undoLabel, onUndo }]);
      setTimeout(() => {
        dismissToast(id);
      }, 6500);
    },
    [dismissToast]
  );

  // Autenticación por roles
  const loginAsOrganizer = useCallback((usuarioInput, pinInput) => {
    const cleanUser = usuarioInput.trim().toLowerCase();
    const found = ORGANIZADORES.find(
      (o) => o.usuario.toLowerCase() === cleanUser && o.pin === pinInput.trim()
    );
    if (!found) {
      return {
        ok: false,
        error: 'Usuario o PIN incorrecto. Verifica tus datos o usa un acceso rápido de prueba.',
      };
    }
    setSession({
      role: 'organizer',
      id: found.id,
      nombre: found.nombre,
      cargo: found.cargo,
    });
    return { ok: true };
  }, []);

  const quickLoginOrganizer = useCallback((orgId) => {
    const found = ORGANIZADORES.find((o) => o.id === orgId) || ORGANIZADORES[0];
    setSession({
      role: 'organizer',
      id: found.id,
      nombre: found.nombre,
      cargo: found.cargo,
    });
  }, []);

  const loginAsStudent = useCallback(
    (matriculaInput) => {
      const cleanMat = matriculaInput.trim();
      const found = students.find(
        (s) => s.matricula.toLowerCase() === cleanMat.toLowerCase()
      );
      if (!found) {
        return {
          ok: false,
          error:
            'No encontramos esa matrícula en el padrón del comedor. Revisa los dígitos ingresados.',
        };
      }
      setSession({
        role: 'student',
        studentId: found.id,
        matricula: found.matricula,
        nombre: found.nombre,
      });
      return { ok: true };
    },
    [students]
  );

  const logout = useCallback(() => {
    setSession(null);
  }, []);

  // Deshacer entrega (Principio 14)
  const undoMeal = useCallback(
    (mealId, studentName = 'el alumno') => {
      setMeals((prev) => prev.filter((m) => m.id !== mealId));
      setMetrics((m) => ({ ...m, accionesDeshechas: m.accionesDeshechas + 1 }));
      pushToast({
        message: `Se anuló el registro de comida de ${studentName}.`,
        type: 'warning',
      });
    },
    [pushToast]
  );

  // Registrar entrega de comida (1 por día por alumno)
  const registerMeal = useCallback(
    (studentId) => {
      const student = students.find((s) => s.id === studentId);
      if (!student) {
        return { ok: false, error: 'No se encontró al alumno seleccionado.' };
      }
      if (!student.activo) {
        return {
          ok: false,
          error: `${student.nombre} tiene su beca inactiva actualmente.`,
        };
      }

      const todayKey = toLocalDateKey();
      const existing = meals.find(
        (m) => m.studentId === studentId && m.dateKey === todayKey
      );
      if (existing) {
        const msg = `${student.nombre} ya recibió su comida hoy a las ${formatTimeExact(
          existing.timestamp
        )}.`;
        pushToast({ message: msg, type: 'warning' });
        return { ok: false, error: msg, existing };
      }

      const nowIso = new Date().toISOString();
      const newMeal = {
        id: `meal-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        studentId,
        dateKey: todayKey,
        timestamp: nowIso,
        encargado: session?.nombre || 'Encargado en turno',
      };

      setMeals((prev) => [newMeal, ...prev]);
      setMetrics((m) => ({ ...m, entregasEnSesion: m.entregasEnSesion + 1 }));

      pushToast({
        message: `Comida entregada a ${student.nombre} (${formatTimeExact(nowIso)}).`,
        type: 'success',
        onUndo: () => undoMeal(newMeal.id, student.nombre),
      });

      return { ok: true, meal: newMeal, student };
    },
    [meals, pushToast, session?.nombre, students, undoMeal]
  );

  const registerMealByQuery = useCallback(
    (matriculaOrQuery) => {
      const clean = matriculaOrQuery.trim();
      if (!clean) {
        return { ok: false, error: 'Escribe una matrícula para registrar la entrega.' };
      }
      const student = students.find(
        (s) => s.matricula.toLowerCase() === clean.toLowerCase()
      );
      if (!student) {
        return {
          ok: false,
          error: `No existe ningún becario con la matrícula «${clean}».`,
        };
      }
      return registerMeal(student.id);
    },
    [registerMeal, students]
  );

  // Gestión del padrón de alumnos becados
  const addStudent = useCallback(
    ({ matricula, nombre, carrera, semestre }) => {
      const cleanMat = matricula.trim();
      const cleanNom = nombre.trim();
      const cleanCar = carrera.trim();
      const semNum = Number(semestre) || 1;

      if (!cleanMat || !cleanNom || !cleanCar) {
        return { ok: false, error: 'Completa la matrícula, nombre completo y carrera.' };
      }

      const duplicate = students.some(
        (s) => s.matricula.toLowerCase() === cleanMat.toLowerCase()
      );
      if (duplicate) {
        return {
          ok: false,
          error: `La matrícula ${cleanMat} ya está registrada en el padrón.`,
        };
      }

      const newStudent = {
        id: `stu-${Date.now()}`,
        matricula: cleanMat,
        nombre: cleanNom,
        carrera: cleanCar,
        semestre: semNum,
        activo: true,
        fechaAlta: toLocalDateKey(),
      };

      setStudents((prev) => [newStudent, ...prev]);
      pushToast({
        message: `${cleanNom} fue dado de alta en el padrón de becas.`,
        type: 'success',
      });
      return { ok: true, student: newStudent };
    },
    [pushToast, students]
  );

  const updateStudent = useCallback(
    (id, { matricula, nombre, carrera, semestre }) => {
      const cleanMat = matricula.trim();
      const cleanNom = nombre.trim();
      const cleanCar = carrera.trim();
      const duplicate = students.some(
        (s) => s.id !== id && s.matricula.toLowerCase() === cleanMat.toLowerCase()
      );
      if (duplicate) {
        return {
          ok: false,
          error: `Otra persona ya tiene asignada la matrícula ${cleanMat}.`,
        };
      }

      setStudents((prev) =>
        prev.map((s) =>
          s.id === id
            ? {
                ...s,
                matricula: cleanMat,
                nombre: cleanNom,
                carrera: cleanCar,
                semestre: Number(semestre) || s.semestre,
              }
            : s
        )
      );
      pushToast({
        message: `Datos actualizados de ${cleanNom}.`,
        type: 'success',
      });
      return { ok: true };
    },
    [pushToast, students]
  );

  const toggleStudentActive = useCallback(
    (id) => {
      const target = students.find((s) => s.id === id);
      if (!target) return;
      const nextState = !target.activo;

      setStudents((prev) =>
        prev.map((s) => (s.id === id ? { ...s, activo: nextState } : s))
      );

      pushToast({
        message: nextState
          ? `Se reactivó la beca de ${target.nombre}.`
          : `Se dio de baja temporal a ${target.nombre}.`,
        type: nextState ? 'success' : 'warning',
        onUndo: () => {
          setStudents((prev) =>
            prev.map((s) => (s.id === id ? { ...s, activo: target.activo } : s))
          );
          setMetrics((m) => ({ ...m, accionesDeshechas: m.accionesDeshechas + 1 }));
        },
      });
    },
    [pushToast, students]
  );

  const trackExport = useCallback(() => {
    setMetrics((m) => ({ ...m, exportacionesRealizadas: m.exportacionesRealizadas + 1 }));
  }, []);

  const resetDemoData = useCallback(() => {
    const fresh = buildInitialSeed();
    setStudents(fresh.students);
    setMeals(fresh.meals);
    pushToast({
      message: 'Datos de demostración restaurados a su estado inicial.',
      type: 'success',
    });
  }, [pushToast]);

  const value = useMemo(
    () => ({
      students,
      meals,
      session,
      metrics,
      toasts,
      dismissToast,
      loginAsOrganizer,
      quickLoginOrganizer,
      loginAsStudent,
      logout,
      registerMeal,
      registerMealByQuery,
      undoMeal,
      addStudent,
      updateStudent,
      toggleStudentActive,
      trackExport,
      resetDemoData,
    }),
    [
      students,
      meals,
      session,
      metrics,
      toasts,
      dismissToast,
      loginAsOrganizer,
      quickLoginOrganizer,
      loginAsStudent,
      logout,
      registerMeal,
      registerMealByQuery,
      undoMeal,
      addStudent,
      updateStudent,
      toggleStudentActive,
      trackExport,
      resetDemoData,
    ]
  );

  return <DiningContext.Provider value={value}>{children}</DiningContext.Provider>;
}

export function useDining() {
  const ctx = useContext(DiningContext);
  if (!ctx) {
    throw new Error('useDining debe utilizarse dentro de DiningProvider');
  }
  return ctx;
}
