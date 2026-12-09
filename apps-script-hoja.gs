// Nimolearn · Recibe las respuestas del juego y las muestra en el Muro
// Pegar en: Hoja "Nimolearn · Respuestas del repaso final" > Extensiones > Apps Script
const HOJA_ID = '1EpUzR_nqWgNN6hj2w4qMmkMGMATtXUPwZ0-5qfvTRLU';
function hoja() { return SpreadsheetApp.openById(HOJA_ID).getSheets()[0]; }
function limpia(v) { v = String(v == null ? '' : v).slice(0, 5000); return /^[=+\-@]/.test(v) ? "'" + v : v; }
function doPost(e) {
  const d = JSON.parse(e.postData.contents);
  const lock = LockService.getScriptLock(); lock.waitLock(10000);
  try {
    hoja().appendRow([new Date(), limpia(d.name), limpia(d.group), limpia(d.worldName), limpia(d.title),
      d.ok === true ? 'Sí' : d.ok === false ? 'No' : '', d.tries || '', limpia(d.text), limpia(d.sala), limpia(d.id)]);
  } finally { lock.releaseLock(); }
  return ContentService.createTextOutput('ok');
}
function doGet(e) {
  const sala = (e.parameter.sala || '');
  const v = hoja().getDataRange().getValues();
  const rows = v.slice(1).filter(r => !sala || r[8] == sala).slice(-1000)
    .map(r => ({ t: r[0], name: r[1], group: r[2], world: r[3], title: r[4], ok: r[5], text: r[7] }));
  return ContentService.createTextOutput(JSON.stringify(rows)).setMimeType(ContentService.MimeType.JSON);
}
