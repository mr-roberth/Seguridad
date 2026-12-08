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
