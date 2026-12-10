/**
 * ============================================================================
 * GOOGLE APPS SCRIPT BACKEND — PORTFOLIO VISITOR ENQUIRY STORAGE
 * ============================================================================
 * Cost: ₹0 (Free Google Sheets + Google Apps Script Web App)
 *
 * SETUP:
 * 1. Create a private Google Sheet (e.g., "Varun_BH_Portfolio_Enquiries").
 * 2. Go to Extensions -> Apps Script.
 * 3. Paste this entire file into Code.gs and Save.
 * 4. Run `setupSheet` once (Authorize when prompted) to format the 13 columns.
 * 5. Click Deploy -> New deployment -> Web app:
 *      - Execute as: Me
 *      - Who has access: Anyone
 * 6. Copy the Web App URL (.../exec) into `js/portfolio-data.js` -> `appsScriptUrl`.
 */

const SHEET_NAME = "Enquiries";
const FALLBACK_SPREADSHEET_ID = "1xOczso0LgUvs9OloVRg_zBrRoNz1qPLj-XR9x2TZ1sY";

const HEADERS = [
  "Submission ID",
  "Submission Date and Time",
  "Full Name",
  "Email Address",
  "Mobile Number",
  "Company Name",
  "Designation",
  "Industry",
  "Purpose of Visit",
  "Interested Position",
  "LinkedIn URL",
  "Message",
  "Consent Status"
];

function getSpreadsheet_() {
  return SpreadsheetApp.getActiveSpreadsheet() || SpreadsheetApp.openById(FALLBACK_SPREADSHEET_ID);
}

/**
 * Run once manually in Apps Script Editor to initialize and style the sheet.
 */
function setupSheet() {
  const ss = getSpreadsheet_();
  let sheet = ss.getSheetByName(SHEET_NAME);
  if (!sheet) {
    sheet = ss.insertSheet(SHEET_NAME);
  }
  ensureHeaders_(sheet);
  sheet.setFrozenRows(1);
  sheet.autoResizeColumns(1, HEADERS.length);
  return "Sheet initialized successfully.";
}

/**
 * Optional GET endpoint for health checks.
 */
function doGet() {
  return jsonResponse_({
    ok: true,
    service: "Portfolio Enquiry Collector",
    timestamp: new Date().toISOString()
  });
}

/**
 * Handles visitor enquiry form POST submissions.
 */
