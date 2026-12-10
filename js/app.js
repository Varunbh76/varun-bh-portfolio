/**
 * ============================================================================
 * DYNAMIC PORTFOLIO RENDERER & INTERACTION CONTROLLER
 * ============================================================================
 * Dynamically binds every profile field, link, section, modal, and filter
 * from window.PORTFOLIO_DATA.
 */
(function () {
  const data = window.PORTFOLIO_DATA;
  if (!data) return;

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

  function bindProfileAndLinks() {
    const { profile } = data;
    document.title = `${profile.fullName} | ${profile.title} Portfolio`;

    document.querySelectorAll("[data-bind]").forEach((el) => {
      const key = el.getAttribute("data-bind");
      if (profile[key] !== undefined) {
        el.textContent = profile[key];
      }
    });

    const availabilityText = document.getElementById("hero-availability-text");
    if (availabilityText) {
      availabilityText.textContent = `${profile.location} • ${profile.availability} Availability`;
    }

    const aboutAvail = document.getElementById("about-availability");
    if (aboutAvail) {
      aboutAvail.textContent = `Availability: ${profile.availability}`;
    }

    // Dynamic Photo + Fallback
    const photoImg = document.getElementById("profile-photo-img");
    const photoFallback = document.getElementById("profile-photo-fallback");
    if (photoImg && photoFallback) {
      if (profile.photoUrl) {
        photoImg.onload = () => {
          photoImg.style.display = "block";
          photoFallback.style.display = "none";
        };
        photoImg.onerror = () => {
          photoImg.style.display = "none";
          photoFallback.style.display = "flex";
        };
        photoImg.src = profile.photoUrl;
        photoImg.alt = profile.photoAlt || profile.fullName;
        if (photoImg.complete && photoImg.naturalWidth > 0) {
          photoImg.style.display = "block";
          photoFallback.style.display = "none";
        }
      } else {
        photoImg.removeAttribute("src");
        photoImg.style.display = "none";
        photoFallback.style.display = "flex";
      }
    }

    // Dynamic Hero Resume & LinkedIn Links
    const resumeBtn = document.getElementById("hero-resume-btn");
    if (resumeBtn) {
      if (profile.links.resumePdf) {
        resumeBtn.hidden = false;
        resumeBtn.href = profile.links.resumePdf;
        resumeBtn.setAttribute("download", profile.links.resumeFilename || "Resume.pdf");
      } else {
        resumeBtn.hidden = true;
      }
    }

    const linkedinBtn = document.getElementById("hero-linkedin-btn");
    if (linkedinBtn) {
      if (profile.links.linkedin) {
        linkedinBtn.hidden = false;
        linkedinBtn.href = profile.links.linkedin;
      } else {
        linkedinBtn.hidden = true;
      }
    }

    // Footer Year
    const footerYear = document.getElementById("footer-year");
    if (footerYear) footerYear.textContent = String(new Date().getFullYear());
  }

  function renderHeroMetrics() {
    const container = document.getElementById("hero-metrics");
    if (!container) return;

    container.innerHTML = data.verifiedMetrics
      .map(
        (m) => `
      <div class="metric-card">
        <div class="metric-value" data-counter="${esc(m.value)}" data-decimals="${esc(m.decimals)}" data-suffix="${esc(m.suffix)}">
          ${esc(Number(m.value).toFixed(m.decimals))}${esc(m.suffix)}
        </div>
        <div class="metric-label">${esc(m.label)}</div>
        <div class="metric-detail">${esc(m.detail)}</div>
      </div>`
      )
      .join("");
  }

  function renderAboutSection() {
    const { profile, aboutPillars } = data;
    const factsGrid = document.getElementById("about-facts-grid");
    const actionsWrap = document.getElementById("about-dynamic-actions");
    const pillarsGrid = document.getElementById("about-pillars-grid");

    if (factsGrid) {
      const facts = [
        { label: "Location", value: profile.location },
        { label: "BA Experience", value: `${profile.experienceYears} Years` },
        { label: "Availability", value: profile.availability },
        { label: "Languages", value: (profile.languages || []).join(", ") }
      ].filter((f) => f.value);

      factsGrid.innerHTML = facts
        .map(
          (f) => `
        <div class="fact-item">
          <div class="fact-label">${esc(f.label)}</div>
          <div class="fact-value">${esc(f.value)}</div>
        </div>`
        )
        .join("");
    }

    if (actionsWrap) {
      const actionItems = [];
      if (profile.links.email) {
        actionItems.push(
          `<a href="mailto:${esc(profile.links.email)}" class="btn btn-glass"><i data-lucide="mail"></i><span>Email Me</span></a>`
        );
      }
      if (profile.links.linkedin) {
        actionItems.push(
          `<a href="${esc(profile.links.linkedin)}" target="_blank" rel="noopener noreferrer" class="btn btn-glass"><i data-lucide="linkedin"></i><span>LinkedIn</span></a>`
        );
      }
      if (profile.links.resumePdf) {
        actionItems.push(
          `<a href="${esc(profile.links.resumePdf)}" download="${esc(profile.links.resumeFilename || "Resume.pdf")}" class="btn btn-outline"><i data-lucide="file-down"></i><span>Resume PDF</span></a>`
        );
      }
      actionsWrap.innerHTML = actionItems.join("");
    }

    if (pillarsGrid) {
      pillarsGrid.innerHTML = aboutPillars
        .map(
          (p) => `
        <article class="pillar-card glass-card reveal tilt-card" data-tilt-max="6">
          <div class="pillar-icon"><i data-lucide="${esc(p.icon)}"></i></div>
          <h3>${esc(p.title)}</h3>
          <p>${esc(p.description)}</p>
        </article>`
        )
        .join("");
    }
  }

  function renderExperienceTimeline() {
    const container = document.getElementById("experience-timeline");
    if (!container) return;

    container.innerHTML = data.experience
      .map(
        (exp) => `
      <article class="timeline-card glass-card reveal">
        <div class="timeline-node" aria-hidden="true"></div>
        <div class="timeline-head">
          <div>
            <h3 class="timeline-company">${esc(exp.company)}</h3>
            <div class="timeline-role">${esc(exp.designation)} • ${esc(exp.location)}</div>
          </div>
          <div class="timeline-meta">
            <span class="tenure-pill">${esc(exp.tenureBadge)}</span>
            <span class="timeline-dates">${esc(exp.duration)}</span>
          </div>
        </div>

        <div class="timeline-projects-banner">
          <i data-lucide="layers"></i>
          <span><strong>Key Systems:</strong> ${esc(exp.projectsLabel)}</span>
        </div>

        <p class="timeline-summary">${esc(exp.summary)}</p>

        <div class="timeline-columns">
          <div>
            <h4 class="timeline-col-title">Core Responsibilities</h4>
            <ul class="check-list">
              ${exp.responsibilities
                .map(
                  (r) => `<li><i data-lucide="check-circle-2"></i><span>${esc(r)}</span></li>`
                )
                .join("")}
            </ul>
          </div>
          <div class="contributions-box">
            <h4 class="timeline-col-title">Verified Impact</h4>
            <ul class="check-list">
              ${exp.contributions
                .map((c) => `<li><i data-lucide="award"></i><span>${esc(c)}</span></li>`)
                .join("")}
            </ul>
          </div>
        </div>
      </article>`
      )
      .join("");
  }

  function renderProjects() {
    const grid = document.getElementById("projects-grid");
    if (!grid) return;

    grid.innerHTML = data.projects
      .map(
        (proj, idx) => `
      <article
        class="project-card glass-card reveal tilt-card"
        data-tilt-max="6"
        data-project-index="${idx}"
        tabindex="0"
        role="button"
        aria-label="View details for ${esc(proj.title)}"
      >
        <div>
          <div class="project-card-top">
            <span class="project-code">${esc(proj.code)}</span>
            <span class="project-category">${esc(proj.category)}</span>
          </div>
          <h3 class="project-title">${esc(proj.title)}</h3>
          <p class="project-org">${esc(proj.organization)}</p>
          <p class="project-overview">${esc(proj.overview)}</p>

          <div class="project-mini-block">
            <span class="project-mini-label">Business Outcome</span>
            <p class="project-mini-text">${esc(proj.outcome)}</p>
          </div>

          <div class="tag-cloud">
            ${proj.toolsAndMethods.map((t) => `<span class="tag-pill">${esc(t)}</span>`).join("")}
          </div>
        </div>

        <div class="project-card-footer">
          <span>Inspect Case Study &amp; Workflow</span>
          <i data-lucide="arrow-right"></i>
        </div>
      </article>`
      )
      .join("");

    grid.querySelectorAll(".project-card").forEach((card) => {
      const open = () => {
        const index = parseInt(card.getAttribute("data-project-index") || "0", 10);
        openProjectModal(data.projects[index]);
      };
      card.addEventListener("click", open);
      card.addEventListener("keydown", (e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          open();
        }
      });
    });
  }

  function openProjectModal(proj) {
    const modal = document.getElementById("project-modal");
    const body = document.getElementById("project-modal-body");
    if (!modal || !body || !proj) return;

    const workflowHtml = (proj.workflowSteps || [])
      .map(
        (step, idx) => `
        <div class="wf-node">
          <strong>${esc(step.label)}</strong>
          <span>${esc(step.role)}</span>
        </div>
        ${idx < proj.workflowSteps.length - 1 ? '<span class="wf-arrow" aria-hidden="true">→</span>' : ""}`
      )
      .join("");

    body.innerHTML = `
      <div class="modal-header-tags">
        <span class="project-code">${esc(proj.code)}</span>
        <span class="tag-pill">${esc(proj.category)}</span>
      </div>
      <h2 id="modal-project-title" class="modal-title">${esc(proj.title)}</h2>
      <p class="modal-subtitle">${esc(proj.organization)}</p>

      <div class="modal-section">
        <h4>Project Overview</h4>
        <p>${esc(proj.overview)}</p>
      </div>

      <div class="modal-grid-2">
        <div class="modal-section">
          <h4>Business Problem</h4>
          <p>${esc(proj.businessProblem)}</p>
        </div>
        <div class="modal-section">
          <h4>Business Objectives</h4>
          <ul class="check-list">
            ${proj.businessObjectives.map((o) => `<li><i data-lucide="target"></i><span>${esc(o)}</span></li>`).join("")}
          </ul>
        </div>
      </div>

      <div class="modal-section">
        <h4>Conceptual Process Workflow (Non-Confidential)</h4>
        <div class="workflow-diagram">${workflowHtml}</div>
      </div>

      <div class="modal-grid-2">
        <div class="modal-section">
          <h4>My BA Responsibilities</h4>
          <ul class="check-list">
            ${proj.responsibilities.map((r) => `<li><i data-lucide="check-circle-2"></i><span>${esc(r)}</span></li>`).join("")}
          </ul>
        </div>
        <div class="modal-section">
          <h4>Functional Scope</h4>
          <ul class="check-list">
            ${proj.functionalScope.map((s) => `<li><i data-lucide="layers"></i><span>${esc(s)}</span></li>`).join("")}
          </ul>
        </div>
      </div>

      <div class="modal-section">
        <h4>Tools, Artifacts &amp; Outcome</h4>
        <div class="tag-cloud" style="margin-bottom: 12px;">
          ${proj.toolsAndMethods.map((t) => `<span class="tag-pill">${esc(t)}</span>`).join("")}
        </div>
        <p><strong>Verified Outcome:</strong> ${esc(proj.outcome)}</p>
      </div>
    `;

    modal.hidden = false;
    document.body.style.overflow = "hidden";
    refreshIcons();
  }

  function renderDeliverables() {
    const grid = document.getElementById("deliverables-grid");
    if (!grid) return;

    grid.innerHTML = data.deliverables
      .map(
        (d, idx) => `
      <article
        class="deliverable-card glass-card reveal tilt-card"
        data-tilt-max="6"
        data-deliverable-index="${idx}"
        tabindex="0"
        role="button"
        aria-label="Inspect ${esc(d.name)} blueprint"
      >
        <div class="deliverable-top">
          <div class="deliverable-icon"><i data-lucide="${esc(d.icon)}"></i></div>
          <span class="deliverable-code">${esc(d.short)}</span>
        </div>
        <h3>${esc(d.name)}</h3>
        <p>${esc(d.summary)}</p>
        <span class="deliverable-action">
          <span>View Structure</span>
          <i data-lucide="arrow-up-right"></i>
        </span>
      </article>`
      )
      .join("");

    grid.querySelectorAll(".deliverable-card").forEach((card) => {
      const open = () => {
        const index = parseInt(card.getAttribute("data-deliverable-index") || "0", 10);
        openDeliverableModal(data.deliverables[index]);
      };
      card.addEventListener("click", open);
      card.addEventListener("keydown", (e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          open();
        }
      });
    });
  }

  function openDeliverableModal(item) {
    const modal = document.getElementById("deliverable-modal");
    const body = document.getElementById("deliverable-modal-body");
    if (!modal || !body || !item) return;

    body.innerHTML = `
      <div class="modal-header-tags">
        <span class="deliverable-code">${esc(item.short)}</span>
        <span class="tag-pill">BA Artifact Blueprint</span>
      </div>
      <h2 id="modal-deliverable-title" class="modal-title">${esc(item.name)}</h2>
      <p class="modal-subtitle">${esc(item.summary)}</p>

      <div class="modal-section">
        <h4>Key Components Covered</h4>
        <ul class="check-list">
          ${item.blueprint.map((b) => `<li><i data-lucide="check-circle-2"></i><span>${esc(b)}</span></li>`).join("")}
        </ul>
      </div>
    `;

    modal.hidden = false;
    document.body.style.overflow = "hidden";
    refreshIcons();
  }

  function setupModalCloseHandlers() {
    document.querySelectorAll("[data-close-modal]").forEach((el) => {
      el.addEventListener("click", () => {
        const id = el.getAttribute("data-close-modal");
        const modal = document.getElementById(id);
        if (modal) modal.hidden = true;
        document.body.style.overflow = "";
      });
    });

    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape") {
        document.querySelectorAll(".modal:not([hidden])").forEach((m) => {
          m.hidden = true;
        });
        document.body.style.overflow = "";
      }
    });
  }

  function renderSkillsDashboard() {
    const filterBar = document.getElementById("skills-filter-bar");
    const grid = document.getElementById("skills-grid");
    if (!filterBar || !grid) return;

    const categories = ["All", ...data.skillCategories.map((c) => c.category)];
    let activeFilter = "All";

    function paintCards() {
      const list =
        activeFilter === "All"
          ? data.skillCategories
          : data.skillCategories.filter((c) => c.category === activeFilter);

      grid.innerHTML = list
        .map(
          (cat) => `
        <article class="skill-card glass-card in-view" data-accent="${esc(cat.accent)}">
          <div class="skill-card-head">
            <div class="skill-icon"><i data-lucide="${esc(cat.icon)}"></i></div>
            <h3>${esc(cat.category)}</h3>
          </div>
          <ul class="skill-items">
            ${cat.items
              .map(
                (item) => `
              <li class="skill-item-row">
                <span>${esc(item)}</span>
                <span class="skill-dot-track" aria-hidden="true">
                  <span class="skill-dot"></span>
                  <span class="skill-dot"></span>
                  <span class="skill-dot"></span>
                </span>
              </li>`
              )
              .join("")}
          </ul>
          <div class="skill-applied">Applied in: ${esc(cat.appliedIn.join(" • "))}</div>
        </article>`
        )
        .join("");

      refreshIcons();
    }

    filterBar.innerHTML = categories
      .map(
        (cat, i) => `
      <button
        type="button"
        class="filter-tab ${i === 0 ? "active" : ""}"
        role="tab"
        aria-selected="${i === 0 ? "true" : "false"}"
        data-category="${esc(cat)}"
      >
        ${esc(cat)}
      </button>`
      )
      .join("");

    filterBar.querySelectorAll(".filter-tab").forEach((btn) => {
      btn.addEventListener("click", () => {
        activeFilter = btn.getAttribute("data-category") || "All";
        filterBar.querySelectorAll(".filter-tab").forEach((b) => {
          b.classList.remove("active");
          b.setAttribute("aria-selected", "false");
        });
        btn.classList.add("active");
        btn.setAttribute("aria-selected", "true");
        paintCards();
      });
    });

    paintCards();
  }

  function renderMethodologies() {
    const grid = document.getElementById("methodologies-grid");
    if (!grid) return;

    grid.innerHTML = data.methodologies
      .map(
        (m) => `
      <article class="method-card glass-card reveal tilt-card" data-tilt-max="5">
        <span class="method-tag">${esc(m.tag)}</span>
        <h3>${esc(m.name)}</h3>
        <p>${esc(m.description)}</p>
      </article>`
      )
      .join("");
  }

  function renderCredentials() {
    const eduContainer = document.getElementById("education-container");
    const certContainer = document.getElementById("certifications-container");

    if (eduContainer) {
      eduContainer.innerHTML = `
        ${data.education
          .map(
            (ed) => `
          <article class="credential-card glass-card">
            <div class="credential-kicker">
              <i data-lucide="graduation-cap"></i>
              <span>Academic Qualification</span>
            </div>
            <h3>${esc(ed.degree)}</h3>
            <p class="credential-meta">${esc(ed.institution)}</p>
            <div class="credential-badges">
              <span class="tenure-pill">${esc(ed.score)}</span>
              <span class="tag-pill">${esc(ed.year)}</span>
            </div>
          </article>`
          )
          .join("")}
        <article class="credential-card glass-card">
          <div class="credential-kicker">
            <i data-lucide="globe"></i>
            <span>Additional Profile Details</span>
          </div>
          <div class="about-facts-grid">
            <div class="fact-item">
              <div class="fact-label">Availability</div>
              <div class="fact-value">${esc(data.profile.availability)}</div>
            </div>
            <div class="fact-item">
              <div class="fact-label">Languages</div>
              <div class="fact-value">${esc(data.profile.languages.join(", "))}</div>
            </div>
          </div>
        </article>`;
    }

    if (certContainer) {
      certContainer.innerHTML = `
        <div class="cert-list">
          ${data.certifications
            .map(
              (c) => `
            <article class="cert-item glass-card">
              <div class="cert-icon"><i data-lucide="badge-check"></i></div>
              <div>
                <span class="cert-cat">${esc(c.category)}</span>
                <h4>${esc(c.title)}</h4>
                <p>${esc(c.description)}</p>
              </div>
            </article>`
            )
            .join("")}
        </div>`;
    }
  }

  function renderDynamicContactAndNavLinks() {
    const { links, location, availability } = data.profile;
    const contactList = document.getElementById("dynamic-contact-cards");
    const footerLinks = document.getElementById("footer-dynamic-links");
    const mobileFooter = document.getElementById("mobile-dynamic-links");

    const channels = [];
    if (links.email) {
      channels.push({
        icon: "mail",
        label: "Email",
        value: links.email,
        href: `mailto:${links.email}`,
        external: false
      });
    }
    if (links.linkedin) {
      channels.push({
        icon: "linkedin",
        label: "LinkedIn",
        value: links.linkedin.replace(/^https?:\/\//, ""),
        href: links.linkedin,
        external: true
      });
    }
    if (links.phone) {
      channels.push({
        icon: "phone",
        label: "Phone (Optional)",
        value: links.phone,
        href: `tel:${links.phoneRaw || links.phone}`,
        external: false
      });
    }
    if (links.github) {
      channels.push({
        icon: "github",
        label: "GitHub",
        value: links.github.replace(/^https?:\/\//, ""),
        href: links.github,
        external: true
      });
    }
    if (Array.isArray(data.profile.customLinks)) {
      data.profile.customLinks.forEach((cl) => {
        if (cl && cl.label && cl.url) {
          channels.push({
            icon: "external-link",
            label: cl.label,
            value: cl.url.replace(/^https?:\/\//, ""),
            href: cl.url,
            external: true
          });
        }
      });
    }

    if (contactList) {
      contactList.innerHTML =
        channels
          .map(
            (ch) => `
        <a
          href="${esc(ch.href)}"
          class="contact-channel"
          ${ch.external ? 'target="_blank" rel="noopener noreferrer"' : ""}
        >
          <div class="contact-channel-icon"><i data-lucide="${esc(ch.icon)}"></i></div>
          <div>
            <span class="contact-channel-label">${esc(ch.label)}</span>
            <span class="contact-channel-value">${esc(ch.value)}</span>
          </div>
        </a>`
          )
          .join("") +
        `
        <div class="contact-channel">
          <div class="contact-channel-icon"><i data-lucide="map-pin"></i></div>
          <div>
            <span class="contact-channel-label">Location &amp; Notice</span>
            <span class="contact-channel-value">${esc(location)} • ${esc(availability)}</span>
          </div>
        </div>`;
    }

    const navAnchorLinks = [
      { label: "About", href: "#about" },
      { label: "Projects", href: "#projects" },
      { label: "Deliverables", href: "#deliverables" },
      { label: "Contact", href: "#contact" }
    ];

    if (footerLinks) {
      const dynamicExt = channels
        .map(
          (ch) =>
            `<a href="${esc(ch.href)}" ${ch.external ? 'target="_blank" rel="noopener noreferrer"' : ""}>${esc(ch.label)}</a>`
        )
        .join("");
      const internal = navAnchorLinks
        .map((l) => `<a href="${esc(l.href)}">${esc(l.label)}</a>`)
        .join("");
      footerLinks.innerHTML = internal + dynamicExt;
    }

    if (mobileFooter) {
      mobileFooter.innerHTML = channels
        .slice(0, 3)
        .map(
          (ch) =>
            `<a href="${esc(ch.href)}" class="btn btn-glass" ${ch.external ? 'target="_blank" rel="noopener noreferrer"' : ""}><i data-lucide="${esc(ch.icon)}"></i><span>${esc(ch.label)}</span></a>`
        )
        .join("");
    }
  }

  function setupMobileDrawer() {
    const toggle = document.getElementById("mobile-menu-toggle");
    const close = document.getElementById("mobile-menu-close");
    const backdrop = document.getElementById("mobile-drawer-backdrop");
    const drawer = document.getElementById("mobile-drawer");
    if (!toggle || !drawer) return;

    function setOpen(isOpen) {
      drawer.classList.toggle("open", isOpen);
      drawer.setAttribute("aria-hidden", isOpen ? "false" : "true");
      toggle.setAttribute("aria-expanded", isOpen ? "true" : "false");
      document.body.style.overflow = isOpen ? "hidden" : "";
    }

    toggle.addEventListener("click", () => setOpen(true));
    close?.addEventListener("click", () => setOpen(false));
    backdrop?.addEventListener("click", () => setOpen(false));
    drawer.querySelectorAll("a").forEach((link) => {
      link.addEventListener("click", () => setOpen(false));
    });
  }

  function applyCmsPayload(cms) {
    if (!cms || typeof cms !== "object") return false;
    if (cms.profile && typeof cms.profile === "object") {
      data.profile = {
        ...data.profile,
        ...cms.profile,
        links: { ...data.profile.links, ...(cms.profile.links || {}) }
      };
    }
    if (Array.isArray(cms.experience) && cms.experience.length) {
      data.experience = cms.experience;
    }
    if (Array.isArray(cms.projects) && cms.projects.length) {
      data.projects = cms.projects;
    }

    // Keep verified hero counters synced when owner updates experience/projects
    const expNum = parseFloat(data.profile.experienceYears);
    if (!isNaN(expNum) && data.verifiedMetrics[0]) {
      data.verifiedMetrics[0].value = expNum;
      if (data.experience[0]?.company) {
        data.verifiedMetrics[0].detail =
          data.experience.length > 1
            ? `${data.experience.length} Organizations`
            : data.experience[0].company;
      }
    }
    if (data.verifiedMetrics[1]) {
      data.verifiedMetrics[1].value = data.projects.length;
    }
    return true;
  }

  function renderDynamicSections(animateNewCounters) {
    bindProfileAndLinks();
    renderHeroMetrics();
    renderAboutSection();
    renderExperienceTimeline();
    renderProjects();
    renderDeliverables();
    renderSkillsDashboard();
    renderMethodologies();
    renderCredentials();
    renderDynamicContactAndNavLinks();
    refreshIcons();

    if (window.PortfolioAnimations) {
      window.PortfolioAnimations.initRevealObserver();
      window.PortfolioAnimations.initDesktopEffects();
      if (animateNewCounters) {
        window.PortfolioAnimations.animateCounters();
      }
    }
  }

  async function syncLiveCms() {
    const endpoint = (data.enquiryConfig?.appsScriptUrl || "").trim();
    if (!endpoint) return;
    try {
      const res = await fetch(`${endpoint}?action=public_data&t=${Date.now()}`, {
        method: "GET",
        mode: "cors"
      });
      if (!res.ok) return;
      const json = await res.json();
      if (json && json.ok && json.cms) {
        try {
          localStorage.setItem("portfolio_cms_cache", JSON.stringify(json.cms));
        } catch {
          // Ignore cache write errors
        }
        if (applyCmsPayload(json.cms)) {
          renderDynamicSections(false);
        }
      }
    } catch {
      // Keep baseline static/cached portfolio if offline
    }
  }

  function boot() {
    try {
      const cached = localStorage.getItem("portfolio_cms_cache");
      if (cached) applyCmsPayload(JSON.parse(cached));
    } catch {
      // Ignore invalid cache
    }

    renderDynamicSections(true);
    setupModalCloseHandlers();
    setupMobileDrawer();

    if (window.PortfolioAnimations) {
      window.PortfolioAnimations.initPreloader();
      window.PortfolioAnimations.initParticles();
      window.PortfolioAnimations.initRoleTypewriter();
      window.PortfolioAnimations.initScrollEffects();
    }

    syncLiveCms();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", boot);
  } else {
    boot();
  }
})();
