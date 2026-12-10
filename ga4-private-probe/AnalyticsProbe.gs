/**
 * PROTOTIPO PRIVADO DE DIAGNOSTICO GA4 — NO INSTALAR EN EL GENERADOR PUBLICO.
 *
 * Crear un NUEVO proyecto independiente de Apps Script, de acceso Solo yo,
 * e incorporar este archivo como Code.gs. No publicarlo como Aplicación web.
 * La cuenta que ejecuta la prueba debe ser Lector, Analista o superior en GA4.
 */
const GA4_PROPERTY_ID = '478353941';

/**
 * Ejecutar manualmente desde el editor de Apps Script.
 * NO devuelve datos estadísticos a la aplicación pública.
 * Verifica acceso, scopes, permisos y compatibilidad de dimensiones.
 */
function diagnosticarAccesoGA4() {
  const endpoint = 'https://analyticsdata.googleapis.com/v1beta/properties/' +
    GA4_PROPERTY_ID + ':runReport';
  const request = {
    dateRanges: [{ startDate: '7daysAgo', endDate: 'yesterday' }],
    dimensions: [
      { name: 'sessionManualSource' },
      { name: 'sessionManualMedium' },
      { name: 'sessionManualCampaignName' },
      { name: 'sessionManualAdContent' }
    ],
    metrics: [
      { name: 'sessions' }
    ],
    limit: '10'
  };
  const response = UrlFetchApp.fetch(endpoint, {
    method: 'post',
    headers: { Authorization: 'Bearer ' + ScriptApp.getOAuthToken() },
    contentType: 'application/json',
    payload: JSON.stringify(request),
    muteHttpExceptions: true
  });
  const status = response.getResponseCode();
  if (status !== 200) {
    // No incluir tokens ni registrar el cuerpo de respuesta completo.
    throw new Error(
      'Consulta GA4 fallida (HTTP ' + status + '). ' +
      (status === 403 ? 'Revisar acceso GA4, API habilitada y autorización OAuth.' :
       status === 401 ? 'Revisar autorización de la cuenta Google.' :
       'Comprobar configuración y nombres de dimensiones.')
    );
  }
  const data = JSON.parse(response.getContentText());
  const result = {
    autorizado: true,
    propiedad: GA4_PROPERTY_ID,
    ventana: 'Últimos 7 días completos',
    filasDePrueba: (data.rows || []).length,
    observacion: 'No se han enviado resultados de GA4 a GitHub ni al generador público.'
  };
  console.log(JSON.stringify(result));
  return result;
}
