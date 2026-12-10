/**
 * Prueba de acceso de SOLO LECTURA a la bitácora UTM.
 * Proyecto PRIVADO BANFONDESA – Integración GA4.
 * Usa Google Sheets API (REST), no SpreadsheetApp.openById, para respetar
 * el alcance OAuth spreadsheets.readonly.
 */
const UTM_SHEET_ID_LECTURA = '13GH9JD9HgHQOXwFvoKFk9hUvIEbCYLHtRRL3fTxt7eQ';
const UTM_TAB_LECTURA = 'Bitácora UTMs';

function verificarLecturaBitacora() {
  const email = String(Session.getActiveUser().getEmail() || '').toLowerCase().trim();
  if (email !== 'marketing.banfondesa@gmail.com') {
    throw new Error('Ejecutar únicamente con la cuenta institucional autorizada.');
  }

  const base = 'https://sheets.googleapis.com/v4/spreadsheets/' +
    encodeURIComponent(UTM_SHEET_ID_LECTURA) + '/values:batchGet';
  const ranges = [
    "'" + UTM_TAB_LECTURA + "'!A1:L1",
    "'" + UTM_TAB_LECTURA + "'!A2:A"
  ];
  const query = ranges.map(range => 'ranges=' + encodeURIComponent(range)).join('&');
  const response = UrlFetchApp.fetch(base + '?' + query, {
    method: 'get',
    headers: { Authorization: 'Bearer ' + ScriptApp.getOAuthToken() },
    muteHttpExceptions: true
  });

  if (response.getResponseCode() !== 200) {
    const status = response.getResponseCode();
    let message = 'Sin detalle';
    try { message = JSON.parse(response.getContentText()).error.message || message; }
    catch (error) {}
    throw new Error('Google Sheets API (HTTP ' + status + '): ' + message);
  }

  const result = JSON.parse(response.getContentText());
  const rangesResult = result.valueRanges || [];
  const headers = ((rangesResult[0] || {}).values || [])[0] || [];
  const expected = [
    'Consecutivo', 'Fecha', 'Nombre interno',
    'utm_source', 'utm_medium', 'utm_campaign',
    'utm_term', 'utm_content', 'URL destino',
    'URL larga', 'URL corta', 'ID de registro'
  ];
  if (headers.length !== expected.length ||
      headers.some((value, i) => value !== expected[i])) {
    throw new Error('Estructura de encabezados distinta a la esperada.');
  }

  const rows = ((rangesResult[1] || {}).values || [])
    .filter(row => row.length && String(row[0]).trim()).length;
  const summary = {
    lectura: true,
    filas: rows,
    columnas: headers.length,
    datosPrivadosEnLog: false
  };
  console.log(JSON.stringify(summary));
  return summary;
}
