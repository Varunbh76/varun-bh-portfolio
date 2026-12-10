/**
 * ============================================================================
 * GOOGLE APPS SCRIPT BACKEND — ENQUIRIES + OWNER AUTH + LIVE PORTFOLIO CMS
 * ============================================================================
 * Cost: ₹0 (Free Google Sheets + Google Apps Script Web App)
 *
 * FIRST-TIME OWNER AUTH SETUP (Do this ONCE inside Apps Script Editor):
 * 1. Open Extensions -> Apps Script in your Google Sheet.
 * 2. Paste this entire file and Save (Ctrl+S).
 * 3. Run `setupOwnerAuth` (edit the username & strong password temporarily
 *    in the helper or pass them, run once, then remove the plaintext password
 *    from the editor!). Your password is stored ONLY as a salted SHA-256 hash
 *    inside Google Apps Script ScriptProperties (never in GitHub/frontend).
 * 4. Click Deploy -> Manage deployments -> Edit (pencil icon) -> Version: New version -> Deploy.
 */

const SHEET_NAME = "Enquiries";
const CMS_SHEET_NAME = "PortfolioCMS";
const FALLBACK_SPREADSHEET_ID = "1xOczso0LgUvs9OloVRg_zBrRoNz1qPLj-XR9x2TZ1sY";
const CHUNK_SIZE = 38000;
const SESSION_TTL_SECONDS = 3600; // 1 hour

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
 * Run ONCE manually from Apps Script Editor to set your Owner Login credentials.
 * Replace the two strings below BEFORE clicking Run, then delete your password
 * from the editor after it logs "Owner credentials saved securely."
 */
function setupOwnerAuth() {
  const OWNER_USERNAME = "varunbh89@gmail.com"; // Change if desired
  const OWNER_PASSWORD = "CHANGE_THIS_STRONG_PASSWORD"; // <-- Set your real password, run once, then erase it here!

  if (!OWNER_PASSWORD || OWNER_PASSWORD === "CHANGE_THIS_STRONG_PASSWORD" || OWNER_PASSWORD.length < 8) {
    throw new Error("Please set a strong OWNER_PASSWORD (at least 8 characters) before running setupOwnerAuth.");
  }

  const salt = Utilities.getUuid();
  const hash = sha256Hex_(salt + ":" + OWNER_PASSWORD);
  const props = PropertiesService.getScriptProperties();
  props.setProperties({
    OWNER_USERNAME: OWNER_USERNAME.trim().toLowerCase(),
    OWNER_SALT: salt,
    OWNER_HASH: hash
  });

  Logger.log("Owner credentials saved securely as salted SHA-256 hash in ScriptProperties.");
  return "Owner credentials saved securely.";
}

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
 * GET endpoint:
 * - ?action=public_data -> Returns public CMS JSON (never returns enquiries or auth data)
 * - default -> Health check
 */
function doGet(e) {
  const action = (e && e.parameter && e.parameter.action) ? String(e.parameter.action) : "";
  if (action === "public_data") {
    try {
      const cms = readCmsData_();
      return jsonResponse_({
        ok: true,
        cms: cms
      });
    } catch (err) {
      return jsonResponse_({ ok: false, error: "Failed to load public portfolio data." });
    }
  }

  return jsonResponse_({
    ok: true,
    service: "Portfolio Enquiry & CMS Collector",
    timestamp: new Date().toISOString()
  });
}

/**
 * POST endpoint: handles visitor enquiries AND authenticated owner actions.
 */
function doPost(e) {
  const lock = LockService.getScriptLock();
  try {
    lock.waitLock(12000);

    if (!e || !e.postData || !e.postData.contents) {
      return jsonResponse_({ ok: false, error: "Empty request payload." });
    }

    let payload;
    try {
      payload = JSON.parse(e.postData.contents);
    } catch (parseErr) {
      return jsonResponse_({ ok: false, error: "Invalid JSON payload." });
    }

    const action = payload.action ? String(payload.action) : "submit_enquiry";

    switch (action) {
      case "admin_login":
        return handleAdminLogin_(payload);
      case "admin_verify":
        return handleAdminVerify_(payload);
      case "admin_get_enquiries":
        return handleAdminGetEnquiries_(payload);
      case "admin_get_cms":
        return handleAdminGetCms_(payload);
      case "admin_save_cms":
        return handleAdminSaveCms_(payload);
      case "admin_change_password":
        return handleAdminChangePassword_(payload);
      case "submit_enquiry":
      default:
        return handleVisitorEnquiry_(payload);
    }
  } catch (err) {
    return jsonResponse_({
      ok: false,
      error: "Server error processing request."
    });
  } finally {
    lock.releaseLock();
  }
}

