# Analítica de UTMs — panel privado funcional (versión de prueba)

**Estado: desarrollado y validado con pruebas de sintaxis y agregación simulada. Aún NO desplegado ni probado contra datos reales desde esta sesión.**

El generador público y sus registros no se modificaron. El panel se despliega como **otra app web privada** desde el proyecto Apps Script existente "BANFONDESA – Integración GA4" de `marketing.banfondesa@gmail.com`.

## Archivos preparados
- `AnalyticsDashboard.gs`: servidor con lectura de bitácora por Sheets API (readonly), consulta GA4 Data API (readonly), matching por source/medium/campaign/content/term, agrupación por día, caché de cuatro horas, tratamiento de duplicados.
- `AnalyticsIndex.html`: tarjetas de KPIs, gráfica de líneas con 10 UTMs seleccionables, ranking Top 10, filtro de días 7/30/90, source, medium y búsqueda, detalle paginado de 40 registros, descarga CSV, avisos de consolidación de 24–48 h.
- `appsscript-private.json`: manifiesto OAuth limitado a lectura Analytics/Sheets y solicitudes salientes.

## Procedimiento de publicación manual
0. Requiere aprobación de Tecnología/Seguridad para el acceso de lectura ya concedido y para alojar reportes privados en Apps Script; este desarrollo **no** cambia permisos en Google ni despliega código automáticamente.
1. Abrir el proyecto **privado** `BANFONDESA – Integración GA4` bajo `marketing.banfondesa@gmail.com`, donde las pruebas `diagnosticarAccesoGA4` y `verificarLecturaBitacora` terminaron correctamente. **No** abrir el proyecto original de creación pública de UTMs.
2. En Archivos > `+` > **Secuencia de comandos**, crear `AnalyticsDashboard.gs` y pegar el contenido completo del archivo homónimo en esta carpeta.
3. En Archivos > `+` > **HTML**, crear `AnalyticsIndex.html` y pegar el contenido completo del archivo homónimo.
4. Abrir `appsscript.json`, comprobar que incluye las cuatro scopes listadas en `appsscript-private.json`. No añadir scopes de escritura.
5. Guardar (Ctrl+S) y ejecutar `verificarPanelUTM` desde el editor. Debe mostrar `correcto:true` y los totales de registros, sin volcar parámetros ni datos privados a los registros.
6. Si aparece un error de dimensión o métrica, no publicar. Revisar compatibilidad `sessionManualTerm`, `sessionManualAdContent`, `screenPageViews` contra GA4 `checkCompatibility` y ajustar solo el proyecto privado.
7. Con resultado correcto, **Implementar > Nueva implementación > Aplicación web**. `Ejecutar como: Yo` (la cuenta de Analytics), `Quién tiene acceso: Solo yo`. Esto obliga a iniciar sesión con la cuenta propietaria; no habilitar acceso público.
8. Abrir la URL nueva terminada en `/exec` desde esa cuenta. Probar filtros, ranking, selección del gráfico, 7/30/90 días, exportación, 0 datos y errores GA4.
9. Abrir la URL privada en sesión incógnito sin iniciar sesión: **debe impedir acceso**.
10. Mantener sin cambios la URL del generador original. Agregar un enlace opcional `Analítica de UTMs` solo después de confirmar la URL privada y con nueva aprobación; puede mostrarse públicamente el enlace, pero el destino deberá solicitar inicio de sesión.

## Limitaciones y controles
- GA4 solo registra actividad si los parámetros llegan a una página con medición consentida/activa. URL larga y corta convergen si la redirección conserva los parámetros.
- Matching por cinco dimensiones de sesión; URLs con valores UTM idénticos quedan `coincidencia compartida`, sin repartir cifras artificialmente. La propiedad y la ruta de destino no forman parte de este matching inicial.
- `sessions` y `screenPageViews` no son clics; las cifras no deben interpretarse como "visitas únicas" en todas las plataformas.
- Los usuarios activos no se suman para obtener usuarios únicos generales, especialmente a través de días.
- El cálculo de tasa de interacción es `engagedSessions/sessions`, filtrado a combinaciones únicas recuperadas. Atribución y disponibilidad de métricas deben comprobarse contra la interfaz GA4.
- La consulta es de **días completos hasta ayer**. La consolidación puede tardar 24–48 h.
- Panel sin dependencias CDN, sin credenciales almacenadas en archivos, sin archivos de datos reales en GitHub.
- Cada período usa un reporte GA4 de hasta 50.000 filas (en páginas de 10.000); se advierte si se supera el límite. Datos pueden almacenarse en caché 4 horas según tamaño.
- Los resultados del panel son internos: **jamás** desplegar como `Cualquier persona` ni enlazar resultados sin autenticación.
- Cambios en el generador público o en la bitácora: ninguno.

## Verificación hecha en desarrollo
- Parseo de JavaScript del backend y del cliente sin errores.
- Simulación de 3 UTMs donde 2 comparten la combinación UTM: los dos se marcan ambiguos y la sesión se cuenta una sola vez para la UTM distinta.
- Los permisos de Analytics y Sheets se validaron previamente con los scripts privados de diagnóstico del usuario; la nueva consulta combinada `runReport` todavía requiere ejecución de `verificarPanelUTM` para validar dimensiones y resultados reales.

## Google APIs de referencia
- https://developers.google.com/analytics/devguides/reporting/data/v1/api-schema
- https://developers.google.com/analytics/devguides/reporting/data/v1/rest/v1beta/properties/runReport
- https://developers.google.com/analytics/devguides/reporting/data/v1/quotas
