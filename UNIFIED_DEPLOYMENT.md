# BANFONDESA | Aplicación unificada Generador UTM + Analítica GA4

**Estado**: implementación terminada en rama aislada y verificada estáticamente. **NO implementada en producción ni probada end-to-end en el entorno real de Marketing.**

## Entregable funcional
Una única aplicación Apps Script bajo `marketing.banfondesa@gmail.com` que contiene:

1. Formulario original de generación de UTMs y acortamiento is.gd, sin cambios en su lógica.
2. Dashboard original de cantidad de UTMs, fuentes, medios y campañas.
3. Bitácora original centralizada con exportaciones CSV/TXT/Google Sheets y paginación de 40.
4. NUEVA sección de analítica **inline** dentro de la misma página: KPI de sesiones, vistas, UTMs con sesiones, interacción; evolución diaria con selección de hasta 10; ranking top 10; filtros por rango 7/30/90 días, fuente, medio, búsqueda; tabla paginada; exportación CSV.
5. Consultas directas a Sheets y GA4; ningún caché de aplicación. Se preserva el refresco de la bitácora cada 30 segundos del cliente original y al volver a la pestaña. Las cifras GA4 pueden tardar 24–48 horas en consolidarse.

## Importante: el bloqueo de permisos antes de probar generación
Hoy, la cuenta `marketing.banfondesa@gmail.com` tiene permisos de **Lector** sobre la hoja central (`13GH9JD9HgHQOXwFvoKFk9hUvIEbCYLHtRRL3fTxt7eQ`). La herramienta de generación, que usa `appendRow`, **necesita permiso de Editor**. No despliegues el generador unificado para el equipo hasta que el propietario del Sheet otorgue **Editor** a Marketing, con aprobación de Tecnología y Seguridad. Esto no cambia el acceso a Analytics ni la bitácora histórica.

## Instalación de prueba controlada — sin modificar la app pública existente
1. Con la cuenta Marketing, abrir el proyecto privado **BANFONDESA – Integración GA4** donde ya se verificó la conectividad de GA4.
2. Crear/REEMPLAZAR únicamente estos archivos en **ese proyecto privado** con los homónimos ubicados en esta carpeta `google-apps-script/`: `Code.gs` (nombrado `Código.gs` en el editor), `Index.html`, `Styles.html`, `Client.html`, `AnalyticsBackend.gs`, `AnalyticsPanel.html`, `AnalyticsClient.html`. **IMPORTANTE:** Si existen archivos `AnalyticsDashboard.gs` y `AnalyticsIndex.html` de la prueba anterior, BORRAR o comentar la función `doGet` de `AnalyticsDashboard.gs` para impedir conflictos de nombres y no usar el prototipo independiente. Más seguro: crear un **nuevo proyecto de Apps Script exclusivo** bajo Marketing y pegar los siete archivos ahí.
3. En `appsscript.json`, utilizar `appsscript-unified.json`, con scope `spreadsheets` (edición), `analytics.readonly`, `script.external_request`, `userinfo.email`. No publicar con alcance `Anyone`.
4. Ejecutar `verificarAplicacionUnificada` (no destructiva): debe devolver `conectado:true`, total de registros y GA4 disponible. Esta prueba **no valida permisos de escritura**.
5. Con el acceso **Editor** habilitado y autorizado, ejecutar manualmente una prueba de creación de UTM desde la URL /dev o implementación de **prueba**, usando URL de destino y parámetros QA que el banco permita, y confirmar consecutivo, URL larga, URL corta, aparición en otra sesión y hoja. La prueba crea un registro real: **no ejecutarla sin acuerdo sobre la bitácora de pruebas**.
6. Validar que las métricas de 7 días concuerdan con `verificarPanelUTM` y la consola GA4, y probar casos duplicados y sin actividad.
7. Desplegar como **Ejecutar como: Yo (Marketing) / Quién tiene acceso: Solo yo**. Los 3 operadores podrán entrar únicamente si usan esa misma cuenta, sujeto a autorización institucional. Como alternativa mejor para auditoría y MFA: accesos personales con control TI. Si Google exige reautorización por scopes de escritura, confirmar.
8. Cuando el equipo apruebe la nueva URL funcional, actualizar la redirección de GitHub Pages o el enlace oficial **en una ventana de cambio controlada**; no sustituir el generador público antes de validar todos los flujos.

## Verificaciones estáticas realizadas
- Archivo `Client.html` original conservado byte a byte.
- `Code.gs` conserva funciones `createUtm`, `shortenUtm`, `listUtms`, `deleteUtm`; se añadió autenticación y función preflight.
- `Index.html` conserva `utmForm`, `totalUtms`, `historyBody`, e incorpora panel nuevo.
- No hay duplicados de ID HTML ni controles referenciados ausentes.
- Una sola función `doGet` en la app unificada, si se utilizan solo sus siete archivos.
- JS cliente y backend parsean sin errores.
- No se usa caché de datos en el nuevo backend.
- No existen CDN ni nuevas dependencias externas en la interfaz de analítica.

## Limitaciones pendientes de validar en entorno real
- Permisos de Editor del Google Sheet para Marketing.
- Ejecución de `createUtm` bajo nueva cuenta, acortamiento externo is.gd y concurrencia real.
- Renderización visual en navegador móvil y escritorio dentro de Apps Script HTMLService.
- Coincidencia exacta de GA4 en segmentos y usuarios activos: con dimensión `date`, la suma de usuarios activos diarios NO representa usuarios únicos del período.
- Sin acuerdo institucional sobre compartir credenciales de una sola cuenta. Acceso `Solo yo` solo restringe la web app a la cuenta Marketing, no identifica individualmente los operadores que compartan la sesión.

## Reversión
No se ha alterado el despliegue original. Si el ensayo falla, simplemente continuar utilizando la URL anterior, sin modificar la hoja ni GitHub Pages. No borrar historial ni archivos de la aplicación original.

## Seguridad
Este proyecto contiene únicamente código, jamás tokens/contraseñas ni datos reales exportados de la bitácora. La aplicación maneja información bancaria interna: requiere aprobación de TI para uso compartido del login y permisos de Editor.