/* ==========================================================================
   OWNER AUTH & SESSION MANAGEMENT
   ========================================================================== */

function handleAdminLogin_(payload) {
  const props = PropertiesService.getScriptProperties();
  const storedUser = props.getProperty("OWNER_USERNAME");
  const storedSalt = props.getProperty("OWNER_SALT");
  const storedHash = props.getProperty("OWNER_HASH");

  if (!storedUser || !storedSalt || !storedHash) {
    return jsonResponse_({
      ok: false,
      code: "NOT_INITIALIZED",
      error: "Owner login is not initialized yet. Run setupOwnerAuth() once inside Google Apps Script."
    });
  }

  const cache = CacheService.getScriptCache();
  const failCount = parseInt(cache.get("login_fails") || "0", 10);
  if (failCount >= 5) {
    return jsonResponse_({
      ok: false,
      error: "Too many failed login attempts. Please wait 10 minutes and try again."
    });
  }

  const username = cleanText_(payload.username, 140).toLowerCase();
  const password = String(payload.password || "");

  if (!username || !password) {
    return jsonResponse_({ ok: false, error: "Username and password are required." });
  }

  const candidateHash = sha256Hex_(storedSalt + ":" + password);
  if (username !== storedUser || !constantTimeEquals_(candidateHash, storedHash)) {
    cache.put("login_fails", String(failCount + 1), 600);
    return jsonResponse_({ ok: false, error: "Invalid owner credentials." });
  }

  cache.remove("login_fails");
  const token = Utilities.getUuid().replace(/-/g, "") + Utilities.getUuid().replace(/-/g, "");
  cache.put("session_" + token, storedUser, SESSION_TTL_SECONDS);

  return jsonResponse_({
    ok: true,
    token: token,
    owner: storedUser,
    expiresInSeconds: SESSION_TTL_SECONDS
  });
}

function handleAdminVerify_(payload) {
  const sessionUser = verifyToken_(payload.token);
  if (!sessionUser) {
    return jsonResponse_({ ok: false, error: "Session expired or invalid." });
  }
  return jsonResponse_({ ok: true, owner: sessionUser });
}

function handleAdminChangePassword_(payload) {
  const sessionUser = verifyToken_(payload.token);
  if (!sessionUser) {
    return jsonResponse_({ ok: false, error: "Unauthorized. Please log in again." });
  }

  const props = PropertiesService.getScriptProperties();
  const storedSalt = props.getProperty("OWNER_SALT");
  const storedHash = props.getProperty("OWNER_HASH");
  const currentPassword = String(payload.currentPassword || "");
  const newPassword = String(payload.newPassword || "");

  if (!constantTimeEquals_(sha256Hex_(storedSalt + ":" + currentPassword), storedHash)) {
    return jsonResponse_({ ok: false, error: "Current password is incorrect." });
  }

  if (newPassword.length < 8) {
    return jsonResponse_({ ok: false, error: "New password must be at least 8 characters." });
  }

  const newSalt = Utilities.getUuid();
  const newHash = sha256Hex_(newSalt + ":" + newPassword);
  props.setProperties({
    OWNER_SALT: newSalt,
    OWNER_HASH: newHash
  });

  return jsonResponse_({ ok: true, message: "Owner password updated securely." });
}

function verifyToken_(token) {
  if (!token || typeof token !== "string") return null;
  const cache = CacheService.getScriptCache();
  const owner = cache.get("session_" + token);
  if (owner) {
    // Sliding refresh
    cache.put("session_" + token, owner, SESSION_TTL_SECONDS);
    return owner;
  }
  return null;
}

/* ==========================================================================
   OWNER ENQUIRIES & LIVE PORTFOLIO CMS HANDLERS
   ========================================================================== */

