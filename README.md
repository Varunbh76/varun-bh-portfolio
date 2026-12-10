# Varun B H — Junior Business Analyst Portfolio

An animated, responsive personal portfolio website built with pure HTML5, CSS3, ES6 JavaScript, Lucide Icons, and Google Apps Script + Google Sheets for zero-cost visitor enquiry storage.

## Project Structure

```text
varun-bh-portfolio/
├── index.html                  # Main responsive portfolio page (9 sections + modals)
├── css/
│   └── styles.css              # Dark navy/obsidian glassmorphism, animations & responsive styles
├── js/
│   ├── portfolio-data.js       # Single dynamic source of truth for all profile data & links
│   ├── animations.js           # Particle canvas, typewriter, counters, scroll reveal & 3D tilt
│   ├── app.js                  # Dynamic DOM renderer, filters & interactive modals
│   └── form.js                 # 11-field visitor enquiry validation & Apps Script integration
├── gas/
│   └── Code.gs                 # Google Apps Script backend for private Google Sheets storage
├── assets/
│   └── Varun_BH_Resume.pdf     # Downloadable resume PDF (drop profile.jpg here too)
├── DEPLOYMENT_GUIDE.md         # Step-by-step Google Sheets & GitHub Pages deployment guide
└── README.md
```

## Key Features
- **100% Dynamic Data & Links:** Edit `js/portfolio-data.js` to update profile info, links (`mailto:`, `tel:`, LinkedIn, GitHub, Resume PDF), experience, projects, deliverables, skills, methodologies, and credentials.
- **Interactive Project Case Studies:** Click any project (`i-Vidyalaya RMS`, `VMS`, `Nithya Pooja Management System`) to inspect business problems, objectives, conceptual workflow diagrams, and BA responsibilities.
- **12 BA Deliverable Blueprints:** Interactive cards for BRD, FRD, SRS, Use Case Diagrams, Workflow Diagrams, UML Diagrams, Wireframes, RTM, User Stories, Acceptance Criteria, Test Scenarios, and UAT Documentation.
- **Free Visitor Enquiry Pipeline:** Validates all 11 fields, blocks spam/duplicates, and appends rows securely to a private Google Sheet exportable to Excel (`.xlsx` / `.csv`).
- **Accessibility & Performance:** Respects `prefers-reduced-motion`, disables desktop-only mouse glow/tilt on touch devices, and runs cleanly on desktop, tablet, Android, and iPhone.

See [`DEPLOYMENT_GUIDE.md`](./DEPLOYMENT_GUIDE.md) for setup and publishing instructions.
