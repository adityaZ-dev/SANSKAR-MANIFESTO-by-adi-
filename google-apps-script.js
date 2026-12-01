/**
 * Optional Google Sheets Sync for "Drop Your Club Idea" & "Cast Your Pre-Vote"
 *
 * Setup (takes ~1 minute):
 * 1. Open Google Sheets and create a spreadsheet.
 * 2. Click Extensions -> Apps Script, paste this code, and save.
 * 3. Click Deploy -> New deployment -> Web app:
 *    - Execute as: Me
 *    - Who has access: Anyone
 * 4. Copy the Web App URL into .env as:
 *    - VITE_GOOGLE_SHEETS_WEBHOOK_URL (for Ideas)
 *    - VITE_GOOGLE_SHEETS_PREVOTE_WEBHOOK_URL (for Pre-Votes; can be the same URL!)
 */

function getOrCreateSheet(ss, name, headers) {
  var sheet = ss.getSheetByName(name);
  if (!sheet) {
    sheet = ss.insertSheet(name);
    sheet.appendRow(headers);
  }
  return sheet;
}

function doPost(e) {
  try {
    var ss = SpreadsheetApp.getActiveSpreadsheet();
    var data = JSON.parse(e.postData.contents || '{}');

    if (data.type === 'prevote') {
      var voteSheet = getOrCreateSheet(ss, 'PreVotes', [
        'Timestamp',
        'VoterNumber',
        'Name',
        'Email',
        'Batch',
      ]);
      voteSheet.appendRow([
        data.createdAt || new Date().toISOString(),
        data.voterNumber || '',
        data.name || '',
        data.email || '',
        data.batch || '',
      ]);
    } else {
      var ideaSheet = getOrCreateSheet(ss, 'Ideas', [
        'Timestamp',
        'Author',
        'Category',
        'Idea',
        'Votes',
      ]);
      ideaSheet.appendRow([
        data.createdAt || new Date().toISOString(),
        data.author || 'PW IOI Student',
        data.category || 'General',
        data.idea || '',
        data.votes || 1,
      ]);
    }

    return ContentService.createTextOutput(
      JSON.stringify({ status: 'ok' })
    ).setMimeType(ContentService.MimeType.JSON);
  } catch (err) {
    return ContentService.createTextOutput(
      JSON.stringify({ status: 'error', message: String(err) })
    ).setMimeType(ContentService.MimeType.JSON);
  }
}

function doGet(e) {
  var ss = SpreadsheetApp.getActiveSpreadsheet();
  var kind = (e && e.parameter && e.parameter.type) || 'ideas';

  if (kind === 'prevote') {
    var voteSheet = getOrCreateSheet(ss, 'PreVotes', [
      'Timestamp',
      'VoterNumber',
      'Name',
      'Email',
      'Batch',
    ]);
    var vRows = voteSheet.getDataRange().getValues().slice(1);
    return ContentService.createTextOutput(
      JSON.stringify({ totalVotes: vRows.length })
    ).setMimeType(ContentService.MimeType.JSON);
  }

  var ideaSheet = ss.getSheetByName('Ideas') || ss.getActiveSheet();
  var rows = ideaSheet.getDataRange().getValues();
  var headers = rows[0] || [];
  var items = rows.slice(1).map(function (row, idx) {
    return {
      id: 'sheet-' + (idx + 2),
      timestamp: row[0],
      author: row[1],
      category: row[2],
      idea: row[3],
      votes: Number(row[4] || 1),
    };
  });

  return ContentService.createTextOutput(
    JSON.stringify({ headers: headers, items: items })
  ).setMimeType(ContentService.MimeType.JSON);
}
