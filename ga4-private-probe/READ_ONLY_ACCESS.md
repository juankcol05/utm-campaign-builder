# Validación de lectura de bitácora (solo tras visto bueno de TI y Seguridad)

## Restricción
No compartir ni ejecutar todavía si no existe autorización corporativa para que la cuenta `marketing.banfondesa@gmail.com` consulte la bitácora mantenida por `juanklopez05@gmail.com`.

## Solicitud institucional
- Recurso: hoja Google Sheets de inventario de UTMs; solo datos de campañas y enlaces, sin información de clientes.
- Cuenta solicitante: marketing.banfondesa@gmail.com.
- Rol: Lector (sin permiso Editor).
- Finalidad: reconciliar las UTMs del inventario con la propiedad GA4 478353941 para una vista de analítica restringida.
- No abrir el archivo a "Cualquier persona con el enlace"; no alterar permisos de la aplicación pública.

## Preparación
1. Solicitar visto bueno formal de Tecnología/Seguridad.
2. Una vez aprobado, desde el propietario de la hoja: `Compartir → marketing.banfondesa@gmail.com → Lector`. Mantener acceso general restringido.
3. En el proyecto **privado** Apps Script BANFONDESA – Integración GA4 (cuenta marketing.banfondesa@gmail.com), añadir un nuevo archivo de script llamado `SheetProbe.gs` y pegar contenido de `SheetProbe.gs` de esta carpeta.
4. Sustituir el `appsscript.json` del proyecto privado por `appsscript-readonly.json` (contiene todos los permisos del informe GA4 y sólo lectura de hojas). Guardar.
5. Ejecutar manualmente `verificarLecturaBitacora`, aceptar únicamente los permisos indicados, y revisar que devuelva `lectura:true`, filas/columnas correctas; no registra contenido.
6. No desplegar ni copiar estos scripts al proyecto público.
7. Una vez validada la lectura, realizar prueba de matching de 3 a 5 UTMs en el privado; no subir datos reales a GitHub.

## Nota de permisos
El archivo puede tener otros permisos históricos. Auditar y corregir esos permisos con TI si corresponde. Este procedimiento añade solamente un Lector y NO requiere compartir la cuenta del propietario, contraseñas, tokens ni descargar datos al computador personal.
