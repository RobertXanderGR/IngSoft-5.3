# Comedor Universitario — Sistema de Beca Alimenticia

Aplicación web desarrollada en **React + Vite** con almacenamiento persistente en `localStorage`, diseñada con **tipografías con serifa** (`Fraunces` y `Source Serif 4`) y **paleta de colores cálidos** aplicando los **20 Principios para diseñar interfaces web**.

## Cómo ejecutar el proyecto

```bash
npm install
npm run dev
```

## Accesos de prueba incluidos

### 1. Rol Organizador / Encargado
- **Usuario:** `coordinacion` · **PIN:** `1234` (Lic. Elena Morales Vega)
- **Usuario:** `comedor` · **PIN:** `1234` (Mtro. Carlos Rivera Soto)
- También cuenta con botones de acceso rápido en 1 clic desde la pantalla de inicio.

### 2. Rol Alumno Becado
- **Matrícula con comida entregada hoy:** `20231408` (Valeria Hernández Ríos)
- **Matrícula pendiente por recoger hoy:** `20220915` (Diego Alejandro Mendoza Cruz)
- O cualquier matrícula activa del padrón (`20241132`, `20231840`, `20250421`, etc.).

## Módulos principales
1. **Entrega del Día:** Registro de 1 comida diaria por becario con fecha y hora exacta (`HH:mm:ss`), prevención de entregas duplicadas, registro rápido por matrícula y botón **Deshacer**.
2. **Reporte Diario (Organizadores):** Registro cronológico por fecha de quiénes recibieron su alimento, quiénes faltaron, gráfica de horarios de mayor afluencia, exportación a **CSV** e **Impresión / PDF**.
3. **Reporte Semanal por Alumno:** Conteo semanal (`X de 5 comidas`) de cuántas veces asistió cada alumno con desglose de lunes a viernes y hora de cada entrega, ficha individual, exportación a **CSV** e **Impresión / PDF**.
4. **Padrón de Becarios:** Alta de nuevos alumnos con validación en tiempo real, edición, baja temporal y reactivación con opción de deshacer.
5. **Portal del Alumno:** Consulta personal del estado de su comida de hoy y su reporte semanal descargable/imprimible.
