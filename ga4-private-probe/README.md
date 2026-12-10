# Prueba privada de lectura GA4 — BANFONDESA

**Objetivo**: validar permisos de consulta a la propiedad GA4 `478353941` antes de cualquier cambio a la aplicación pública de UTMs.

## Estado
- Esta carpeta es una **prueba aislada**. NO está desplegada, NO está conectada aún al generador y NO lee ni modifica la hoja de UTMs.
- La prueba confirma únicamente que la cuenta del ejecutor puede consultar métricas de GA4.
- No incorpora claves ni contraseñas.

## Pasos
1. Confirmar con TI / propietario GA4 que la cuenta Google que hará la prueba tenga **Lector** (o superior) sobre la propiedad 478353941.
2. Crear un **nuevo proyecto de Apps Script privado** (NO usar el proyecto que sirve la aplicación pública).
3. Pegar `AnalyticsProbe.gs` en el archivo `Code.gs` del proyecto nuevo.
4. En **Configuración del proyecto**, activar **Mostrar archivo de manifiesto appsscript.json**. Sustituir el manifiesto por el archivo de esta carpeta.
5. En el proyecto de Google Cloud asociado a ese Apps Script, comprobar que **Google Analytics Data API** esté habilitada (si la cuenta/organización lo permite). Pedir a TI habilitarla si es necesario.
6. Desde el editor seleccionar `diagnosticarAccesoGA4` y pulsar **Ejecutar**. Aprobar las autorizaciones OAuth del proyecto privado, nunca las de un usuario anónimo.
7. Revisar el registro de ejecución. Si funciona, aparece `autorizado:true` y un número de filas de prueba (puede ser cero si no hay datos).
8. NO compartir tokens, capturas de autorizaciones con datos personales ni informes detallados. Comunicar solo éxito/HTTP 401/403 u otro error.

## Arquitectura recomendada
- Generador público: conserva código y hoja actual sin API GA4 ni scope de Analytics.
- Servicio privado de reporting: ejecuta lectura programada con cuenta y permisos autorizados por el banco.
- Vista interna: informar estadísticas en un documento/dashboard **restringido** a Growth/Mercadeo. No exponer tráfico, volumen de sesiones u otra estadística de negocio en el generador público.
- Para ver estadísticas dentro del mismo generador habría que introducir autenticación diferenciada o una interfaz separada con acceso autorizado.

## Regla de medición
- `sessions` por `sessionManualSource`, `sessionManualMedium`, `sessionManualCampaignName` y `sessionManualAdContent` son métricas agrupadas por dimensiones de adquisición.
- Cuando dos UTMs tienen valores iguales, GA4 puede agregarlas. GA4 no proporciona necesariamente una fila por número consecutivo del generador.
- Revisar `landingPagePlusQueryString` y `pageLocation` en un segundo piloto para validar la relación con URL de destino, atendiendo a URL con parámetros, redirecciones y normalización.
- Una visita sin medición de GA4 no puede contabilizarse; evitar interpretar 0 como ausencia de visitas reales.
- Validar si la web preserva UTMs hasta que se carga el tag y se otorga el consentimiento.

## Aprobación y producción
Esta fase NO cambia `Code.gs`, `Client.html`, `Index.html`, `Styles.html`, ni datos de Google Sheets del generador público. Cualquier despliegue posterior requiere aprobación de arquitectura y Seguridad de TI.
