/**
 * Prueba de acceso de SOLO LECTURA a la bitácora UTM.
 * Ejecutar exclusivamente en BANFONDESA – Integración GA4
 * con marketing.banfondesa@gmail.com, TRAS autorización de TI/Seguridad.
 * No instalar en la aplicación pública de UTMs.
 */
const UTM_SHEET_ID_LECTURA = '13GH9JD9HgHQOXwFvoKFk9hUvIEbCYLHtRRL3fTxt7eQ';
const UTM_TAB_LECTURA = 'Bitácora UTMs';

function verificarLecturaBitacora() {
  const email = (Session.getActiveUser().getEmail() || '').toLowerCase();
  if (email !== 'marketing.banfondesa@gmail.com') {
    throw new Error('Ejecutar solo desde la cuenta institucional autorizada.');
  }
  const tab = SpreadsheetApp.openById(UTM_SHEET_ID_LECTURA).getSheetByName(UTM_TAB_LECTURA);
  if (!tab) throw new Error('No se encontró la pestaña Bitácora UTMs.');
  const rows = Math.max(tab.getLastRow() - 1, 0);
  const headers = tab.getRange(1, 1, 1, 12).getDisplayValues()[0];
  const expected = ['Consecutivo','Fecha','Nombre interno','utm_source','utm_medium','utm_campaign','utm_term','utm_content','URL destino','URL larga','URL corta','ID de registro'];
  if (headers.some((x,i)=>x!==expected[i])) throw new Error('Estructura de bitácora diferente de la validada.');
  // No modificar celdas ni registrar valores de campañas en los logs.
  const result = { lectura:true, filas:rows, columnas:headers.length, datosPrivadosEnLog:false };
  console.log(JSON.stringify(result));
  return result;
}
