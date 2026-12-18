# Seguridad Oleolab 4.8.0
## Personalización de los campos de correo
- En Correo automático → Vista previa, arrastra el control de cada campo o usa las flechas de arriba y abajo.
- Edita la etiqueta directamente sobre el campo. Si borras el texto, se recupera la etiqueta original.
- Guarda la configuración. Cada tipo de notificación conserva su orden y etiquetas en CONFIG_CORREO. Las opciones seleccionadas posteriormente se agregan al final.
- Los datos y las claves del formulario no se modifican. Los permisos de destinatarios limitados siguen aplicándose a las claves originales, nunca al nombre editado. El folio y acceso al portal permanecen fijos.
- Las configuraciones anteriores se leen sin necesidad de reinstalar o migrar manualmente la base de datos. Los cambios se aplican a futuros envíos; no se reenvían alertas anteriores.
## Actualización
Sustituye Code.gs e Index.html y guarda e implementa una nueva versión sobre la implementación corporativa existente. Si no instalaste Workflow.gs de 4.7.0, inclúyelo. No ejecutes setup_.
## Pruebas
Sintaxis de servidor y cliente, simulación de persistencia ordenada, etiquetas personalizadas, plantillas existentes, texto/HTML, confidencialidad, autorización, conflictos y movimiento de campos. Pendiente la prueba interactiva de arrastre y el envío real en el despliegue corporativo.
