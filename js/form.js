/**
 * ============================================================================
 * VISITOR ENQUIRY FORM CONTROLLER & GOOGLE SHEETS INTEGRATION
 * ============================================================================
 */
(function () {
  const data = window.PORTFOLIO_DATA;
  if (!data) return;

  const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
  const PHONE_REGEX = /^[+\d][\d\s().-]{6,20}$/;
  const LINKEDIN_OR_URL_REGEX = /^https?:\/\/(www\.)?[a-zA-Z0-9-]+(\.[a-zA-Z0-9-]+)+([/?#].*)?$/;

  const formLoadedAt = Date.now();
  let isSubmitting = false;

  function populateDropdowns() {
    const industrySel = document.getElementById("industry");
    const purposeSel = document.getElementById("purpose");
    const posInput = document.getElementById("interestedPosition");

    if (industrySel && data.formOptions?.industries) {
      data.formOptions.industries.forEach((opt) => {
        const option = document.createElement("option");
        option.value = opt;
        option.textContent = opt;
        industrySel.appendChild(option);
      });
    }

    if (purposeSel && data.formOptions?.purposes) {
      data.formOptions.purposes.forEach((opt) => {
        const option = document.createElement("option");
        option.value = opt;
        option.textContent = opt;
        purposeSel.appendChild(option);
      });

      // Dynamic placeholder adaptation based on Purpose of Visit
      purposeSel.addEventListener("change", () => {
        if (!posInput) return;
        const val = purposeSel.value;
        const placeholders = {
          "Job Opportunity": "e.g. Junior Business Analyst / Functional Analyst",
          Recruitment: "e.g. Business Analyst Role — Bengaluru / Hybrid",
          "Business Collaboration": "e.g. ERP Process Consulting / Product Discovery",
          "Freelance Opportunity": "e.g. BRD / FRD Documentation & Wireframing",
          Consulting: "e.g. Workflow Optimization & Requirement Mapping",
          "Professional Networking": "e.g. BA Community / Knowledge Exchange",
          Other: "e.g. Describe the opportunity or topic"
        };
        posInput.placeholder = placeholders[val] || "e.g. Junior Business Analyst / Product Analyst";
      });
    }
  }

  function setFieldError(fieldId, message) {
    const input = document.getElementById(fieldId);
    const errEl = document.getElementById(`err-${fieldId}`);
    if (input) input.classList.toggle("invalid", Boolean(message));
    if (errEl) errEl.textContent = message || "";
  }

  function clearAllErrors() {
    ["fullName", "email", "mobile", "linkedinUrl", "consent"].forEach((id) => setFieldError(id, ""));
  }

  function showFeedback(type, htmlMessage) {
    const box = document.getElementById("form-feedback");
    if (!box) return;
    box.className = `form-feedback ${type}`;
    box.innerHTML = htmlMessage;
    box.hidden = false;
  }

  function hideFeedback() {
    const box = document.getElementById("form-feedback");
    if (box) box.hidden = true;
  }

  function validateForm(values) {
    clearAllErrors();
    let valid = true;

    if (!values.fullName || values.fullName.length < 2) {
      setFieldError("fullName", "Please enter your full name (at least 2 characters).");
      valid = false;
    }

    if (!values.email) {
      setFieldError("email", "Email address is mandatory.");
      valid = false;
    } else if (!EMAIL_REGEX.test(values.email)) {
      setFieldError("email", "Please enter a valid email address (e.g. name@company.com).");
      valid = false;
    }

    if (values.mobile && !PHONE_REGEX.test(values.mobile)) {
      setFieldError("mobile", "Please enter a valid mobile number (7-20 digits) or leave blank.");
      valid = false;
    }

    if (values.linkedinUrl && !LINKEDIN_OR_URL_REGEX.test(values.linkedinUrl)) {
      setFieldError("linkedinUrl", "Please enter a valid URL starting with https:// or http://.");
      valid = false;
    }

    if (!values.consent) {
      setFieldError("consent", "You must agree to the privacy notice before submitting.");
      valid = false;
    }

    return valid;
  }

  function buildSubmissionFingerprint(values) {
    return `${values.email.toLowerCase()}|${values.purpose}|${values.message.slice(0, 60).toLowerCase()}`;
  }

  function isDuplicateSubmission(fingerprint) {
    try {
      const raw = sessionStorage.getItem("last_enquiry_submission");
      if (!raw) return false;
      const parsed = JSON.parse(raw);
      const cooldown = data.enquiryConfig?.duplicateCooldownMs || 120000;
      return parsed.fingerprint === fingerprint && Date.now() - parsed.ts < cooldown;
    } catch {
      return false;
    }
  }

  function markSubmitted(fingerprint) {
    try {
      sessionStorage.setItem(
        "last_enquiry_submission",
        JSON.stringify({ fingerprint, ts: Date.now() })
      );
    } catch {
      // Ignore storage quota issues in private mode
    }
  }

  async function handleSubmit(e) {
    e.preventDefault();
    if (isSubmitting) return;
    hideFeedback();

    const form = e.currentTarget;
    const submitBtn = document.getElementById("submit-enquiry-btn");

    // Basic spam checks: honeypot + impossibly fast bot submit (<1.5s)
    const honeypot = (document.getElementById("website_url")?.value || "").trim();
    if (honeypot) {
      showFeedback("error", "Submission blocked by spam protection.");
      return;
    }
    if (Date.now() - formLoadedAt < 1500) {
      showFeedback("error", "Please review your details before submitting.");
      return;
    }

    const values = {
      fullName: (document.getElementById("fullName")?.value || "").trim(),
      email: (document.getElementById("email")?.value || "").trim(),
      mobile: (document.getElementById("mobile")?.value || "").trim(),
      company: (document.getElementById("company")?.value || "").trim(),
      designation: (document.getElementById("designation")?.value || "").trim(),
      industry: (document.getElementById("industry")?.value || "").trim(),
      purpose: (document.getElementById("purpose")?.value || "").trim(),
      interestedPosition: (document.getElementById("interestedPosition")?.value || "").trim(),
      linkedinUrl: (document.getElementById("linkedinUrl")?.value || "").trim(),
      message: (document.getElementById("message")?.value || "").trim(),
      consent: Boolean(document.getElementById("consent")?.checked),
      honeypot: honeypot,
      submittedAtIso: new Date().toISOString()
    };

    if (!validateForm(values)) {
      showFeedback("error", "Please fix the highlighted fields above and try again.");
      return;
    }

    const fingerprint = buildSubmissionFingerprint(values);
    if (isDuplicateSubmission(fingerprint)) {
      showFeedback(
        "info",
        "Your enquiry was already received moments ago. Please wait a couple of minutes before submitting again."
      );
      return;
    }

    const endpoint = (data.enquiryConfig?.appsScriptUrl || "").trim();

    isSubmitting = true;
    if (submitBtn) {
      submitBtn.disabled = true;
      submitBtn.innerHTML = `<span>Submitting...</span>`;
    }

    try {
      if (!endpoint) {
        // Not yet connected to user's Google Apps Script URL
        if (data.enquiryConfig?.demoFallbackEnabled) {
          await new Promise((r) => setTimeout(r, 650));
          const previewId = `PREVIEW-${Date.now().toString().slice(-6)}`;
          markSubmitted(fingerprint);
          form.reset();
          showFeedback(
            "info",
            `<strong>Preview Validation Passed (${previewId})!</strong> Your form payload is valid, but Google Sheets storage is not yet linked. Follow <code>DEPLOYMENT_GUIDE.md</code> to paste your free Google Apps Script Web App URL into <code>js/portfolio-data.js</code>.`
          );
          return;
        }
        throw new Error("Enquiry endpoint is not configured yet.");
      }

      const response = await fetch(endpoint, {
        method: "POST",
        mode: "cors",
        headers: {
          "Content-Type": "text/plain;charset=utf-8"
        },
        body: JSON.stringify(values)
      });

      let result = null;
      const rawText = await response.text();
      try {
        result = JSON.parse(rawText);
      } catch {
        result = { ok: response.ok };
      }

      if (!response.ok || (result && result.ok === false)) {
        throw new Error((result && result.error) || "Unable to submit your enquiry right now.");
      }

      markSubmitted(fingerprint);
      form.reset();
      const refText = result?.submissionId ? ` (Reference ID: <strong>${result.submissionId}</strong>)` : "";
      showFeedback(
        "success",
        `<strong>Thank you, ${values.fullName}!</strong> Your enquiry has been securely recorded${refText}. I will get back to you shortly.`
      );
    } catch (err) {
      showFeedback(
        "error",
        `<strong>Submission Error:</strong> ${err.message || "Network error occurred. Please try again or email directly."}`
      );
    } finally {
      isSubmitting = false;
      if (submitBtn) {
        submitBtn.disabled = false;
        submitBtn.innerHTML = `<i data-lucide="send"></i><span>Submit Enquiry</span>`;
        if (window.lucide?.createIcons) window.lucide.createIcons();
      }
    }
  }

  function initForm() {
    populateDropdowns();
    const form = document.getElementById("enquiry-form");
    if (form) {
      form.addEventListener("submit", handleSubmit);
    }
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", initForm);
  } else {
    initForm();
  }
})();
