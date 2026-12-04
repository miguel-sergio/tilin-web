/**
 * Tilín waitlist: receives the landing page form and adds one row per submission.
 *
 * Setup: open the Google Sheet > Extensions > Apps Script, paste this file,
 * then Deploy > New deployment > Web app (Execute as: Me, Who has access: Anyone).
 */

const SHEET_NAME = 'Envios';
const TIMEZONE = 'Europe/Madrid';
const MIN_ELAPSED_MS = 2500; // faster than this is almost certainly a bot

const HEADERS = [
  'Fecha y hora',
  'Nombre del local',
  'Nombre y cargo',
  'Ciudad o zona',
  'Mesas interior',
  'Mesas terraza',
  'Teléfono o email',
  '¿Probar gratis una semana?',
  'Qué se atasca en hora punta',
  'Consentimiento'
];

function doPost(e) {
  const p = (e && e.parameter) || {};

  // Anti-spam: honeypot filled or form sent too fast. Answer "ok" so bots learn nothing.
  if (p.website || Number(p.elapsed_ms || 0) < MIN_ELAPSED_MS) {
    return json_({ ok: true });
  }

  if (!p.local || !p.zona || !p.contacto || p.consent !== 'si') {
    return json_({ ok: false, error: 'missing_fields' });
  }

  const lock = LockService.getScriptLock();
  lock.waitLock(10000);
  try {
    getSheet_().appendRow([
      Utilities.formatDate(new Date(), TIMEZONE, 'yyyy-MM-dd HH:mm:ss'),
      clean_(p.local),
      clean_(p.nombre),
      clean_(p.zona),
      clean_(p.mesas_interior),
      clean_(p.mesas_terraza),
      clean_(p.contacto),
      clean_(p.probar),
      clean_(p.atasco),
      'Sí'
    ]);
  } finally {
    lock.releaseLock();
  }

  return json_({ ok: true });
}

// Lets you check the URL works by opening it in the browser
function doGet() {
  return json_({ ok: true, service: 'tilin-waitlist' });
}

function getSheet_() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  let sheet = ss.getSheetByName(SHEET_NAME);
  if (!sheet) sheet = ss.insertSheet(SHEET_NAME);
  if (sheet.getLastRow() === 0) {
    sheet.appendRow(HEADERS);
    sheet.getRange(1, 1, 1, HEADERS.length).setFontWeight('bold');
    sheet.setFrozenRows(1);
  }
  return sheet;
}

// Trim, limit length and block spreadsheet formula injection
function clean_(value) {
  let v = String(value == null ? '' : value).trim().slice(0, 1000);
  if (/^[=+\-@]/.test(v)) v = "'" + v;
  return v;
}

function json_(obj) {
  return ContentService
    .createTextOutput(JSON.stringify(obj))
    .setMimeType(ContentService.MimeType.JSON);
}
