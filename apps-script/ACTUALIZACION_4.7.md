# Seguridad Oleolab 4.7.0

## Instalación
Sustituye Code.gs, Index.html y Workflow.gs en tu proyecto de Apps Script. Conserva los demás archivos, guarda e implementa una nueva versión sobre la implementación existente. No ejecutes setup_ ni reinstales la base de datos. El enlace se conserva.

## Correo automático
Solo el rol Admin verá el panel. Configura por separado nueva alerta, asignación y cambio de fecha compromiso, y cierre. Puedes activar/desactivar, editar asunto, título y texto inicial, seleccionar datos y ver una vista previa ficticia sin enviar. Variables de asunto: {folio}, {evento}, {area}, {estado}. El folio y enlace interno siempre aparecen.
Para la nueva alerta, configura grupos destinatarios existentes. Las personas involucradas sin acceso completo solo reciben los campos seleccionados de tipo de evento, área y estado. No se admiten destinatarios externos. Las asignaciones solo se envían a responsables activos autorizados y el cierre a administradores activos; las evidencias de seguimiento son opcionales en el correo de cierre. El envío manual no cambia.
Los valores previos se mantienen por defecto. Al guardar por primera vez se crea CONFIG_CORREO en la BD privada, y se audita el cambio. Los planes de nuevas alertas se conservan para evitar reenvíos retroactivos o duplicados al sincronizar. El ajuste afecta las próximas notificaciones.
Las etiquetas de catálogos, reportes, dashboard y correos se muestran en formato oración, conservando los valores originales de los expedientes para las reglas y agregaciones. Siglas técnicas y datos escritos por usuarios se mantienen.
Verificado: análisis de sintaxis y pruebas simuladas de permisos, persistencia, conflictos, selección de campos, privacidad, escape de HTML, asunto, reintentos, desactivación de envíos, asignación, cierre y presentación de opciones. No se enviaron correos reales. Falta desplegar y probar en el Workspace corporativo.
