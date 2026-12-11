# BANFONDESA | Generador UTM + Analítica GA4 | Actualización 11-12-2026

**Estado:** cambio funcional preparado en GitHub. **Sin despliegue en Apps Script ni cambio de la URL oficial** desde esta rama.

## Alcance exacto

Se preservan siete archivos y cuatro módulos:
1. Generación de UTMs con URL larga, is.gd, formulario y validaciones originales.
2. Resumen visual original con UTMs creadas, fuentes, medios y campañas.
3. Analítica GA4 integrada, con sesiones, vistas, UTMs activas, tasa de interacción, evolución diaria, top 10 y filtros. **Resultados por UTM: 30 filas por página**, con páginas numéricas, anterior/siguiente, scroll al encabezado de resultados y actualización según filtros.
4. Histórico de URLs originales con exportación a Excel/CSV/TXT y **paginación de 40**, sin cambios.

### Archivos que cambian respecto al proyecto unificado actual
- `google-apps-script/AnalyticsClient.html`: cambia paginación a **30** y mejora navegación.
- `google-apps-script/AnalyticsPanel.html`: añade indicación visible sobre las 30 filas y ancla al título.
- `google-apps-script/AnalyticsBackend.gs`: no exige cuenta Google al visitante; valida exclusivamente la identidad del *servidor* (`marketing.banfondesa@gmail.com`) para un despliegue `Ejecutar como: Yo`.

Los archivos `Code.gs`, `Index.html`, `Styles.html`, `Client.html`, `appsscript-unified.json` permanecen idénticos a la versión unificada previa. No se crea una hoja nueva ni se mueven registros.

## Acceso público por URL: implicación que debe aceptar BANFONDESA

Una implementación con `Quién tiene acceso: Cualquier persona` y `Ejecutar como: Yo` permite que **cualquier persona que tenga la URL**, incluso sin cuenta Google, use el generador y consulte el histórico **y las métricas internas de GA4**. La identidad del visitante no es visible de forma fiable en Apps Script en este modo. No hay control individual, revocación por empleado ni trazabilidad individual; los permisos se ejercen como cuenta Marketing.

La aplicación no expone claves OAuth desde el código cliente, pero **sí expone métricas y nombres internos de campañas**. **No hacer público el módulo GA4 sin aprobación de Tecnología/Seguridad y del dueño de esos datos.** Opción más segura: despliegue restringido con cuentas autorizadas, o separar GA4 en un portal autenticado.

## Cómo actualizar la prueba sin afectar el generador público

1. Entrar al proyecto Google Apps Script existente **BANFONDESA – UTM Builder + Analytics GA4**, con `marketing.banfondesa@gmail.com`. No entrar al proyecto antiguo ni al proyecto privado anterior `BANFONDESA – Integración GA4`.
2. En el editor, abrir `AnalyticsClient.html`, seleccionar todo y reemplazar por el archivo de esta rama; guardar.
3. Hacer lo mismo con `AnalyticsPanel.html`.
4. Reemplazar también `AnalyticsBackend.gs`; guardar. No tocar otros cuatro archivos.
5. Ejecutar `verificarAplicacionUnificada` desde `Código.gs` para validar acceso a la bitácora y a GA4.
6. Usar `Implementar → Probar implementaciones` para revisar la versión más reciente /dev bajo la cuenta propietaria. Verificar generación y lectura de la bitácora (pruebas de escritura reales solo si existe autorización para crear una UTM de QA).
7. Si está aprobado publicar con acceso abierto: `Implementar → Administrar implementaciones → selección de la app web existente → Editar`, seleccionar **Nueva versión**, `Ejecutar como: Yo (Marketing)` y **Quién tiene acceso: Cualquier persona**, si esa opción está disponible, luego `Implementar`. Este procedimiento mantiene la URL de esa aplicación. Si la opción no aparece, la política de la cuenta puede bloquear el acceso anónimo: no eludir una restricción institucional.
8. Abrir URL `/exec` en navegador normal y ventana InPrivate/Incógnito **sin iniciar sesión**: deben verse los cuatro módulos, 30 filas como máximo en la tabla GA4 y hasta 40 en histórico, y debe ser posible usar Anterior/Siguiente.
9. Desde otra sesión, crear una UTM autorizada de QA y verificar que aparece en la misma hoja y bitácora del otro navegador tras actualizar/reabrir (el histórico original se consulta cada 30 segundos).
10. **No modificar GitHub Pages hasta aprobar la prueba.** La URL de producción heredada apunta al despliegue anterior: actualizarla para apuntar al `/exec` unificado solo después de verificar el destino y respaldar la URL anterior. Esta redirección todavía está pendiente.

## Pruebas hechas en desarrollo (sin tocar la hoja real)

- Parseo JavaScript backend/frontend sin errores.
- 65 registros GA4 simulados: páginas 1–30, 31–60, 61–65.
- Filtros reducen resultados y reinician a la primera página.
- Sesiones GA4 y registros de Sheets consultados de forma nueva en cada solicitud; sin `CacheService` de aplicación.
- Simulación de usuario anónimo: `Session.getActiveUser().getEmail()` vacío, con `Session.getEffectiveUser()` = Marketing. Acceso permitido; otras identidades de ejecución rechazadas.
- Generación, reintento idempotente, is.gd y consulta de bitácora simulados.
- Código original `Client.html` idéntico al de producción inicial; se mantienen IDs y 1 solo `doGet`.
- No hay duplicidad de IDs HTML ni referencias de DOM sin resolver.

## Pruebas que todavía **NO** se han realizado

- Navegador real con implementación nueva bajo múltiples equipos (anónimo y autenticado).
- Registro/escritura real y acortador is.gd contra producción después del cambio.
- Cotejo de cifras de GA4 por UTM con la interfaz de Analytics tras publicar.
- Redirección desde el enlace histórico del generador, pues falta la URL /exec del unificado.

## Criterio de aceptación
No reemplazar la URL principal hasta que: (a) QA de 4 módulos en ambas ventanas, (b) conteos del Sheet coincidan, (c) botones de 30 y 40 filas operen, (d) se revise el riesgo de datos GA4 al público, (e) aprobación de propietario y Tecnología.

## Referencias oficiales
- https://developers.google.com/apps-script/guides/web
- https://developers.google.com/apps-script/reference/base/session
- https://developers.google.com/apps-script/concepts/deployments
