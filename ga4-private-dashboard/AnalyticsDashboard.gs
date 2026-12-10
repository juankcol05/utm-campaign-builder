/**
 * BANFONDESA — Analítica UTM (PROYECTO PRIVADO, NO INSTALAR EN GENERADOR PÚBLICO).
 * Utiliza GA4 Data API + Google Sheets API con OAuth readonly.
 * No escribe en la bitácora ni en GA4.
 *
 * DESPLIEGUE: cuenta marketing.banfondesa@gmail.com, ejecutar como "Yo",
 * acceso "Solo yo". Jamás desplegar como "Cualquier persona".
 */
const DASH_GA4_PROPERTY = '478353941';
const DASH_SHEET_ID = '13GH9JD9HgHQOXwFvoKFk9hUvIEbCYLHtRRL3fTxt7eQ';
const DASH_OWNER = 'marketing.banfondesa@gmail.com';
const DASH_CACHE_SECONDS = 14400; // 4 horas
const DASH_MAX_ROWS = 50000;

function dashAuthorize_() {
  const effective = String(Session.getEffectiveUser().getEmail() || '').toLowerCase().trim();
  const active = String(Session.getActiveUser().getEmail() || '').toLowerCase().trim();
  if (effective !== DASH_OWNER || active !== DASH_OWNER) {
    throw new Error('Acceso restringido: utiliza la cuenta de Analytics autorizada.');
  }
}
function doGet() {
  dashAuthorize_();
  return HtmlService.createHtmlOutputFromFile('AnalyticsIndex')
    .setTitle('Analítica de UTMs · BANFONDESA')
    .addMetaTag('viewport', 'width=device-width, initial-scale=1');
}
function dashFetchJson_(url, options) {
  const response=UrlFetchApp.fetch(url,Object.assign({
    headers:{Authorization:'Bearer '+ScriptApp.getOAuthToken()},
    muteHttpExceptions:true
  },options||{}));
  const status=response.getResponseCode();
  if (status<200 || status>=300) {
    let message='Sin detalle';
    try {message=JSON.parse(response.getContentText()).error.message||message;}catch(e){}
    throw new Error('Servicio de analítica HTTP '+status+': '+message.slice(0,240));
  }
  return JSON.parse(response.getContentText());
}
function dashReadInventory_() {
  const range=encodeURIComponent("'Bitácora UTMs'!A1:L");
  const result=dashFetchJson_('https://sheets.googleapis.com/v4/spreadsheets/'+
    DASH_SHEET_ID+'/values/'+range);
  const values=result.values||[];
  if(!values.length)throw new Error('La bitácora no tiene encabezados.');
  const expected=['Consecutivo','Fecha','Nombre interno','utm_source','utm_medium',
    'utm_campaign','utm_term','utm_content','URL destino','URL larga','URL corta','ID de registro'];
  if(expected.some((v,i)=>values[0][i]!==v)) throw new Error('Estructura de la bitácora diferente a la esperada.');
  return values.slice(1).filter(r=>r[0]&&r[11]).map(r=>({
    id:String(r[11]),number:Number(r[0]),date:String(r[1]||''),name:String(r[2]||''),
    source:String(r[3]||''),medium:String(r[4]||''),campaign:String(r[5]||''),
    term:String(r[6]||''),content:String(r[7]||''),url:String(r[9]||'')
  })).sort((a,b)=>b.number-a.number);
}
function dashNorm_(value) {
  const text=String(value||'').trim().toLowerCase();
  return (text==='(not set)'||text==='(not provided)')?'':text;
}
function dashKey_(fields) {
  return fields.map(dashNorm_).join('\u001f');
}
function dashReadGa4_(days) {
  // Reporte de sesiones: no equivale a clics; consulta días cerrados.
  const body={
    dateRanges:[{startDate:(days)+'daysAgo',endDate:'yesterday'}],
    dimensions:[
      {name:'date'},{name:'sessionManualSource'},{name:'sessionManualMedium'},
      {name:'sessionManualCampaignName'},{name:'sessionManualAdContent'},
      {name:'sessionManualTerm'}
    ],
    metrics:[
      {name:'sessions'},{name:'screenPageViews'},{name:'activeUsers'},
      {name:'engagedSessions'}
    ],
    limit:'10000',offset:'0',
    keepEmptyRows:false
  };
  const endpoint='https://analyticsdata.googleapis.com/v1beta/properties/'+
    DASH_GA4_PROPERTY+':runReport';
  const all=[];
  for(let offset=0;offset<DASH_MAX_ROWS;offset+=10000){
    body.offset=String(offset);
    const res=dashFetchJson_(endpoint,{
      method:'post',contentType:'application/json',payload:JSON.stringify(body)
    });
    const rows=res.rows||[];
    rows.forEach(r=>{
      const dims=(r.dimensionValues||[]).map(x=>x.value||'');
      const metrics=(r.metricValues||[]).map(x=>Number(x.value)||0);
      all.push({
        date:dims[0]||'',key:dashKey_(dims.slice(1,6)),
        sessions:metrics[0]||0,views:metrics[1]||0,
        users:metrics[2]||0,engaged:metrics[3]||0
      });
    });
    if(offset+rows.length >= Number(res.rowCount||0)) return all;
    if(rows.length===0)break;
  }
  throw new Error('El reporte de GA4 supera el límite operativo de 50.000 filas. Reduce el período.');
}
function dashAggregate_(inventory,activity,days) {
  const inventoryGroups={};
  inventory.forEach(item=>{
    const key=dashKey_([item.source,item.medium,item.campaign,item.content,item.term]);
    (inventoryGroups[key]=inventoryGroups[key]||[]).push(item.id);
  });
  const byKey={};
  activity.forEach(a=>{
    const group=byKey[a.key]||(byKey[a.key]={sessions:0,views:0,users:0,engaged:0,byDay:{}});
    group.sessions+=a.sessions;group.views+=a.views;group.users+=a.users;group.engaged+=a.engaged;
    group.byDay[a.date]=(group.byDay[a.date]||0)+a.sessions;
  });
  const records=inventory.map(item=>{
    const key=dashKey_([item.source,item.medium,item.campaign,item.content,item.term]);
    const repeated=(inventoryGroups[key]||[]).length>1;
    const a=byKey[key];
    const matched=!!a&&a.sessions>0;
    return {
      id:item.id,number:item.number,name:item.name,createdAt:item.date,
      source:item.source,medium:item.medium,campaign:item.campaign,content:item.content,
      sessions:repeated?null:(a?a.sessions:0),
      views:repeated?null:(a?a.views:0),
      users:repeated?null:(a?a.users:0),
      engaged:repeated?null:(a?a.engaged:0),
      engagementRate:repeated||!a||!a.sessions?null:a.engaged/a.sessions,
      status:repeated?'ambigua':matched?'actividad':'sin_registro',
      duplicates:(inventoryGroups[key]||[]).length,
      trend:repeated?{}:(a?a.byDay:{})
    };
  });
  const unique=records.filter(x=>x.status!=='ambigua');
  const kpis={
    sessions:unique.reduce((v,x)=>v+x.sessions,0),
    views:unique.reduce((v,x)=>v+x.views,0),
    active:unique.filter(x=>x.sessions>0).length,
    total:records.length,
    ambiguous:records.length-unique.length,
    engaged:unique.reduce((v,x)=>v+x.engaged,0)
  };
  kpis.engagementRate=kpis.sessions?kpis.engaged/kpis.sessions:0;
  return {days,records,kpis,generatedAt:new Date().toISOString(),
    disclaimer:'GA4 registra sesiones y vistas, no clics. Datos sujetos a consolidación (24–48 h). Resultados atribuidos únicamente cuando la combinación UTM es única.'};
}
/**
 * Consulta autenticada, caché de 4 horas por ventana. `force` solo invalida
 * la caché si hay una acción explícita de actualización.
 */
