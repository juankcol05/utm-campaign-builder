# Propuesta: Analítica de tráfico UTM — BANFONDESA

**Estado: diseño para validación. NO DESPLEGADO.**
**GA4 property:** 478353941.
**Aplicación actual:** pública, hospedada como Apps Script y enlazada desde GitHub Pages.
**Condición obligatoria:** no publicar métricas bancarias ni credenciales en la aplicación web pública.

## Objetivo
Mostrar señales verificadas de sesiones/vistas registradas por GA4 para cada UTM del inventario, independientemente de que el usuario haya utilizado URL larga o URL corta. La corta redirige a la larga y GA4 observa la página final, si la etiqueta se ejecuta y se preservan parámetros.

## Diseño propuesto
1. La interfaz del generador público y su tabla de 40 registros por página permanecen sin cambios funcionales.
2. Añadir un acceso discreto «Analítica de UTMs» en el encabezado del histórico, dirigido a una **aplicación privada separada**, no un panel incrustado con llamadas GA4 accesibles anónimamente.
3. Aplicación privada bajo cuenta `marketing.banfondesa@gmail.com`, con autenticación obligatoria y acceso restringido por identidad, leyendo GA4 Data API en servidor, sin tokens en navegador o GitHub.
4. Cargar inventario de UTMs desde copia de lectura controlada. Evitar copiar datos sensibles de la bitácora al navegador público. Permisos y conectividad entre cuentas requieren definición por TI.
5. Cachear agregados por UTM/día para evitar consumir cuotas. Etiquetar claramente «Última sincronización» y «Datos provisionales».

## Pantalla analítica privada
- Tarjetas resumen: UTMs con sesiones registradas, sesiones atribuidas, vistas de página y tasa de interacción.
- Línea: sesiones por día para 10 UTMs principales, con selector multi-UTM (máximo 10 seleccionadas), fecha 7/30/90 días.
- Barras: principales fuentes y medios por sesiones, respetando los valores originales sin cambiar registros.
- Tabla: consecutivo, nombre interno, source/medium/campaign/content, primera y última fecha con actividad registrada, sesiones, vistas, usuarios activos, sesiones con interacción, tasa de interacción, eventos clave únicamente si existen eventos aprobados.
- Indicador «Sin datos GA4 registrados»; no inferir que nadie abrió el enlace.
- Descarga: CSV/XLSX de resultados de analítica solo para usuarios autorizados.

## Identificación y atribución
- GA4 `sessionManualSource`, `sessionManualMedium`, `sessionManualCampaignName`, `sessionManualAdContent` para sesiones.
- Para comprobar aterrizaje, validar por separado `landingPagePlusQueryString` y, cuando sea compatible, `pageLocation` / `screenPageViews`. Hacer `checkCompatibility` por combinación de dimensiones y métricas antes de producción.
- En GA4, dos URLs con las mismas UTMs pueden quedar agrupadas; el consecutivo en Google Sheets no equivale automáticamente a una identidad de visita.
- Propuesta para NUEVAS URLs: identificador técnico único `utm_id` o parámetro propio `bf_utm_id` **solo** tras validar que la web lo conserva y su captura en GA4 (event parameter y dimensión personalizada si aplica). No sustituir los cinco UTM estándar ni editar URLs previas.
- Si se requiere atribución individual exacta sin personalizaciones: comparar landing path + query string y la combinación completa, documentando casos ambiguos y rutas que redireccionan.
- Los enlaces acortados is.gd solo cuentan con GA4 si finalmente llegan a la página instrumentada. GA4 no mide los clics a is.gd.
- Se puede consultar información histórica disponible en GA4 para los ~37 enlaces anteriores; no se debe prometer ni descartar la coincidencia sin auditar la instrumentación y los valores.

## Frecuencia
- Base analítica de periodos cerrados: última fecha consultable y vistas actualizadas aproximadamente cada 2–4 horas, configurable. Resultados pueden cambiar hasta 24–48 horas.
- Tiempo real: opcional para diagnóstico de llegada a sitio (últimos 30 min) con cobertura limitada. No presentar «sesiones por UTM en tiempo real» como si fuera idéntico al reporte estándar de la API.

## Seguridad
- NUNCA añadir `analytics.readonly` al Apps Script público ejecutado como propietario ni exponer un endpoint sin autenticación que devuelva métricas.
- Política de acceso privado aprobada por TI; `marketing.banfondesa@gmail.com` tiene GA4, cuenta pública de UTMs diferente.
- Restringir lectura de reporting a destinatarios autorizados. No usar autenticación simulada en cliente, parámetros secretos en URL, ni tokens incrustados.
- Revisar sensibilidad de nombres de campaña, destinos y métricas antes de almacenarlos o compartirlos.
- No modificar ni borrar datos en la hoja vigente, ni cambiar historial o colores del generador.

## Validación antes de producción
1. Probar consulta GA4 para 3–5 registros existentes en una cuenta privada, sin almacenar datos reales en GitHub.
2. Reportar porcentajes de coincidencia exacta vs ambigua y las causas (redirección, consent, parámetros eliminados, autoetiquetado de Google Ads).
3. Aprobar diseño de identificación por URL individual y límites de acceso con TI.
4. Construir panel privado y probar KPI/CSV contra interfaz de GA4.
5. Activar acceso discreto desde generador sin copiar estadísticas a la vista pública.
6. Verificar datos en día 1, día 7 y día 30.

## Referencias oficiales
- https://developers.google.com/analytics/devguides/reporting/data/v1/api-schema
- https://developers.google.com/analytics/devguides/reporting/data/v1/rest/v1beta/properties/runReport
- https://developers.google.com/analytics/devguides/reporting/data/v1/rest/v1beta/properties/checkCompatibility
- https://developers.google.com/analytics/devguides/reporting/data/v1/realtime-basics
- https://support.google.com/analytics/answer/11198161
- https://support.google.com/analytics/answer/11242870
