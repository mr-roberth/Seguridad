# Seguridad Oleolab v4.6.0 — Catálogos

## Despliegue en Workspace

1. Abre el proyecto de Apps Script corporativo de Seguridad. Conserva los archivos Schema.gs, Admin.gs y Workflow.gs de la versión 4.5.1.
2. Sustituye el contenido de Code.gs e Index.html por los archivos de esta versión. Guarda.
3. Implementar → Administrar implementaciones → editar la implementación actual → Nueva versión → Implementar. No crees otra implementación ni ejecutes setup_.
4. Abre el portal con una cuenta administradora. Aparecerá Catálogos. La primera carga autenticada crea la hoja CATALOGOS_OPCIONES en la base de datos existente, conserva CATALOGOS y copia sus áreas actuales (si no hay ninguna, carga las 22 áreas base), además de las opciones originales de las demás categorías.
5. Comprueba una alta, renombrado, desactivación y reactivación de una opción de prueba. Verifica otra sesión de Colaborador: no tendrá acceso al módulo ni permiso para modificarlo.

## Comportamiento

- Se administran áreas, turnos, lesiones, partes del cuerpo, clasificación de lesiones, factores de riesgo, EPP, EPP adecuado y traslado médico.
- Tipo de evento y severidad 1–5 permanecen fijos por sus reglas y gráficas. Las opciones exclusivas No presenta lesión, Por determinar (lesión) y Ninguno (EPP) están protegidas.
- Renombrar archiva el nombre anterior y activa el nuevo; no altera expedientes previos. Las etiquetas archivadas siguen disponibles para validar capturas en cola o borradores anteriores con identificador de sincronización y fecha declarada, para evitar pérdida de datos offline. Los formularios nuevos cargan solamente opciones activas.
- Cambios simultáneos se detectan; el administrador debe actualizar la lista. Se registra el movimiento en AUDITORIA cuando esta ya está habilitada. La hoja CATALOGOS queda como respaldo; a partir de esta versión, gestionar opciones desde Catálogos.
- El Dashboard conserva y muestra valores originales de reportes, incluidos turnos y clasificaciones personalizados.

## Verificación

Validación estática de JavaScript y simulaciones de migración, autorización, alta, cambio de nombre, desactivación/reactivación, duplicados, bloqueo de fórmulas, opciones protegidas, conflicto de edición, formulario dinámico y auditoría. Falta realizar prueba real en la implementación privada de Google Workspace.
