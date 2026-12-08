# OLEOLAB | Seguridad e Higiene

## Instalación
1. En la cuenta corporativa de Google Workspace abre https://script.google.com/ y crea un proyecto independiente.
2. Copia los archivos de apps-script/Schema.gs, Code.gs e Index.html en archivos del mismo nombre (Index debe ser de tipo HTML).
3. Ejecuta setup_ desde el editor como propietario autorizado. Autoriza Sheets, Drive y correo. Esta función crea la base de datos y una carpeta privada de evidencias; el correo del propietario queda como Admin. La URL de Sheets aparece en el registro de ejecución.
4. En la hoja CATALOGOS añade las opciones EXACTAS del desplegable de áreas original, una por fila. No se han inventado áreas.
5. Implementar > Nueva implementación > Aplicación web. Ejecutar como propietario; acceso exclusivamente a usuarios de la organización. Verifica con dos cuentas del dominio que Session.getActiveUser().getEmail() devuelve la identidad real y que la lista USUARIOS limita acceso. Si no devuelve identidad, no habilites acceso público ni retires la comprobación.
6. Añade usuarios autorizados desde la pestaña Usuarios. Prueba registro, carga y lectura de fotos, asignación, cambio de estado, cierre, permisos, notificación y dashboard con datos ficticios antes de operar.
7. Si deseas GitHub Pages como puerta de entrada, sustituye el enlace de index.html por la URL /exec de la implementación y activa Pages desde Settings > Pages > main / root. El formulario real se sirve desde Apps Script para mantener autenticación de Workspace y evitar problemas de CORS. No publiques datos, tokens, fotos ni hojas en GitHub.

## Alcance y límites de esta versión
- Formulario original según capturas, 24 preguntas más evidencia. Catálogo de área pendiente. Ortografía normalizada; opciones visibles preservadas.
- Fotos JPEG, PNG, WebP hasta 5 por expediente en total, 10 MB cada una. Un fallo al cargar evidencia no elimina el reporte ya registrado; se puede reintentar desde seguimiento. 
- WhatsApp abre el selector de contactos con texto sin detalles de salud; no confirma entrega ni envía automáticamente. Correos solo a usuarios activos registrados y sujetos a cuotas de Apps Script.
- Dirección recibe indicadores agregados; responsables y colaboradores solo expedientes propios/asignados. Seguridad y Admin gestionan casos. 
- Código fuente inicial, no probado en ejecución real. No debe usarse con datos reales hasta validar permisos, concurrencia, integridad, retención, privacidad, y funcionamiento con cuentas del dominio.


## V3 — acceso y dashboard histórico
- Reemplazar Code.gs e Index.html en el proyecto Apps Script, conservar Schema.gs y las propiedades DB/FOLDER existentes. Si la base ya existe, ejecutar migratePermissions_ una vez como propietario; no ejecutar setup_ de nuevo.
- La columna Vistas de USUARIOS controla acceso por usuario. Si está vacía se aplican valores seguros por rol: Colaborador solo Nueva alerta; Responsable Nueva alerta y Seguimiento; Seguridad Nueva alerta, Seguimiento y Dashboard; Dirección Dashboard; Admin todas. NINGUNA significa sin vistas. Usuarios se reserva a Admin. La autorización se comprueba en servidor en cada llamada.
- Implementar como propietario, restringir el acceso a Google Workspace de la organización; verificar con varias cuentas que Session.getActiveUser().getEmail() devuelve el correo real, y que los usuarios inactivos o no registrados son rechazados. No utilizar la vista pública para reportar incidentes ni ingresar datos reales. Esta vista solo simula perfiles y no tiene autenticación.
- En Configuración del proyecto > Propiedades del script, añadir DASHBOARD_ID con el ID privado del archivo Dashboard Seguridad Industrial · Oleolab · Rediseño 2026. Se usa la pestaña Dashboard Resumen, celdas A9/D9/G9/J9/M9/A14/I14 y C5/G5/K5/O5 para los filtros visibles; las gráficas se leen de los objetos de gráfico de la hoja. Si se elige otro libro, verificar primero su distribución de celdas y gráficas. No compartir el ID ni datos privados en GitHub.
- El histórico refleja los filtros configurados en Sheets; la app no modifica esos filtros. Cada gráfica se carga bajo demanda. No se han integrado los reportes nuevos con el histórico Captura; los indicadores de seguimiento de alertas se calculan aparte.
- Antes de producción, actualizar implementación a nueva versión y probar permisos con colaborador, responsable y admin (incluyendo intentos de llamar directamente a funciones sin permiso), identidad, carga de evidencia y gráficos. La sintaxis JavaScript fue comprobada, pero no se ha ejecutado una prueba real de Apps Script ni verificado la publicación de Pages.


## V4 — captura condicional
Actualizar los tres archivos Schema.gs, Code.gs e Index.html juntos y crear nueva versión de la implementación. No se requieren columnas nuevas en ALERTAS: las respuestas se guardan en Datos JSON. Fecha/hora de reporte se generan en servidor al registrar (America/Mexico_City); se conserva la fecha/hora del evento capturada. Aviso se divide en nombre y puesto, conservando el campo combinado para compatibilidad. Se excluyen campos no aplicables en servidor. Hasta 5 evidencias totales por folio, 10 MB cada una, JPEG/PNG/WebP/MP4/WebM/MOV/3GPP. Cámara y video dependen del navegador; si falla la carga posterior al registro se permite reintentar durante la misma sesión. La vista pública no guarda datos. Verificar las cinco rutas, permisos, formatos y captura móvil con datos ficticios antes de producción.
