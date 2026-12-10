/**
 * ============================================================================
 * OWNER CONSOLE CONTROLLER (LOGIN, PHOTO UPLOAD, MULTI-COMPANY CMS & ENQUIRIES)
 * ============================================================================
 */
(function () {
  const BASE_DATA = window.PORTFOLIO_DATA || {};
  const API_URL = (BASE_DATA.enquiryConfig?.appsScriptUrl || "").trim();
  const TOKEN_KEY = "portfolio_owner_token";
  const USER_KEY = "portfolio_owner_user";
  const CMS_CACHE_KEY = "portfolio_cms_cache";

  let authToken = sessionStorage.getItem(TOKEN_KEY) || "";
  let cmsState = null;
  let allEnquiries = [];

  function esc(str) {
    return String(str ?? "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function refreshIcons() {
    if (window.lucide && typeof window.lucide.createIcons === "function") {
      window.lucide.createIcons();
    }
  }

  function cloneBaseCms() {
    const p = JSON.parse(JSON.stringify(BASE_DATA.profile || {}));
    p.links = p.links || {};
    p.customLinks = p.customLinks || [];
    return {
      profile: p,
      experience: JSON.parse(JSON.stringify(BASE_DATA.experience || [])),
      projects: JSON.parse(JSON.stringify(BASE_DATA.projects || [])),
      updatedAt: null
    };
  }

  async function callApi(action, body = {}) {
    if (!API_URL) {
      throw new Error("Apps Script URL is not configured in js/portfolio-data.js.");
    }
    const res = await fetch(API_URL, {
      method: "POST",
      mode: "cors",
      headers: { "Content-Type": "text/plain;charset=utf-8" },
      body: JSON.stringify({ action, token: authToken, ...body })
    });
    const text = await res.text();
    let json;
    try {
      json = JSON.parse(text);
    } catch {
      throw new Error("Unexpected response from Google Apps Script.");
    }
    if (!json.ok) {
      if (/unauthorized|expired/i.test(json.error || "")) {
        handleLogout(false);
      }
      throw new Error(json.error || "Request failed.");
    }
    return json;
  }

  function showLoginError(msg) {
    const el = document.getElementById("login-feedback");
    if (!el) return;
    el.textContent = msg;
    el.hidden = !msg;
  }

  function showDashboardStatus(type, msg) {
    const el = document.getElementById("dashboard-status");
    if (!el) return;
    el.className = `form-feedback ${type}`;
    el.textContent = msg;
    el.hidden = false;
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  /* ========================================================================
     AUTH FLOW
     ======================================================================== */
  async function handleLoginSubmit(e) {
    e.preventDefault();
    showLoginError("");

    const username = (document.getElementById("login-username")?.value || "").trim();
    const password = document.getElementById("login-password")?.value || "";
    const btn = document.getElementById("login-submit-btn");

    if (!username || !password) {
      showLoginError("Please enter both your owner email/username and password.");
      return;
    }

    if (btn) {
      btn.disabled = true;
      btn.innerHTML = "<span>Verifying...</span>";
    }

    try {
      const res = await callApi("admin_login", { username, password });
      authToken = res.token;
      sessionStorage.setItem(TOKEN_KEY, authToken);
      sessionStorage.setItem(USER_KEY, res.owner || username);
      document.getElementById("login-password").value = "";
      await enterDashboard(res.owner || username);
    } catch (err) {
      const msg = err.message || "Login failed.";
      if (/Full Name is required/i.test(msg)) {
        showLoginError(
          "Your Google Apps Script Web App needs the updated Code.gs: paste gas/Code.gs, run setupOwnerAuth(), and click Deploy → Manage deployments → New version."
        );
      } else {
        showLoginError(msg);
      }
    } finally {
      if (btn) {
        btn.disabled = false;
        btn.innerHTML = `<i data-lucide="log-in"></i><span>Sign In to Owner Console</span>`;
        refreshIcons();
      }
    }
  }

  function handleLogout(showNotice = true) {
    authToken = "";
    sessionStorage.removeItem(TOKEN_KEY);
    sessionStorage.removeItem(USER_KEY);
    document.getElementById("dashboard-view").hidden = true;
    document.getElementById("login-view").hidden = false;
    if (showNotice) showLoginError("Signed out securely.");
  }

  async function enterDashboard(ownerLabel) {
    document.getElementById("login-view").hidden = true;
    document.getElementById("dashboard-view").hidden = false;
    const badge = document.getElementById("owner-session-user");
    if (badge) badge.textContent = `Signed in as ${ownerLabel}`;

    await Promise.all([loadCmsIntoEditor(), loadEnquiries()]);
    refreshIcons();
  }

  /* ========================================================================
     PHOTO UPLOAD & COMPRESSION (CANVAS 420x420 JPEG)
     ======================================================================== */
  function updatePhotoPreview() {
    const img = document.getElementById("cms-photo-preview");
    const mono = document.getElementById("cms-photo-monogram");
    if (!img || !mono || !cmsState) return;

    const url = cmsState.profile.photoUrl || "";
    mono.textContent = cmsState.profile.monogram || "VB";
    if (url) {
      img.src = url;
      img.hidden = false;
      mono.hidden = true;
    } else {
      img.removeAttribute("src");
      img.hidden = true;
      mono.hidden = false;
    }
  }

  function setupPhotoUploader() {
    const input = document.getElementById("cms-photo-input");
    const removeBtn = document.getElementById("cms-photo-remove");

    input?.addEventListener("change", (e) => {
      const file = e.target.files && e.target.files[0];
      if (!file) return;

      const reader = new FileReader();
      reader.onload = (ev) => {
        const image = new Image();
        image.onload = () => {
          const size = 420;
          const canvas = document.createElement("canvas");
          canvas.width = size;
          canvas.height = size;
          const ctx = canvas.getContext("2d");

          const minDim = Math.min(image.width, image.height);
          const sx = (image.width - minDim) / 2;
          const sy = (image.height - minDim) / 2;
          ctx.drawImage(image, sx, sy, minDim, minDim, 0, 0, size, size);

          cmsState.profile.photoUrl = canvas.toDataURL("image/jpeg", 0.84);
          updatePhotoPreview();
          showDashboardStatus("info", "Photo ready! Click 'Publish Changes Live' in the top bar to save it to the live site.");
        };
        image.src = ev.target.result;
      };
      reader.readAsDataURL(file);
      input.value = "";
    });

    removeBtn?.addEventListener("click", () => {
      if (!cmsState) return;
      cmsState.profile.photoUrl = "";
      updatePhotoPreview();
      showDashboardStatus("info", "Switched to monogram avatar. Click 'Publish Changes Live' to apply.");
    });
  }

  /* ========================================================================
     LOAD & RENDER CMS EDITORS
     ======================================================================== */
  async function loadCmsIntoEditor() {
    const fallback = cloneBaseCms();
    try {
      const res = await callApi("admin_get_cms");
      if (res.cms && typeof res.cms === "object") {
        cmsState = {
          profile: {
            ...fallback.profile,
            ...(res.cms.profile || {}),
            links: { ...fallback.profile.links, ...(res.cms.profile?.links || {}) },
            customLinks: res.cms.profile?.customLinks || []
          },
          experience: Array.isArray(res.cms.experience) ? res.cms.experience : fallback.experience,
          projects: Array.isArray(res.cms.projects) ? res.cms.projects : fallback.projects,
          updatedAt: res.cms.updatedAt || null
        };
      } else {
        cmsState = fallback;
      }
    } catch (err) {
      cmsState = fallback;
      showDashboardStatus("error", `Could not fetch saved CMS data (${err.message}). Loaded baseline data.`);
    }

    populateProfileAndLinkInputs();
    renderCustomLinksEditor();
    renderExperienceEditor();
    renderProjectsEditor();
  }

  function populateProfileAndLinkInputs() {
    const p = cmsState.profile;
    const l = p.links || {};

    const setVal = (id, val) => {
      const el = document.getElementById(id);
      if (el) el.value = val ?? "";
    };

    setVal("cms-fullName", p.fullName);
    setVal("cms-title", p.title);
    setVal("cms-heroHeadlineRole", p.heroHeadlineRole);
    setVal("cms-experienceYears", p.experienceYears);
    setVal("cms-location", p.location);
    setVal("cms-availability", p.availability);
    setVal("cms-languages", (p.languages || []).join(", "));
    setVal("cms-introduction", p.introduction);
    setVal("cms-extendedSummary", p.extendedSummary);
    setVal("cms-rotatingRoles", (p.rotatingRoles || []).join("\n"));

    setVal("cms-email", l.email);
    setVal("cms-phone", l.phone);
    setVal("cms-linkedin", l.linkedin);
    setVal("cms-github", l.github);
    setVal("cms-resumePdf", l.resumePdf);
    setVal("cms-resumeFilename", l.resumeFilename);

    updatePhotoPreview();
  }

  function collectProfileAndLinkInputs() {
    const getVal = (id) => (document.getElementById(id)?.value || "").trim();
    const p = cmsState.profile;

    p.fullName = getVal("cms-fullName") || p.fullName;
    const nameParts = p.fullName.split(/\s+/);
    p.firstName = nameParts[0] || p.firstName;
    p.lastName = nameParts.slice(1).join(" ");
    p.monogram = nameParts.slice(0, 2).map((w) => w[0]?.toUpperCase() || "").join("") || "VB";

    p.title = getVal("cms-title");
    p.heroHeadlineRole = getVal("cms-heroHeadlineRole");
    p.experienceYears = getVal("cms-experienceYears");
    p.location = getVal("cms-location");
    p.availability = getVal("cms-availability");
    p.languages = getVal("cms-languages").split(",").map((s) => s.trim()).filter(Boolean);
    p.introduction = getVal("cms-introduction");
    p.extendedSummary = getVal("cms-extendedSummary");
    p.rotatingRoles = getVal("cms-rotatingRoles").split("\n").map((s) => s.trim()).filter(Boolean);

    const phoneDisplay = getVal("cms-phone");
    p.links = {
      email: getVal("cms-email"),
      phone: phoneDisplay,
      phoneRaw: phoneDisplay.replace(/[^\d+]/g, ""),
      linkedin: getVal("cms-linkedin"),
      github: getVal("cms-github"),
      resumePdf: getVal("cms-resumePdf"),
      resumeFilename: getVal("cms-resumeFilename") || "Resume.pdf"
    };
  }

  /* ========================================================================
     CUSTOM DYNAMIC LINKS REPEATER
     ======================================================================== */
  function renderCustomLinksEditor() {
    const list = document.getElementById("custom-links-list");
    if (!list) return;
    const links = cmsState.profile.customLinks || [];

    if (!links.length) {
      list.innerHTML = `<p class="help-text">No additional custom links yet. Click "Add Dynamic Link" to add one.</p>`;
      return;
    }

    list.innerHTML = links
      .map(
        (lnk, idx) => `
      <div class="repeater-item" data-link-idx="${idx}">
        <div class="repeater-head">
          <span class="repeater-title">${esc(lnk.label || `Custom Link #${idx + 1}`)}</span>
          <button type="button" class="btn-danger-ghost" data-remove-link="${idx}">Remove</button>
        </div>
        <div class="form-grid">
          <div class="form-group">
            <label>Link Label</label>
            <input type="text" data-link-field="label" value="${esc(lnk.label)}" placeholder="e.g. Portfolio Deck / Credly" />
          </div>
          <div class="form-group">
            <label>Destination URL</label>
            <input type="url" data-link-field="url" value="${esc(lnk.url)}" placeholder="https://..." />
          </div>
        </div>
      </div>`
      )
      .join("");

    list.querySelectorAll("[data-remove-link]").forEach((btn) => {
      btn.addEventListener("click", () => {
        collectCustomLinksFromDom();
        const idx = parseInt(btn.getAttribute("data-remove-link"), 10);
        cmsState.profile.customLinks.splice(idx, 1);
        renderCustomLinksEditor();
      });
    });
  }

  function collectCustomLinksFromDom() {
    const list = document.getElementById("custom-links-list");
    if (!list) return;
    const items = list.querySelectorAll(".repeater-item");
    if (!items.length && !list.querySelector("[data-link-field]")) return;
    cmsState.profile.customLinks = Array.from(items)
      .map((el) => ({
        label: el.querySelector('[data-link-field="label"]')?.value.trim() || "",
        url: el.querySelector('[data-link-field="url"]')?.value.trim() || ""
      }))
      .filter((x) => x.label && x.url);
  }

  /* ========================================================================
     MULTI-COMPANY EXPERIENCE REPEATER
     ======================================================================== */
  function renderExperienceEditor() {
    const list = document.getElementById("experience-editor-list");
    if (!list) return;

    list.innerHTML = cmsState.experience
      .map(
        (exp, idx) => `
      <div class="repeater-item" data-exp-idx="${idx}">
        <div class="repeater-head">
          <span class="repeater-title">${esc(exp.company || `Company #${idx + 1}`)} — ${esc(exp.designation || "Role")}</span>
          <div class="repeater-actions">
            ${idx > 0 ? `<button type="button" class="btn btn-glass btn-sm" data-move-exp="${idx}:-1">Move Up</button>` : ""}
            ${idx < cmsState.experience.length - 1 ? `<button type="button" class="btn btn-glass btn-sm" data-move-exp="${idx}:1">Move Down</button>` : ""}
            <button type="button" class="btn-danger-ghost" data-remove-exp="${idx}">Delete</button>
          </div>
        </div>
        <div class="form-grid">
          <div class="form-group">
            <label>Company Name</label>
            <input type="text" data-exp="company" value="${esc(exp.company)}" />
          </div>
          <div class="form-group">
            <label>Designation</label>
            <input type="text" data-exp="designation" value="${esc(exp.designation)}" />
          </div>
          <div class="form-group">
            <label>Location</label>
            <input type="text" data-exp="location" value="${esc(exp.location)}" />
          </div>
          <div class="form-group">
            <label>Duration</label>
            <input type="text" data-exp="duration" value="${esc(exp.duration)}" placeholder="e.g. Jun 2025 – Present" />
          </div>
          <div class="form-group">
            <label>Tenure / Status Badge</label>
            <input type="text" data-exp="tenureBadge" value="${esc(exp.tenureBadge)}" placeholder="e.g. 1.2 Yrs • Current Role" />
          </div>
          <div class="form-group">
            <label>Key Systems / Projects Label</label>
            <input type="text" data-exp="projectsLabel" value="${esc(exp.projectsLabel)}" />
          </div>
          <div class="form-group form-group-full">
            <label>Role Summary</label>
            <textarea rows="2" data-exp="summary">${esc(exp.summary)}</textarea>
          </div>
          <div class="form-group">
            <label>Responsibilities (one per line)</label>
            <textarea rows="5" data-exp="responsibilities">${esc((exp.responsibilities || []).join("\n"))}</textarea>
          </div>
          <div class="form-group">
            <label>Verified Impact / Contributions (one per line)</label>
            <textarea rows="5" data-exp="contributions">${esc((exp.contributions || []).join("\n"))}</textarea>
          </div>
        </div>
      </div>`
      )
      .join("");

    list.querySelectorAll("[data-remove-exp]").forEach((btn) => {
      btn.addEventListener("click", () => {
        collectExperienceFromDom();
        const idx = parseInt(btn.getAttribute("data-remove-exp"), 10);
        cmsState.experience.splice(idx, 1);
        renderExperienceEditor();
      });
    });

    list.querySelectorAll("[data-move-exp]").forEach((btn) => {
      btn.addEventListener("click", () => {
        collectExperienceFromDom();
        const [idxStr, dirStr] = btn.getAttribute("data-move-exp").split(":");
        const idx = parseInt(idxStr, 10);
        const target = idx + parseInt(dirStr, 10);
        if (target >= 0 && target < cmsState.experience.length) {
          const [moved] = cmsState.experience.splice(idx, 1);
          cmsState.experience.splice(target, 0, moved);
          renderExperienceEditor();
        }
      });
    });
  }

  function collectExperienceFromDom() {
    const list = document.getElementById("experience-editor-list");
    if (!list) return;
    cmsState.experience = Array.from(list.querySelectorAll(".repeater-item")).map((el, idx) => {
      const val = (k) => (el.querySelector(`[data-exp="${k}"]`)?.value || "").trim();
      const lines = (k) => val(k).split("\n").map((s) => s.trim()).filter(Boolean);
      return {
        id: `exp-${idx + 1}`,
        company: val("company"),
        designation: val("designation"),
        location: val("location"),
        duration: val("duration"),
        tenureBadge: val("tenureBadge"),
        projectsLabel: val("projectsLabel"),
        summary: val("summary"),
        responsibilities: lines("responsibilities"),
        contributions: lines("contributions")
      };
    });
  }

  /* ========================================================================
     PROJECTS REPEATER
     ======================================================================== */
  function renderProjectsEditor() {
    const list = document.getElementById("projects-editor-list");
    if (!list) return;

    list.innerHTML = cmsState.projects
      .map(
        (proj, idx) => `
      <div class="repeater-item" data-proj-idx="${idx}">
        <div class="repeater-head">
          <span class="repeater-title">${esc(proj.code || `PRJ-${idx + 1}`)} — ${esc(proj.title || "Untitled Project")}</span>
          <div class="repeater-actions">
            ${idx > 0 ? `<button type="button" class="btn btn-glass btn-sm" data-move-proj="${idx}:-1">Move Up</button>` : ""}
            ${idx < cmsState.projects.length - 1 ? `<button type="button" class="btn btn-glass btn-sm" data-move-proj="${idx}:1">Move Down</button>` : ""}
            <button type="button" class="btn-danger-ghost" data-remove-proj="${idx}">Delete</button>
          </div>
        </div>
        <div class="form-grid">
          <div class="form-group">
            <label>Project Code</label>
            <input type="text" data-proj="code" value="${esc(proj.code)}" placeholder="e.g. ERP-01" />
          </div>
          <div class="form-group">
            <label>Category</label>
            <input type="text" data-proj="category" value="${esc(proj.category)}" placeholder="e.g. Education ERP" />
          </div>
          <div class="form-group">
            <label>Project Title</label>
            <input type="text" data-proj="title" value="${esc(proj.title)}" />
          </div>
          <div class="form-group">
            <label>Organization / Product</label>
            <input type="text" data-proj="organization" value="${esc(proj.organization)}" />
          </div>
          <div class="form-group form-group-full">
            <label>Overview</label>
            <textarea rows="2" data-proj="overview">${esc(proj.overview)}</textarea>
          </div>
          <div class="form-group form-group-full">
            <label>Business Problem</label>
            <textarea rows="2" data-proj="businessProblem">${esc(proj.businessProblem)}</textarea>
          </div>
          <div class="form-group">
            <label>Business Objectives (one per line)</label>
            <textarea rows="4" data-proj="businessObjectives">${esc((proj.businessObjectives || []).join("\n"))}</textarea>
          </div>
          <div class="form-group">
            <label>BA Responsibilities (one per line)</label>
            <textarea rows="4" data-proj="responsibilities">${esc((proj.responsibilities || []).join("\n"))}</textarea>
          </div>
          <div class="form-group">
            <label>Functional Scope (one per line)</label>
            <textarea rows="4" data-proj="functionalScope">${esc((proj.functionalScope || []).join("\n"))}</textarea>
          </div>
          <div class="form-group">
            <label>Workflow Steps (Format: Step | Role, one per line)</label>
            <textarea rows="4" data-proj="workflowSteps">${esc(
              (proj.workflowSteps || []).map((w) => `${w.label} | ${w.role}`).join("\n")
            )}</textarea>
          </div>
          <div class="form-group">
            <label>Tools &amp; Methodologies (comma-separated)</label>
            <input type="text" data-proj="toolsAndMethods" value="${esc((proj.toolsAndMethods || []).join(", "))}" />
          </div>
          <div class="form-group">
            <label>Verified Outcome</label>
            <input type="text" data-proj="outcome" value="${esc(proj.outcome)}" />
          </div>
        </div>
      </div>`
      )
      .join("");

    list.querySelectorAll("[data-remove-proj]").forEach((btn) => {
      btn.addEventListener("click", () => {
        collectProjectsFromDom();
        const idx = parseInt(btn.getAttribute("data-remove-proj"), 10);
        cmsState.projects.splice(idx, 1);
        renderProjectsEditor();
      });
    });

    list.querySelectorAll("[data-move-proj]").forEach((btn) => {
      btn.addEventListener("click", () => {
        collectProjectsFromDom();
        const [idxStr, dirStr] = btn.getAttribute("data-move-proj").split(":");
        const idx = parseInt(idxStr, 10);
        const target = idx + parseInt(dirStr, 10);
        if (target >= 0 && target < cmsState.projects.length) {
          const [moved] = cmsState.projects.splice(idx, 1);
          cmsState.projects.splice(target, 0, moved);
          renderProjectsEditor();
        }
      });
    });
  }

  function collectProjectsFromDom() {
    const list = document.getElementById("projects-editor-list");
    if (!list) return;
    cmsState.projects = Array.from(list.querySelectorAll(".repeater-item")).map((el, idx) => {
      const val = (k) => (el.querySelector(`[data-proj="${k}"]`)?.value || "").trim();
      const lines = (k) => val(k).split("\n").map((s) => s.trim()).filter(Boolean);
      const workflowSteps = lines("workflowSteps").map((row) => {
        const [label, role] = row.split("|").map((s) => s.trim());
        return { label: label || "Step", role: role || "Team" };
      });
      return {
        id: `project-${idx + 1}`,
        code: val("code") || `PRJ-0${idx + 1}`,
        category: val("category"),
        title: val("title"),
        organization: val("organization"),
        overview: val("overview"),
        businessProblem: val("businessProblem"),
        businessObjectives: lines("businessObjectives"),
        responsibilities: lines("responsibilities"),
        functionalScope: lines("functionalScope"),
        toolsAndMethods: val("toolsAndMethods").split(",").map((s) => s.trim()).filter(Boolean),
        outcome: val("outcome"),
        workflowSteps
      };
    });
  }

  /* ========================================================================
     PUBLISH CMS TO GOOGLE SHEETS
     ======================================================================== */
  async function publishCmsChanges() {
    if (!cmsState) return;
    collectProfileAndLinkInputs();
    collectCustomLinksFromDom();
    collectExperienceFromDom();
    collectProjectsFromDom();

    const btn = document.getElementById("publish-cms-btn");
    if (btn) {
      btn.disabled = true;
      btn.innerHTML = "<span>Publishing...</span>";
    }

    try {
      const payloadCms = {
        profile: cmsState.profile,
        experience: cmsState.experience,
        projects: cmsState.projects,
        updatedAt: new Date().toISOString()
      };
      const res = await callApi("admin_save_cms", { cms: payloadCms });
      try {
        localStorage.setItem(CMS_CACHE_KEY, JSON.stringify(payloadCms));
      } catch {
        // Ignore storage errors
      }
      showDashboardStatus(
        "success",
        `Changes published live (${new Date(res.updatedAt).toLocaleString()})! All visitors opening your portfolio now see the updated photo, companies, projects, and links.`
      );
    } catch (err) {
      showDashboardStatus("error", `Publish failed: ${err.message}`);
    } finally {
      if (btn) {
        btn.disabled = false;
        btn.innerHTML = `<i data-lucide="cloud-upload"></i><span>Publish Changes Live</span>`;
        refreshIcons();
      }
    }
  }

  /* ========================================================================
     VISITOR ENQUIRIES VIEWER & CSV EXPORT
     ======================================================================== */
  async function loadEnquiries() {
    const tbody = document.getElementById("enquiry-table-body");
    const countPill = document.getElementById("enquiry-count-pill");
    const purposeSel = document.getElementById("enquiry-purpose-filter");

    if (purposeSel && purposeSel.options.length <= 1) {
      (BASE_DATA.formOptions?.purposes || []).forEach((p) => {
        const opt = document.createElement("option");
        opt.value = p;
        opt.textContent = p;
        purposeSel.appendChild(opt);
      });
    }

    try {
      const res = await callApi("admin_get_enquiries");
      allEnquiries = res.enquiries || [];
      if (countPill) countPill.textContent = String(allEnquiries.length);
      renderEnquiryRows();
    } catch (err) {
      if (tbody) {
        tbody.innerHTML = `<tr><td colspan="6" class="empty-cell">Failed to load enquiries: ${esc(err.message)}</td></tr>`;
      }
    }
  }

  function getFilteredEnquiries() {
    const q = (document.getElementById("enquiry-search")?.value || "").trim().toLowerCase();
    const purpose = document.getElementById("enquiry-purpose-filter")?.value || "";
    return allEnquiries.filter((e) => {
      if (purpose && e.purpose !== purpose) return false;
      if (!q) return true;
      return [e.submissionId, e.fullName, e.email, e.company, e.designation, e.interestedPosition, e.message]
        .join(" ")
        .toLowerCase()
        .includes(q);
    });
  }

  function renderEnquiryRows() {
    const tbody = document.getElementById("enquiry-table-body");
    if (!tbody) return;
    const rows = getFilteredEnquiries();

    if (!rows.length) {
      tbody.innerHTML = `<tr><td colspan="6" class="empty-cell">No matching enquiries found.</td></tr>`;
      return;
    }

    tbody.innerHTML = rows
      .map(
        (e, i) => `
      <tr>
        <td>
          <strong>${esc(e.submissionId)}</strong><br />
          <span class="help-text">${esc(e.submittedAt)}</span>
        </td>
        <td>
          <strong>${esc(e.fullName)}</strong><br />
          <a href="mailto:${esc(e.email)}" style="color:#67e8f9;">${esc(e.email)}</a>
          ${e.mobile ? `<br /><span class="help-text">${esc(e.mobile)}</span>` : ""}
        </td>
        <td>
          ${esc(e.company || "—")}<br />
          <span class="help-text">${esc(e.designation || e.industry || "")}</span>
        </td>
        <td>
          <span class="tag-pill">${esc(e.purpose || "General")}</span>
          ${e.interestedPosition ? `<div class="help-text">${esc(e.interestedPosition)}</div>` : ""}
        </td>
        <td>${esc((e.message || "").slice(0, 75))}${(e.message || "").length > 75 ? "..." : ""}</td>
        <td>
          <button type="button" class="btn btn-glass btn-sm" data-view-enq="${i}">View</button>
        </td>
      </tr>`
      )
      .join("");

    tbody.querySelectorAll("[data-view-enq]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const idx = parseInt(btn.getAttribute("data-view-enq"), 10);
        openEnquiryModal(rows[idx]);
      });
    });
  }

  function openEnquiryModal(item) {
    const modal = document.getElementById("enquiry-detail-modal");
    const body = document.getElementById("enquiry-detail-body");
    if (!modal || !body || !item) return;

    body.innerHTML = `
      <div class="modal-header-tags">
        <span class="project-code">${esc(item.submissionId)}</span>
        <span class="tag-pill">${esc(item.purpose || "Enquiry")}</span>
      </div>
      <h2 class="modal-title">${esc(item.fullName)}</h2>
      <p class="modal-subtitle">${esc(item.submittedAt)}</p>
      <div class="about-facts-grid" style="margin-bottom: 18px;">
        <div class="fact-item"><div class="fact-label">Email</div><div class="fact-value">${esc(item.email)}</div></div>
        <div class="fact-item"><div class="fact-label">Mobile</div><div class="fact-value">${esc(item.mobile || "Not provided")}</div></div>
        <div class="fact-item"><div class="fact-label">Company</div><div class="fact-value">${esc(item.company || "Not provided")}</div></div>
        <div class="fact-item"><div class="fact-label">Designation</div><div class="fact-value">${esc(item.designation || "Not provided")}</div></div>
        <div class="fact-item"><div class="fact-label">Industry</div><div class="fact-value">${esc(item.industry || "Not provided")}</div></div>
        <div class="fact-item"><div class="fact-label">Position / Role</div><div class="fact-value">${esc(item.interestedPosition || "Not provided")}</div></div>
      </div>
      ${
        item.linkedinUrl
          ? `<p style="margin-bottom:14px;"><strong>LinkedIn:</strong> <a href="${esc(item.linkedinUrl)}" target="_blank" rel="noopener noreferrer" style="color:#67e8f9;">${esc(item.linkedinUrl)}</a></p>`
          : ""
      }
      <div class="modal-section">
        <h4>Message</h4>
        <p>${esc(item.message || "No message entered.")}</p>
      </div>
    `;
    modal.hidden = false;
  }

  function exportCsv() {
    const rows = getFilteredEnquiries();
    const headers = [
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

    const csvCell = (val) => {
      let str = String(val ?? "");
      if (/^[=+\-@\t\r]/.test(str)) str = "'" + str;
      return `"${str.replace(/"/g, '""')}"`;
    };

    const lines = [headers.map(csvCell).join(",")];
    rows.forEach((e) => {
      lines.push(
        [
          e.submissionId,
          e.submittedAt,
          e.fullName,
          e.email,
          e.mobile,
          e.company,
          e.designation,
          e.industry,
          e.purpose,
          e.interestedPosition,
          e.linkedinUrl,
          e.message,
          e.consentStatus
        ]
          .map(csvCell)
          .join(",")
      );
    });

    const blob = new Blob(["\uFEFF" + lines.join("\r\n")], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `Portfolio_Enquiries_${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  }

  /* ========================================================================
     TABS, EVENTS & BOOT
     ======================================================================== */
  function setupEvents() {
    document.getElementById("owner-login-form")?.addEventListener("submit", handleLoginSubmit);
    document.getElementById("logout-btn")?.addEventListener("click", () => handleLogout(true));
    document.getElementById("publish-cms-btn")?.addEventListener("click", publishCmsChanges);

    document.getElementById("toggle-password-btn")?.addEventListener("click", () => {
      const pw = document.getElementById("login-password");
      if (!pw) return;
      pw.type = pw.type === "password" ? "text" : "password";
    });

    document.querySelectorAll(".owner-tab").forEach((tab) => {
      tab.addEventListener("click", () => {
        const targetId = tab.getAttribute("data-tab");
        document.querySelectorAll(".owner-tab").forEach((t) => {
          t.classList.remove("active");
          t.setAttribute("aria-selected", "false");
        });
        document.querySelectorAll(".owner-panel").forEach((p) => {
          p.hidden = true;
          p.classList.remove("active");
        });
        tab.classList.add("active");
        tab.setAttribute("aria-selected", "true");
        const panel = document.getElementById(targetId);
        if (panel) {
          panel.hidden = false;
          panel.classList.add("active");
        }
      });
    });

    document.getElementById("add-custom-link-btn")?.addEventListener("click", () => {
      collectCustomLinksFromDom();
      cmsState.profile.customLinks.push({ label: "", url: "" });
      renderCustomLinksEditor();
    });

    document.getElementById("add-experience-btn")?.addEventListener("click", () => {
      collectExperienceFromDom();
      cmsState.experience.unshift({
        id: `exp-${Date.now()}`,
        company: "New Company Name",
        location: "Bengaluru",
        designation: "Business Analyst",
        duration: "Month YYYY – Present",
        tenureBadge: "New Role",
        projectsLabel: "",
        summary: "",
        responsibilities: [],
        contributions: []
      });
      renderExperienceEditor();
    });

    document.getElementById("add-project-btn")?.addEventListener("click", () => {
      collectProjectsFromDom();
      cmsState.projects.unshift({
        id: `proj-${Date.now()}`,
        code: `PRJ-0${cmsState.projects.length + 1}`,
        category: "Enterprise System",
        title: "New Project Title",
        organization: "",
        overview: "",
        businessProblem: "",
        businessObjectives: [],
        responsibilities: [],
        functionalScope: [],
        toolsAndMethods: ["BRD / FRD", "JIRA", "UAT"],
        outcome: "",
        workflowSteps: [{ label: "Discovery", role: "BA" }]
      });
      renderProjectsEditor();
    });

    document.getElementById("refresh-enquiries-btn")?.addEventListener("click", loadEnquiries);
    document.getElementById("export-csv-btn")?.addEventListener("click", exportCsv);
    document.getElementById("enquiry-search")?.addEventListener("input", renderEnquiryRows);
    document.getElementById("enquiry-purpose-filter")?.addEventListener("change", renderEnquiryRows);

    const closeEnqModal = () => {
      const m = document.getElementById("enquiry-detail-modal");
      if (m) m.hidden = true;
    };
    document.getElementById("enquiry-modal-close")?.addEventListener("click", closeEnqModal);
    document.getElementById("enquiry-modal-backdrop")?.addEventListener("click", closeEnqModal);

    document.getElementById("change-password-form")?.addEventListener("submit", async (e) => {
      e.preventDefault();
      const currentPassword = document.getElementById("sec-current-pw")?.value || "";
      const newPassword = document.getElementById("sec-new-pw")?.value || "";
      const confirmPw = document.getElementById("sec-confirm-pw")?.value || "";

      if (newPassword !== confirmPw) {
        showDashboardStatus("error", "New password and confirmation do not match.");
        return;
      }

      try {
        const res = await callApi("admin_change_password", { currentPassword, newPassword });
        e.target.reset();
        showDashboardStatus("success", res.message || "Owner password updated.");
      } catch (err) {
        showDashboardStatus("error", err.message);
      }
    });

    setupPhotoUploader();
  }

  async function boot() {
    setupEvents();
    refreshIcons();

    if (authToken) {
      try {
        const res = await callApi("admin_verify");
        await enterDashboard(res.owner || sessionStorage.getItem(USER_KEY) || "Owner");
      } catch {
        handleLogout(false);
      }
    }
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", boot);
  } else {
    boot();
  }
})();
