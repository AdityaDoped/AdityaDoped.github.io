/**
 * Apricus Labs website lead capture (Google Apps Script)
 * ------------------------------------------------------
 * Receives every demo, quote, datasheet, capability-deck, tender and contact
 * request from the website and saves it as a row in a private Google Sheet.
 * Only people the sheet is shared with (the Apricus Labs team) can see leads.
 * The website can add rows through this script but can never read them back.
 * Each new lead is also emailed to NOTIFY_EMAIL so sales hears about it at once,
 * with the complete lead list attached as an Excel file (ATTACH_EXCEL).
 *
 * SET-UP (about five minutes, once, on a laptop, signed in to the company
 * Google account that should own the leads):
 *   1. Go to https://script.google.com and click "New project".
 *      Name it "Apricus Labs website leads".
 *   2. Delete the sample code, paste this whole file, and press Save.
 *   3. In the function list at the top choose "setup" and press Run.
 *      Approve the permissions Google asks for. Google may warn that it
 *      "hasn't verified this app": that is normal for a company's own script.
 *      Choose Advanced, then "Go to Apricus Labs website leads (unsafe)", then Allow.
 *      setup creates the Google Sheet "Apricus Labs website leads" in your
 *      Drive. Its link is printed in the Execution log.
 *   4. Optional check: choose "testLead" and press Run. A test row appears in
 *      the sheet and a test email arrives at NOTIFY_EMAIL. Delete the row after.
 *   5. Deploy > New deployment > gear icon > Web app.
 *        Description: Website leads
 *        Execute as:  Me
 *        Who has access: Anyone
 *      ("Anyone" lets the website send leads in. It does not let anyone read
 *      the sheet.) Press Deploy, then copy the Web app URL (it ends in /exec).
 *   6. Send that URL to the website team. It goes into LEADS_ENDPOINT in
 *      js/script.js and the form starts saving leads straight away.
 *   7. Share the Google Sheet only with the sales and marketing team.
 *
 * Already have a sheet you want to use instead? Open it, choose
 * Extensions > Apps Script, and follow steps 2 to 7 there: the script then
 * writes into that sheet rather than creating a new one.
 *
 * Changing this code later: Deploy > Manage deployments > pencil icon >
 * Version: New version > Deploy. The /exec URL stays the same.
 */

var SHEET_TITLE = 'Apricus Labs website leads';
var SHEET_NAME = 'Leads';
// Who gets an email for every new lead. Several addresses: separate with commas,
// e.g. 'info@apricuslabs.in, colleague@example.com'. '' turns the email alert off.
var NOTIFY_EMAIL = 'drshrikant.apricuslabs@gmail.com, aakash.apricuslabs@gmail.com';
// Attach the whole, up-to-date lead list as an Excel (.xlsx) file to every alert.
var ATTACH_EXCEL = true;
// Google accounts that get edit access to the leads sheet (added when setup runs).
var SHARE_WITH = ['drshrikant.apricuslabs@gmail.com', 'aakash.apricuslabs@gmail.com'];
var TIME_ZONE = 'Asia/Kolkata';

// Form field name, then column heading. Order here is the column order in the sheet.
var COLUMNS = [
  ['name', 'Name'],
  ['phone', 'Phone'],
  ['email', 'Work email'],
  ['organisation', 'Organisation'],
  ['job_title', 'Job title'],
  ['product', 'Product'],
  ['module', 'Module'],
  ['interest', 'Request type'],
  ['sector', 'Sector'],
  ['state', 'State'],
  ['message', 'Message'],
  ['cta', 'Button clicked'],
  ['page', 'Page'],
  ['utm_source', 'UTM source'],
  ['utm_medium', 'UTM medium'],
  ['utm_campaign', 'UTM campaign'],
  ['consent', 'Consent'],
];
var TEAM_COLUMNS = ['Status', 'Owner', 'Follow-up notes']; // filled in by the sales team

