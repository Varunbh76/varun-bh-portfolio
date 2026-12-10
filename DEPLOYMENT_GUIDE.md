# Deployment & Maintenance Guide (100% Free — ₹0 Budget)

This portfolio uses a **zero-cost, zero-build-step architecture**:
- **Frontend:** Pure HTML5, CSS3, ES6 JavaScript (hosted free on **GitHub Pages**).
- **Backend:** **Google Apps Script** Web App (free Google quota).
- **Database:** Private **Google Sheet** (free, exportable to `.xlsx` or `.csv`).

---

## Part 1: Connect Visitor Enquiry Form to Google Sheets (Free)

### Step 1: Create Your Private Google Sheet
1. Sign in to Google Drive / [Google Sheets](https://sheets.google.com) using your personal Google account.
2. Create a new blank spreadsheet named **`Varun_BH_Portfolio_Enquiries`**.
3. Keep the sheet **Restricted / Private** (only you have access).

### Step 2: Add the Google Apps Script Backend
1. In your Google Sheet, click **Extensions → Apps Script**.
2. Delete any default `myFunction()` code in `Code.gs`.
3. Open `gas/Code.gs` from this project, copy its entire contents, and paste it into the Apps Script editor.
4. Click **Save** (Ctrl+S).
5. In the function dropdown at the top, select **`setupSheet`** and click **Run**.
   - Click **Review Permissions** → choose your Google account → click **Advanced → Go to ... (unsafe)** → **Allow**.
   - Return to your Google Sheet tab: you will see an **`Enquiries`** sheet with all 13 formatted columns:
     `Submission ID`, `Submission Date and Time`, `Full Name`, `Email Address`, `Mobile Number`, `Company Name`, `Designation`, `Industry`, `Purpose of Visit`, `Interested Position`, `LinkedIn URL`, `Message`, `Consent Status`.

### Step 3: Deploy the Web App
1. In the Apps Script editor, click **Deploy → New deployment**.
2. Click the gear icon next to *Select type* and choose **Web app**.
3. Configure:
   - **Description:** `Portfolio Enquiry Collector v1`
   - **Execute as:** `Me (your-email@gmail.com)`
   - **Who has access:** `Anyone`
4. Click **Deploy** and copy the **Web app URL** (it looks like `https://script.google.com/macros/s/AKfycb.../exec`).
5. Open `js/portfolio-data.js` and paste that URL into `enquiryConfig.appsScriptUrl`:
   ```js
   enquiryConfig: {
     appsScriptUrl: "https://script.google.com/macros/s/YOUR_DEPLOYED_ID/exec",
     demoFallbackEnabled: false,
     duplicateCooldownMs: 120000
   }
   ```

### Exporting Enquiries to Microsoft Excel
Whenever you want an Excel file:
1. Open your private Google Sheet.
2. Click **File → Download → Microsoft Excel (.xlsx)** (or **Comma Separated Values (.csv)**).

---

## Part 2: Publish Publicly on GitHub Pages (Free)

Because this project has **no build step**, you can publish it directly from your browser—no terminal or Git installation required!

### Option A: Browser Upload (Fastest, Zero Tools Required)
1. Sign in to [GitHub](https://github.com) (or create a free account).
2. Click **`+` → New repository**.
3. Name it **`varun-bh-portfolio`** (or **`YOUR-USERNAME.github.io`**).
4. Set visibility to **Public** (required for free GitHub Pages) and click **Create repository**.
5. Click **uploading an existing file** on the repository setup page.
6. Drag and drop all project files and folders (`index.html`, `css/`, `js/`, `assets/`, `gas/`, `README.md`, `DEPLOYMENT_GUIDE.md`)—preserving the folder structure!
   > **Tip:** Make sure `css/styles.css`, `js/*.js`, and `assets/Varun_BH_Resume.pdf` keep their folder paths.
7. Click **Commit changes**.
8. Go to **Settings → Pages** in your repository:
   - **Source:** `Deploy from a branch`
   - **Branch:** `main` / `/ (root)`
   - Click **Save**.
9. Wait 1–2 minutes and refresh Settings → Pages to see your live public URL:
   `https://YOUR-GITHUB-USERNAME.github.io/varun-bh-portfolio/`

### Option B: Using Git CLI (If Git is installed)
```bash
git init
git add .
git commit -m "Initial portfolio deployment"
git branch -M main
git remote add origin https://github.com/YOUR-GITHUB-USERNAME/varun-bh-portfolio.git
git push -u origin main
```
Then enable GitHub Pages in **Settings → Pages → Branch: `main` / `/ (root)`**.

---

## Part 3: Updating Resume, Photo, Projects & Links in the Future

Everything is centralized and dynamic:

1. **Add Your Professional Photograph:**
   - Save your headshot image as **`assets/profile.jpg`** (square or portrait crop works best).
   - Open **`js/portfolio-data.js`** and set `photoUrl: "assets/profile.jpg"`. It automatically replaces the `VB` monogram avatar.
2. **Update Downloadable Resume PDF:**
   - Replace **`assets/Varun_BH_Resume.pdf`** with your latest PDF, or update `profile.links.resumePdf` in `js/portfolio-data.js`.
3. **Update Experience, Projects, Skills, Links, or Certifications:**
   - Open **`js/portfolio-data.js`** and edit the structured fields (`profile`, `experience`, `projects`, `deliverables`, `skillCategories`, `methodologies`, `education`, `certifications`).
   - All links (`email`, `phone`, `linkedin`, `github`, `resumePdf`) update dynamically across the hero, About section, contact cards, mobile drawer, and footer.

---

## Part 4: Private Owner Login & Live Content Manager (`owner-portal.html`)

Your portfolio includes a private **Owner Console** (`owner-portal.html`) with **zero links** pointing to it from the public website, protected server-side by Google Apps Script (`ScriptProperties` salted SHA-256 password hash + session tokens).

### Setup Owner Login (One-Time)
1. Open your Google Sheet → **Extensions → Apps Script**.
2. Paste the updated `gas/Code.gs` and press **Ctrl + S**.
3. Inside `setupOwnerAuth()` at the top of `Code.gs`, temporarily replace `"CHANGE_THIS_STRONG_PASSWORD"` with your chosen strong password (8+ characters), select **`setupOwnerAuth`** in the toolbar dropdown, and click **Run**.
4. After it logs *"Owner credentials saved securely"*, delete your plaintext password from `Code.gs` and press **Ctrl + S**.
5. Click **Deploy → Manage deployments → Edit (pencil icon) → Version: New version → Deploy** *(keeps your exact same `/exec` URL)*.

### Using the Owner Console
Open **`https://varunbh76.github.io/varun-bh-portfolio/owner-portal.html`** (bookmark it privately—never share it publicly):
- **Profile & Photo:** Upload your headshot (auto-cropped/compressed to 420×420px) and edit title/intro/availability.
- **Dynamic Links:** Update Email, Phone, LinkedIn, GitHub, Resume PDF link, or add custom links.
- **Experience (Multiple Companies):** Add, edit, reorder, or remove companies.
- **Projects:** Add, edit, reorder, or remove projects and workflow diagrams.
- **Visitor Enquiries:** View all Google Sheet submissions, search/filter, inspect full messages, and export CSV (Excel).
- Click **Publish Changes Live** in the top bar to save updates immediately to Google Sheets (`PortfolioCMS`) for all visitors!