function doPost(e) {
  const lock = LockService.getScriptLock();
  try {
    lock.waitLock(10000);

    if (!e || !e.postData || !e.postData.contents) {
      return jsonResponse_({ ok: false, error: "Empty request payload." });
    }

    let payload;
    try {
      payload = JSON.parse(e.postData.contents);
    } catch (parseErr) {
      return jsonResponse_({ ok: false, error: "Invalid JSON payload." });
    }

    // 1. Spam / Honeypot check
    if (payload.honeypot && String(payload.honeypot).trim() !== "") {
      return jsonResponse_({ ok: false, error: "Spam detected." });
    }

    // 2. Server-side mandatory validation
    const fullName = cleanText_(payload.fullName, 100);
    const email = cleanText_(payload.email, 140);
    const consent = payload.consent === true || payload.consent === "true" || payload.consent === "Consented";

    if (!fullName || fullName.length < 2) {
      return jsonResponse_({ ok: false, error: "Full Name is required." });
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
    if (!email || !emailRegex.test(email)) {
      return jsonResponse_({ ok: false, error: "A valid Email Address is required." });
    }

    if (!consent) {
      return jsonResponse_({ ok: false, error: "Consent is mandatory." });
    }

    // 3. Clean optional fields
    const mobile = cleanText_(payload.mobile, 24);
    const company = cleanText_(payload.company, 120);
    const designation = cleanText_(payload.designation, 100);
    const industry = cleanText_(payload.industry, 100);
    const purpose = cleanText_(payload.purpose, 80);
    const interestedPosition = cleanText_(payload.interestedPosition, 140);
    const linkedinUrl = cleanText_(payload.linkedinUrl, 220);
    const message = cleanText_(payload.message, 2000);

    if (linkedinUrl && !/^https?:\/\/.+/i.test(linkedinUrl)) {
      return jsonResponse_({ ok: false, error: "LinkedIn URL must start with http:// or https://." });
    }

    const ss = getSpreadsheet_();
    let sheet = ss.getSheetByName(SHEET_NAME);
    if (!sheet) {
      sheet = ss.insertSheet(SHEET_NAME);
    }
    ensureHeaders_(sheet);

    // 4. Server-side duplicate protection (check last 10 rows within 2 minutes)
    const lastRow = sheet.getLastRow();
    if (lastRow > 1) {
      const checkStart = Math.max(2, lastRow - 9);
      const recentRows = sheet.getRange(checkStart, 1, lastRow - checkStart + 1, HEADERS.length).getValues();
      const nowMs = Date.now();
      for (let i = recentRows.length - 1; i >= 0; i--) {
        const rowDate = new Date(recentRows[i][1]);
        const rowEmail = String(recentRows[i][3] || "").toLowerCase();
        const rowMsg = String(recentRows[i][11] || "");
        if (!isNaN(rowDate.getTime()) && nowMs - rowDate.getTime() < 120000) {
          if (rowEmail === email.toLowerCase() && rowMsg === sanitizeCell_(message)) {
            return jsonResponse_({
              ok: false,
              error: "Duplicate enquiry detected. Your previous submission was already saved."
            });
          }
        }
      }
    }

    // 5. Generate unique Submission ID and formatted IST/local timestamp
    const now = new Date();
    const datePart = Utilities.formatDate(now, Session.getScriptTimeZone() || "Asia/Kolkata", "yyyyMMdd");
    const randPart = Math.random().toString(36).substring(2, 6).toUpperCase();
    const submissionId = "ENQ-" + datePart + "-" + randPart;
    const formattedDateTime = Utilities.formatDate(
      now,
      Session.getScriptTimeZone() || "Asia/Kolkata",
      "yyyy-MM-dd HH:mm:ss z"
    );

    const row = [
      submissionId,
      formattedDateTime,
      sanitizeCell_(fullName),
      sanitizeCell_(email),
      sanitizeCell_(mobile),
      sanitizeCell_(company),
      sanitizeCell_(designation),
      sanitizeCell_(industry),
      sanitizeCell_(purpose),
      sanitizeCell_(interestedPosition),
      sanitizeCell_(linkedinUrl),
      sanitizeCell_(message),
      "Consented"
    ];

    // Always append a new row; never overwrite existing records
    sheet.appendRow(row);

    return jsonResponse_({
      ok: true,
      submissionId: submissionId,
      recordedAt: formattedDateTime
    });
  } catch (err) {
    return jsonResponse_({
      ok: false,
      error: "Server error while recording enquiry."
    });
  } finally {
    lock.releaseLock();
  }
}

function ensureHeaders_(sheet) {
  if (sheet.getLastRow() === 0) {
    sheet.appendRow(HEADERS);
    const headerRange = sheet.getRange(1, 1, 1, HEADERS.length);
    headerRange.setFontWeight("bold");
    headerRange.setBackground("#0f172a");
    headerRange.setFontColor("#f8fafc");
  }
}

function cleanText_(val, maxLen) {
  if (val === null || val === undefined) return "";
  return String(val).replace(/\s+/g, " ").trim().slice(0, maxLen);
}

/**
 * Prevents spreadsheet formula injection when exported to Excel/CSV.
 */
function sanitizeCell_(val) {
  const str = String(val || "");
  if (/^[=+\-@\t\r]/.test(str)) {
    return "'" + str;
  }
  return str;
}

function jsonResponse_(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(
    ContentService.MimeType.JSON
  );
}