function doPost(e) {
  var p = (e && e.parameter) || {};

  // Spam trap: bots fill the hidden field. Pretend it worked and store nothing.
  if (p.botcheck) return json_({ ok: true });

  var lead = {};
  COLUMNS.forEach(function (c) { lead[c[0]] = clean_(p[c[0]], c[0] === 'message' ? 2000 : 200); });

  var emailOk = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(lead.email);
  if (!lead.name || !lead.organisation || !emailOk) return json_({ ok: false, error: 'missing-fields' });

  // Ignore an identical repeat from the same email within two minutes (double clicks).
  var cache = CacheService.getScriptCache();
  var key = 'lead:' + Utilities.base64Encode(Utilities.computeDigest(
    Utilities.DigestAlgorithm.MD5, (lead.email + '|' + lead.interest + '|' + lead.module).toLowerCase()));
  if (cache.get(key)) return json_({ ok: true, duplicate: true });

  var book;
  var lock = LockService.getScriptLock();
  lock.waitLock(10000);
  try {
    book = book_();
    var sheet = leadsSheet_(book);
    var received = Utilities.formatDate(new Date(), TIME_ZONE, 'yyyy-MM-dd HH:mm');
    var row = [received].concat(COLUMNS.map(function (c) { return lead[c[0]]; })).concat(['New', '', '']);
    sheet.appendRow(row);
  } finally {
    lock.releaseLock();
  }
  cache.put(key, '1', 120);

  if (NOTIFY_EMAIL) {
    try {
      var attachments = [];
      if (ATTACH_EXCEL) {
        try {
          var stamp = Utilities.formatDate(new Date(), TIME_ZONE, 'yyyy-MM-dd');
          attachments.push(UrlFetchApp.fetch(
            'https://docs.google.com/spreadsheets/d/' + book.getId() + '/export?format=xlsx',
            { headers: { Authorization: 'Bearer ' + ScriptApp.getOAuthToken() } }
          ).getBlob().setName(SHEET_TITLE + ' ' + stamp + '.xlsx'));
        } catch (err) {
          // No attachment this time; the email still goes out with the link.
        }
      }
      MailApp.sendEmail({
        to: NOTIFY_EMAIL,
        attachments: attachments,
        replyTo: lead.email,
        subject: 'New website lead: ' + (lead.interest || 'Enquiry') + ', ' + lead.organisation,
        body: COLUMNS.filter(function (c) { return lead[c[0]]; })
          .map(function (c) { return c[1] + ': ' + lead[c[0]].replace(/^'/, ''); })
          .join('\n') + '\n\nAll leads: ' + book.getUrl(),
      });
    } catch (err) {
      // The lead is already saved; a failed alert email must not lose it.
    }
  }
  return json_({ ok: true });
}

// Opening the Web app URL in a browser shows this, which confirms it is deployed.
function doGet() {
  return ContentService.createTextOutput('Apricus Labs lead capture is running.');
}

// Run once from the editor: creates or finds the sheet, prepares the Leads tab,
// and asks Google for the permissions the script needs.
function setup() {
  DriveApp.getRootFolder(); // asks for Drive access, needed to export the sheet as Excel
  var book = book_();
  leadsSheet_(book);
  var me = Session.getEffectiveUser().getEmail().toLowerCase();
  SHARE_WITH.forEach(function (email) {
    if (email && email.toLowerCase() !== me) {
      try { book.addEditor(email); Logger.log('Shared with ' + email); }
      catch (err) { Logger.log('Could not share with ' + email + ': ' + err); }
    }
  });
  Logger.log('Ready. Leads will be saved in: ' + book.getUrl());
}

// Optional: run from the editor to add one test row and send one test email.
function testLead() {
  var res = doPost({ parameter: {
    name: 'Test lead', email: 'test@example.com', organisation: 'Test organisation',
    interest: 'Request a demo', product: 'Apricus EMS', message: 'Set-up check. Delete this row.',
    page: '/contact', consent: 'yes',
  } });
  Logger.log(res.getContent());
}

// The spreadsheet this script writes to: the sheet it is attached to, or else
// one it created itself on the first run (its ID is remembered).
function book_() {
  var active = SpreadsheetApp.getActiveSpreadsheet();
  if (active) return active;
  var props = PropertiesService.getScriptProperties();
  var id = props.getProperty('SHEET_ID');
  if (id) {
    try { return SpreadsheetApp.openById(id); } catch (err) { /* deleted: make a new one */ }
  }
  var book = SpreadsheetApp.create(SHEET_TITLE);
  props.setProperty('SHEET_ID', book.getId());
  return book;
}

function leadsSheet_(book) {
  var sheet = book.getSheetByName(SHEET_NAME);
  if (!sheet) {
    var first = book.getSheets()[0];
    if (first && first.getLastRow() === 0) { sheet = first; sheet.setName(SHEET_NAME); } // reuse the empty first tab
    else sheet = book.insertSheet(SHEET_NAME);
    var headings = ['Received (IST)'].concat(COLUMNS.map(function (c) { return c[1]; })).concat(TEAM_COLUMNS);
    sheet.appendRow(headings);
    sheet.setFrozenRows(1);
    sheet.getRange(1, 1, 1, headings.length).setFontWeight('bold').setBackground('#E6F0EE');
    sheet.setColumnWidth(1, 130);
  }
  return sheet;
}

// Trim, cap the length, and stop a value from being run as a spreadsheet formula.
function clean_(value, max) {
  var v = String(value == null ? '' : value).replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F]/g, '').trim().slice(0, max);
  if (/^[=+\-@]/.test(v)) v = "'" + v;
  return v;
}

function json_(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(ContentService.MimeType.JSON);
}