function handleAdminGetEnquiries_(payload) {
  if (!verifyToken_(payload.token)) {
    return jsonResponse_({ ok: false, error: "Unauthorized. Please log in again." });
  }

  const ss = getSpreadsheet_();
  const sheet = ss.getSheetByName(SHEET_NAME);
  if (!sheet || sheet.getLastRow() <= 1) {
    return jsonResponse_({ ok: true, enquiries: [] });
  }

  const values = sheet.getRange(2, 1, sheet.getLastRow() - 1, HEADERS.length).getValues();
  const enquiries = values
    .map(function (row) {
      return {
        submissionId: String(row[0] || ""),
        submittedAt: String(row[1] || ""),
        fullName: String(row[2] || ""),
        email: String(row[3] || ""),
        mobile: String(row[4] || ""),
        company: String(row[5] || ""),
        designation: String(row[6] || ""),
        industry: String(row[7] || ""),
        purpose: String(row[8] || ""),
        interestedPosition: String(row[9] || ""),
        linkedinUrl: String(row[10] || ""),
        message: String(row[11] || ""),
        consentStatus: String(row[12] || "")
      };
    })
    .reverse(); // Newest first

  return jsonResponse_({ ok: true, enquiries: enquiries });
}

function handleAdminGetCms_(payload) {
  if (!verifyToken_(payload.token)) {
    return jsonResponse_({ ok: false, error: "Unauthorized. Please log in again." });
  }
  return jsonResponse_({ ok: true, cms: readCmsData_() });
}

function handleAdminSaveCms_(payload) {
  if (!verifyToken_(payload.token)) {
    return jsonResponse_({ ok: false, error: "Unauthorized. Please log in again." });
  }

  if (!payload.cms || typeof payload.cms !== "object") {
    return jsonResponse_({ ok: false, error: "Invalid CMS data object." });
  }

  const jsonStr = JSON.stringify(payload.cms);
  const ss = getSpreadsheet_();
  let sheet = ss.getSheetByName(CMS_SHEET_NAME);
  if (!sheet) {
    sheet = ss.insertSheet(CMS_SHEET_NAME);
  }

  sheet.clearContents();
  sheet.getRange(1, 1, 1, 3).setValues([["ChunkIndex", "UpdatedAt", "JsonChunk"]]);

  const updatedAt = new Date().toISOString();
  const rows = [];
  for (let i = 0; i < jsonStr.length; i += CHUNK_SIZE) {
    rows.push([rows.length, updatedAt, jsonStr.slice(i, i + CHUNK_SIZE)]);
  }
  if (rows.length === 0) {
    rows.push([0, updatedAt, "{}"]);
  }

  sheet.getRange(2, 1, rows.length, 3).setValues(rows);

  return jsonResponse_({
    ok: true,
    updatedAt: updatedAt,
    chunks: rows.length
  });
}

function readCmsData_() {
  const ss = getSpreadsheet_();
  const sheet = ss.getSheetByName(CMS_SHEET_NAME);
  if (!sheet || sheet.getLastRow() <= 1) {
    return null;
  }
  const rows = sheet.getRange(2, 1, sheet.getLastRow() - 1, 3).getValues();
  rows.sort(function (a, b) {
    return Number(a[0]) - Number(b[0]);
  });
  const combined = rows
    .map(function (r) {
      return String(r[2] || "");
    })
    .join("");
  if (!combined) return null;
  return JSON.parse(combined);
}

/* ==========================================================================
   PUBLIC VISITOR ENQUIRY HANDLER
   ========================================================================== */

function handleVisitorEnquiry_(payload) {
  if (payload.honeypot && String(payload.honeypot).trim() !== "") {
    return jsonResponse_({ ok: false, error: "Spam detected." });
  }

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

  sheet.appendRow(row);

  return jsonResponse_({
    ok: true,
    submissionId: submissionId,
    recordedAt: formattedDateTime
  });
}

/* ==========================================================================
   HELPERS
   ========================================================================== */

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

function sanitizeCell_(val) {
  const str = String(val || "");
  if (/^[=+\-@\t\r]/.test(str)) {
    return "'" + str;
  }
  return str;
}

function sha256Hex_(input) {
  const raw = Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256, input, Utilities.Charset.UTF_8);
  return raw
    .map(function (b) {
      const v = (b < 0 ? b + 256 : b).toString(16);
      return v.length === 1 ? "0" + v : v;
    })
    .join("");
}

function constantTimeEquals_(a, b) {
  if (typeof a !== "string" || typeof b !== "string" || a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i++) {
    diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  }
  return diff === 0;
}

function jsonResponse_(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(
    ContentService.MimeType.JSON
  );
}
