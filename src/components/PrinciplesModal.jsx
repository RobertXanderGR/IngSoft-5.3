import React, { useEffect } from 'react';
import { X } from 'lucide-react';

const PRINCIPIOS = [
  [1, 'Diseño centrado en el usuario', 'Flujo pensado para la fila real del comedor: entrega en 1 clic o por matrícula y consulta directa para el becario.'],
  [2, 'Jerarquía visual', 'Encabezados con serifa Fraunces, indicadores clave (KPIs) destacados arriba y tablas secundarias debajo.'],
  [3, 'Simplicidad (menos es más)', 'Cada vista resuelve una tarea clara (Entregar, Reporte Diario, Reporte Semanal o Padrón) sin adornos innecesarios.'],
  [4, 'Reducción de la carga cognitiva', 'Formularios breves, filtros simples por estado y botones de demostración en 1 clic.'],
  [5, 'Consistencia y unidad', 'Misma paleta cálida (terracota, crema y café espresso), botones, insignias y tipografías en ambos roles.'],
  [6, 'Accesibilidad universal', 'Contraste superior a 6:1 (WCAG AA/AAA), navegación por teclado, enlace para saltar al contenido y estados con ícono + texto.'],
  [7, 'Diseño responsivo (mobile-first)', 'Controles táctiles de al menos 44 px de altura, cuadrículas adaptables y tablas con desplazamiento fluido en móvil.'],
  [8, 'Retroalimentación inmediata', 'Avisos emergentes (toasts) al instante, cambio inmediato de fila a «Entregada» y actualización en vivo de contadores.'],
  [9, 'Navegación predecible e intuitiva', 'Barra superior fija con pestañas claras, rol activo visible y botón de salida siempre en el mismo sitio.'],
  [10, 'Espacio negativo (espacio en blanco)', 'Márgenes amplios y relleno generoso en tarjetas sobre fondo marfil cálido para evitar saturación visual.'],
  [11, 'Tipografía legible y escalable', 'Serifa editorial Fraunces + Source Serif 4 con interlineado 1.6, escalado fluido clamp() y números tabulares alineados.'],
  [12, 'Contraste intencional', 'Texto café profundo (#261810) sobre papel crema (#FFFDF9) y llamadas a la acción en terracota intenso (#9E3818).'],
  [13, 'Llamadas a la acción (CTA) claras', 'Botones con verbos explícitos: «Entregar comida», «Exportar CSV del día», «Imprimir reporte», «Agregar becario».'],
  [14, 'Prevención y manejo de errores', 'Bloqueo automático de doble comida el mismo día, validación de matrículas duplicadas y botón «Deshacer» en entregas y bajas.'],
  [15, 'Patrones de lectura natural', 'Pantalla de acceso en patrón «Z» y paneles operativos en patrón «F» (resumen superior, filtros a la izquierda y tabla).'],
  [16, 'Proximidad y agrupación', 'Buscadores y filtros unidos visualmente a la tabla que controlan; datos del alumno agrupados con su estado diario.'],
  [17, 'Rendimiento y velocidad percibida', 'Búsqueda y filtrado instantáneos en memoria con persistencia automática en almacenamiento local sin tiempos de espera.'],
  [18, 'Lenguaje claro y cotidiano', 'Mensajes directos en español universitario («Ya recibió su comida hoy a las 12:14», «4 de 5 comidas esta semana»).'],
  [19, 'Microinteracciones con propósito', 'Transiciones suaves en barras de progreso semanal y avisos, respetando prefers-reduced-motion.'],
  [20, 'Iteración basada en datos reales', 'Gráfica de afluencia por horario y métricas operativas en tiempo real para mejorar la atención del comedor.'],
];

export default function PrinciplesModal({ open, onClose }) {
  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div
      className="modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-labelledby="principles-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="modal-panel" style={{ maxWidth: 760 }}>
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'flex-start',
            gap: '1rem',
            marginBottom: '1rem',
          }}
        >
          <div>
            <h2 id="principles-title" style={{ marginBottom: '0.2rem' }}>
              20 Principios para Diseñar Interfaces Web aplicados
            </h2>
            <p style={{ margin: 0, color: 'var(--text-secondary)', fontSize: '0.92rem' }}>
              Cómo cumple cada principio esta aplicación del Comedor Universitario:
            </p>
          </div>
          <button
            type="button"
            className="btn btn-ghost btn-sm"
            onClick={onClose}
            aria-label="Cerrar ventana de principios"
          >
            <X size={20} />
          </button>
        </div>

        <div style={{ display: 'grid', gap: '0.65rem' }}>
          {PRINCIPIOS.map(([num, titulo, desc]) => (
            <div
              key={num}
              style={{
                padding: '0.75rem 0.95rem',
                borderRadius: '8px',
                background: 'var(--bg-canvas)',
                border: '1px solid var(--border-soft)',
              }}
            >
              <strong style={{ color: 'var(--accent-primary)' }}>
                {num}. {titulo}:
              </strong>{' '}
              <span style={{ color: 'var(--text-primary)', fontSize: '0.94rem' }}>
                {desc}
              </span>
            </div>
          ))}
        </div>

        <div style={{ marginTop: '1.25rem', textAlign: 'right' }}>
          <button type="button" className="btn btn-primary" onClick={onClose}>
            Entendido
          </button>
        </div>
      </div>
    </div>
  );
}
