/**
 * Attendly Google Apps Script (code.gs)
 * Paste this into a Google Apps Script project bound to your spreadsheet.
 * 
 * Target Sheets:
 * - "Users": [id, name, email, password_hash, role, created_at]
 * - "Attendance": [id, userId, timestamp, latitude, longitude, photo_url, status, type, location_name]
 * - "Billing": [id, userId, amount, date, status, details]
 */

const SHEET_ID = SpreadsheetApp.getActiveSpreadsheet().getId();

function doPost(e) {
  const data = JSON.parse(e.postData.contents);
  const action = data.action;
  
  switch(action) {
    case 'MARK_ATTENDANCE':
      return markAttendance(data.payload);
    case 'GET_DATA':
      return getData(data.sheetName, data.filter);
    case 'UPSERT_USER':
      return upsertUser(data.payload);
    case 'DELETE_USER':
      return deleteUser(data.id);
    default:
      return response({ status: 'error', message: 'Invalid action' });
  }
}

function markAttendance(payload) {
  const ss = SpreadsheetApp.openById(SHEET_ID);
  const sheet = ss.getSheetByName('Attendance');
  const id = Utilities.getUuid();
  sheet.appendRow([
    id,
    payload.userId,
    payload.timestamp,
    payload.latitude,
    payload.longitude,
    payload.photoUrl,
    payload.status || 'On-Time',
    payload.type || 'IN',
    payload.locationName || 'N/A'
  ]);
  return response({ status: 'success', id: id });
}

function getData(sheetName, filter = {}) {
  const ss = SpreadsheetApp.openById(SHEET_ID);
  const sheet = ss.getSheetByName(sheetName);
  const data = sheet.getDataRange().getValues();
  const headers = data.shift();
  
  let result = data.map(row => {
    let obj = {};
    headers.forEach((h, i) => obj[h] = row[i]);
    return obj;
  });
  
  if (filter.userId) {
    result = result.filter(item => item.userId === filter.userId);
  }
  
  return response({ status: 'success', data: result });
}

function upsertUser(payload) {
  // Implementation for adding/editing users in "Users" sheet
  // ...
  return response({ status: 'success' });
}

function response(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj))
    .setMimeType(ContentService.MimeType.JSON);
}