function getAnalyticsDashboard(days,force) {
  dashAuthorize_();
  days=Number(days);
  if([7,30,90].indexOf(days)<0)throw new Error('Período no permitido.');
  const cache=CacheService.getUserCache();
  const key='ga4_utm_dashboard_v2_'+days;
  if(!force){
    const cached=cache.get(key);
    if(cached){const result=JSON.parse(cached);result.fromCache=true;return result;}
  }
  // Lock reduce consultas simultáneas sin bloquear el generador público.
  const lock=LockService.getUserLock();
  lock.waitLock(20000);
  try{
    if(!force){
      const cached=cache.get(key);
      if(cached){const result=JSON.parse(cached);result.fromCache=true;return result;}
    }
    const inventory=dashReadInventory_();
    const ga4=dashReadGa4_(days);
    const result=dashAggregate_(inventory,ga4,days);
    const serialized=JSON.stringify(result);
    if(serialized.length<95000)cache.put(key,serialized,DASH_CACHE_SECONDS);
    return result;
  }finally{lock.releaseLock();}
}

/**
 * Prueba previa al despliegue. Solo registra totales, nunca nombres,
 * destinos, parámetros UTM ni tokens.
 */
function verificarPanelUTM() {
  dashAuthorize_();
  const report=getAnalyticsDashboard(7,false);
  const summary={
    correcto:true,
    propiedad:DASH_GA4_PROPERTY,
    utms:report.kpis.total,
    conActividad:report.kpis.active,
    coincidenciasCompartidas:report.kpis.ambiguous,
    consulta:'Últimos 7 días completos'
  };
  console.log(JSON.stringify(summary));
  return summary;
}
