/**
 * ============================================================================
 * DYNAMIC PORTFOLIO CONFIGURATION & DATA SOURCE
 * ============================================================================
 * Edit this single file to update ALL text, links, projects, skills,
 * certifications, resume download path, profile photo, and backend URL.
 * Every link and applicable field across the website reads from this object.
 */

window.PORTFOLIO_DATA = {
  // --------------------------------------------------------------------------
  // 1. GOOGLE APPS SCRIPT BACKEND CONFIGURATION (FREE GOOGLE SHEETS STORAGE)
  // --------------------------------------------------------------------------
  enquiryConfig: {
    // Deployed Google Apps Script Web App URL (Version 3: Enquiries + Owner Auth + Live CMS):
    appsScriptUrl: "https://script.google.com/macros/s/AKfycbwSl8JyA612zzBGoON2IpjkhchY7eDjdLOMQUEmOHdJAVRiHFZ3fhtZcIV5sDKPFJsk4A/exec",
    demoFallbackEnabled: false,
    duplicateCooldownMs: 120000 // 2-minute duplicate submission guard
  },

  // --------------------------------------------------------------------------
  // 2. PERSONAL PROFILE & DYNAMIC LINKS
  // --------------------------------------------------------------------------
  profile: {
    firstName: "Varun",
    lastName: "B H",
    fullName: "Varun B H",
    monogram: "VB",
    title: "Junior Business Analyst",
    heroHeadlineRole: "Translating Business Needs into Structured Digital Solutions",
    rotatingRoles: [
      "Requirement Engineering • BRD, FRD & SRS",
      "Process Mapping • Flowcharts & UML Diagrams",
      "SQL Data Analysis • Validation & Reporting",
      "Agile Scrum • UAT & Defect Tracking",
      "Wireframing • Figma, Balsamiq & Visily"
    ],
    introduction:
      "Motivated and detail-oriented Junior Business Analyst with 1.2 years of hands-on experience in requirement gathering, process documentation, SQL querying, data analysis, and supporting cross-functional teams in delivering technology solutions.",
    extendedSummary:
      "Strong understanding of SDLC, Agile/Scrum methodologies, and ability to translate business needs into functional specifications. Eager to contribute analytical, problem-solving, and communication skills to support organizational growth.",
    location: "Bengaluru, India",
    availability: "Immediate",
    languages: ["English", "Kannada"],
    experienceYears: "1.2",
    experienceLabel: "Years BA Experience",
    // Save your headshot as assets/profile.jpg and set photoUrl: "assets/profile.jpg"
    // When empty, displays the animated monogram avatar with zero 404 requests.
    photoUrl: "",
    photoAlt: "Varun B H - Junior Business Analyst",
    // Dynamic Contact & Social Links (set any optional link to "" to hide it automatically)
    links: {
      email: "varunbh89@gmail.com",
      phone: "+91 9019649027",
      phoneRaw: "+919019649027",
      linkedin: "https://www.linkedin.com/in/varun-bh",
      github: "", // Optional: add your GitHub profile URL if desired
      resumePdf: "assets/Varun_BH_Resume.pdf",
      resumeFilename: "Varun_BH_Business_Analyst_Resume.pdf"
    }
  },

  // --------------------------------------------------------------------------
  // 3. VERIFIED METRICS (STRICTLY FROM UPLOADED RESUME)
  // --------------------------------------------------------------------------
  verifiedMetrics: [
    {
      value: 1.2,
      decimals: 1,
      suffix: " Yrs",
      label: "Hands-on BA Experience",
      detail: "VAPS Technosoft Pvt. Ltd."
    },
    {
      value: 3,
      decimals: 0,
      suffix: "",
      label: "Enterprise & Operational Systems",
      detail: "ERP, Task Management & Support"
    },
    {
      value: 3,
      decimals: 0,
      suffix: "",
      label: "Verified Certifications",
      detail: "Entry Level BA, SQL & Python"
    },
    {
      value: 7.0,
      decimals: 1,
      suffix: " CGPA",
      label: "B.E. Academic Score",
      detail: "VTU • Class of 2024"
    }
  ],

  // --------------------------------------------------------------------------
  // 4. ABOUT ME PILLARS
  // --------------------------------------------------------------------------
  aboutPillars: [
    {
      icon: "file-text",
      title: "Structured Documentation",
      description:
        "Authoring unambiguous BRDs, FRDs, SRS documents, and user stories in JIRA & Confluence to reduce requirement-related change requests."
    },
    {
      icon: "git-branch",
      title: "Process & Workflow Mapping",
      description:
        "Translating stakeholder workflows into flowcharts, UML diagrams, and role-based access maps across web and mobile applications."
    },
    {
      icon: "database",
      title: "SQL Validation & Insights",
      description:
        "Writing SQL queries (SELECT, JOIN, GROUP BY, aggregations) to extract, validate datasets, and produce actionable reporting insights."
    },
    {
      icon: "check-circle-2",
      title: "UAT & Agile Collaboration",
      description:
        "Bridging business stakeholders, developers, and QA teams through sprint ceremonies, gap analysis, UAT planning, and defect tracking."
    }
  ],

  // --------------------------------------------------------------------------
  // 5. PROFESSIONAL EXPERIENCE TIMELINE
  // --------------------------------------------------------------------------
  experience: [
    {
      id: "vaps-technosoft",
      company: "VAPS Technosoft Pvt. Ltd.",
      location: "Bengaluru",
      designation: "Junior Business Analyst",
      duration: "Jun 2025 – Present",
      tenureBadge: "1.2 Yrs • Current Role",
      projectsLabel: "i-Vidyalaya ERP • VMS • Nithya Pooja Management System",
      summary:
        "Partnering with internal and external stakeholders to elicit business requirements, author functional specifications, design UI/UX wireframes, validate data using SQL, and coordinate Agile delivery and UAT cycles across web and mobile platforms.",
      responsibilities: [
        "Collaborated with stakeholders to gather, analyze, and document business requirements for web & mobile applications.",
        "Prepared BRDs, FRDs, process flow diagrams, and user stories using JIRA & Confluence.",
        "Assisted development and QA teams in understanding requirements and resolving functional queries.",
        "Performed gap analysis and participated in UAT planning & defect tracking.",
        "Used SQL queries to extract, validate datasets, and produce insights for reports.",
        "Created wireframes and mock-ups for new features and UI/UX improvements.",
        "Supported Agile ceremonies including sprint planning, daily stand-ups, and retrospectives."
      ],
      contributions: [
        "Reduced requirement-related change requests through clear, structured documentation.",
        "Improved asset & resource tracking accuracy, internal task transparency, and operational monitoring across three core systems."
      ]
    }
  ],

  // --------------------------------------------------------------------------
  // 6. PROJECTS PORTFOLIO (FROM RESUME — NON-CONFIDENTIAL OVERVIEW)
  // --------------------------------------------------------------------------
  projects: [
    {
      id: "ividyalaya-rms",
      code: "ERP-01",
      category: "Education ERP",
      title: "i-Vidyalaya Resource Management System",
      organization: "VAPS Technosoft (i-Vidyalaya AI-VAPS ERP)",
      overview:
        "End-to-end requirement gathering and functional workflow specification for the Resource Management module within the i-Vidyalaya (AI-VAPS) Education ERP platform.",
      businessProblem:
        "Educational institutions experienced manual errors, fragmented tracking, and operational delays when managing physical inventory, stock levels, resource approvals, and asset consumption across departments.",
      businessObjectives: [
        "Standardize resource allocation and approval workflows across institutional departments.",
        "Enable real-time visibility into stock tracking, asset lifecycle, and consumption reporting.",
        "Minimize manual entry errors and reduce operational bottlenecks."
      ],
      responsibilities: [
        "Collaborated with school administrators, inventory managers, and finance teams to capture operational needs and translate them into functional requirements.",
        "Prepared BRD, SRS, FRD, user stories, and process flow diagrams covering resource allocation, stock tracking, approvals, asset lifecycle, and consumption reporting.",
        "Coordinated closely with the development team for requirement clarifications.",
        "Participated actively in UAT execution, defect reporting, and resolution tracking."
      ],
      functionalScope: [
        "Resource Allocation & Request Workflows",
        "Multi-Level Approval Routing",
        "Stock Tracking & Inventory Ledger",
        "Asset Lifecycle Management",
        "Consumption & Utilization Reporting"
      ],
      toolsAndMethods: [
        "BRD / FRD / SRS",
        "User Stories",
        "Process Flow Diagrams",
        "JIRA & Confluence",
        "UAT & Defect Tracking"
      ],
      outcome:
        "Improved accuracy and transparency in asset & resource utilization, reducing manual errors and operational delays.",
      workflowSteps: [
        { label: "Request Initiation", role: "School Admin" },
        { label: "Stock & Budget Check", role: "Inventory / Finance" },
        { label: "Approval Routing", role: "Approving Authority" },
        { label: "Asset Allocation & Lifecycle", role: "Resource Module" },
        { label: "Consumption Report", role: "ERP Dashboard" }
      ]
    },
    {
      id: "vms-internal",
      code: "OPS-02",
      category: "Internal Operations",
      title: "VMS – VAPS Management Software",
      organization: "VAPS Technosoft (Internal Task & Process System)",
      overview:
        "Business process mapping and functional documentation for an internal company management system built to orchestrate end-to-end organizational tasks and departmental operations.",
      businessProblem:
        "Cross-departmental task coordination relied on scattered follow-ups, creating visibility gaps in task ownership, approval stages, daily progress logs, and project tracking.",
      businessObjectives: [
        "Centralize task creation, assignment, approval workflows, and completion logs.",
        "Automate operational reporting to improve cross-team accountability.",
        "Reduce follow-up delays across internal departments."
      ],
      responsibilities: [
        "Gathered requirements and mapped end-to-end business processes for task creation, assignment, approval workflow, tracking, and completion logs.",
        "Prepared BRD, SRS, FRD, and workflow diagrams documenting internal operational processes across departments.",
        "Supported modules for daily task logs, automated reporting, project tracking, and inter-team communication.",
        "Participated in sprint ceremonies, UAT testing, and coordinated with development & QA teams to resolve defects."
      ],
      functionalScope: [
        "Task Creation & Assignment Engine",
        "Departmental Approval Workflows",
        "Daily Task Logs & Completion Audit",
        "Project Tracking & Inter-Team Communication",
        "Automated Operational Reporting"
      ],
      toolsAndMethods: [
        "BRD / SRS / FRD",
        "Workflow Diagrams",
        "Agile Scrum Ceremonies",
        "UAT & QA Coordination",
        "JIRA & MS Excel"
      ],
      outcome:
        "Improved organizational transparency and reduced task follow-up delays by optimizing workflow automation.",
      workflowSteps: [
        { label: "Task Creation", role: "Department Lead" },
        { label: "Assignment & SLA", role: "Team Member" },
        { label: "Daily Task Log", role: "Execution Tracking" },
        { label: "Approval & Verification", role: "Reviewer" },
        { label: "Automated Report", role: "Management View" }
      ]
    },
    {
      id: "nithya-pooja",
      code: "ENT-03",
      category: "Support & Monitoring",
      title: "Nithya Pooja Management System",
      organization: "VAPS Technosoft (Digital Temple Revival & Support)",
      overview:
        "Functional specification and role-based workflow design for a Digital Temple Revival & Support System automating daily pooja scheduling, sponsor management, and operational monitoring.",
      businessProblem:
        "Manual coordination among diverse stakeholders (Admins, CCO, DCO, Committee Members, Pujaris, and Sponsors) created challenges in batch scheduling, sponsor allocation, escalation tracking, and transparent reporting.",
      businessObjectives: [
        "Digitize and automate daily pooja activities and temple operational workflows.",
        "Establish clear role-based access permissions and transaction flows across multiple user tiers.",
        "Provide real-time operational dashboards, escalation handling, and daily pooja reporting."
      ],
      responsibilities: [
        "Gathered requirements from stakeholders including Admin, CCO, DCO, Committee Members, Pujari, and Sponsors to translate real-time challenges into functional specifications.",
        "Documented BRD, SRS, FRD, system workflow diagrams, role-based access permissions, transaction flow, and reporting structures.",
        "Supported module enhancements including Master Setup, Temple Onboarding, Batch Creation, Sponsor Allocation, Daily Pooja Reporting, Escalation Handling, and Operational Dashboards.",
        "Participated in UAT execution and defect validation to improve functionality accuracy and usability."
      ],
      functionalScope: [
        "Master Setup & Temple Onboarding",
        "Role-Based Access Control (Admin/CCO/DCO/Pujari/Sponsor)",
        "Batch Creation & Sponsor Allocation",
        "Daily Pooja Reporting & Transaction Flow",
        "Escalation Handling & Operational Dashboards"
      ],
      toolsAndMethods: [
        "BRD / SRS / FRD",
        "RBAC Matrix & Transaction Flows",
        "System Workflow Diagrams",
        "UAT Execution & Validation",
        "Stakeholder Elicitation"
      ],
      outcome:
        "Improved transparency, accountability, and monitoring through automated reporting and digital tracking of temple activities.",
      workflowSteps: [
        { label: "Master & Onboarding", role: "Admin / CCO / DCO" },
        { label: "Batch & Sponsor Allocation", role: "Committee" },
        { label: "Daily Pooja Execution", role: "Pujari" },
        { label: "Activity & Escalation Log", role: "Monitoring Engine" },
        { label: "Operational Dashboard", role: "Audit & Sponsors" }
      ]
    }
  ],

  // --------------------------------------------------------------------------
  // 7. BUSINESS ANALYST DELIVERABLES (12 REQUESTED ARTIFACTS)
  // --------------------------------------------------------------------------
  deliverables: [
    {
      id: "brd",
      short: "BRD",
      name: "Business Requirements Document",
      icon: "briefcase",
      summary: "Captures high-level business goals, stakeholder needs, project scope, and expected operational outcomes.",
      blueprint: [
        "Executive Summary & Business Problem Statement",
        "Stakeholder Matrix & Business Objectives",
        "In-Scope / Out-of-Scope Boundaries",
        "High-Level Business Rules & Constraints",
        "Success Criteria & Sign-off Protocol"
      ]
    },
    {
      id: "frd",
      short: "FRD",
      name: "Functional Requirements Document",
      icon: "layers",
      summary: "Translates business needs into detailed system behaviors, field validations, role permissions, and module logic.",
      blueprint: [
        "Module-by-Module Functional Specifications",
        "Screen Elements, Field Validations & Error States",
        "Role-Based Access & Permission Rules",
        "Input / Processing / Output Logic",
        "Integration & Reporting Specifications"
      ]
    },
    {
      id: "srs",
      short: "SRS",
      name: "Software Requirements Specification",
      icon: "file-code-2",
      summary: "Comprehensive specification combining functional capabilities, non-functional requirements, and system constraints.",
      blueprint: [
        "System Architecture & Interface Overview",
        "Functional Requirements Catalog (FR-IDs)",
        "Non-Functional Standards (Usability, Security, Performance)",
        "Data Flow & External Dependency Definitions",
        "Verification & Acceptance Alignment"
      ]
    },
    {
      id: "use-cases",
      short: "UCD",
      name: "Use Case Diagrams",
      icon: "users",
      summary: "Visualizes actors, system boundaries, and goal-oriented interactions across primary and alternate flows.",
      blueprint: [
        "Primary & Secondary Actor Identification",
        "Include / Extend Relationship Mapping",
        "Preconditions & Postconditions",
        "Main Success Scenario & Exception Flows",
        "Role-Specific Boundary Clarity"
      ]
    },
    {
      id: "workflows",
      short: "WFD",
      name: "Workflow Diagrams",
      icon: "git-merge",
      summary: "Maps end-to-end operational steps, decision gateways, approval loops, and cross-team handoffs.",
      blueprint: [
        "Swimlane Process Mapping by Department",
        "Decision Nodes & Escalation Triggers",
        "Approval & Rejection State Transitions",
        "AS-IS vs. TO-BE Bottleneck Identification",
        "Automated Notification Touchpoints"
      ]
    },
    {
      id: "uml",
      short: "UML",
      name: "UML Diagrams",
      icon: "network",
      summary: "Standardized activity, sequence, and state diagrams aligning business logic with engineering architecture.",
      blueprint: [
        "Activity Diagrams for Multi-Step Operations",
        "Sequence Diagrams for API & Module Handshakes",
        "State Transition Models for Ticket/Asset Lifecycles",
        "Entity Relationship & Object Interaction Clarity",
        "Developer & QA Reference Alignment"
      ]
    },
    {
      id: "wireframes",
      short: "UI/UX",
      name: "Wireframes & Mock-ups",
      icon: "layout-dashboard",
      summary: "Low- and mid-fidelity interface blueprints created in Figma, Balsamiq, and Visily to validate UX early.",
      blueprint: [
        "Information Hierarchy & Navigation Flows",
        "Form Layouts, Filters & Operational Dashboards",
        "Interactive State & Modal Prototypes",
        "Stakeholder Visual Walkthroughs Before Coding",
        "Reduced UI Rework During Development"
      ]
    },
    {
      id: "rtm",
      short: "RTM",
      name: "Requirement Traceability Matrix",
      icon: "table-properties",
      summary: "Tracks every requirement end-to-end from business objective through functional spec, user story, and UAT case.",
      blueprint: [
        "BRD ID -> FRD ID -> User Story Mapping",
        "Associated Test Scenario & UAT Case IDs",
        "Implementation & Verification Status",
        "Change Impact Analysis Coverage",
        "Zero Orphan or Untested Requirements"
      ]
    },
    {
      id: "user-stories",
      short: "STORY",
      name: "User Stories",
      icon: "bookmark-check",
      summary: "Agile backlog items structured from the user's perspective in JIRA to drive sprint planning and estimation.",
      blueprint: [
        "As a [Role], I want [Capability], So that [Value]",
        "INVEST-Compliant Sprint Sizing",
        "UI Wireframe & API Dependency Links",
        "Priority & Sprint Assignment in JIRA",
        "Backlog Refinement Readiness"
      ]
    },
    {
      id: "acceptance-criteria",
      short: "AC",
      name: "Acceptance Criteria",
      icon: "shield-check",
      summary: "Clear, testable Given / When / Then conditions defining the exact boundary of 'Done' for every user story.",
      blueprint: [
        "Given [Context] / When [Action] / Then [Outcome]",
        "Positive, Negative & Boundary Conditions",
        "Validation Messages & Permission Checks",
        "Shared Definition of Done for Dev & QA",
        "Eliminates Ambiguity in Sprint Reviews"
      ]
    },
    {
      id: "test-scenarios",
      short: "TEST",
      name: "Test Case Scenarios",
      icon: "flask-conical",
      summary: "Business-rule-driven functional scenarios covering end-to-end journeys, edge cases, and data accuracy.",
      blueprint: [
        "End-to-End Business Process Scenarios",
        "Role-Based Access & Negative Path Checks",
        "SQL Dataset Verification Checkpoints",
        "Expected vs. Actual Output Matrix",
        "Regression & Smoke Validation Coverage"
      ]
    },
    {
      id: "uat",
      short: "UAT",
      name: "UAT Documentation",
      icon: "clipboard-check",
      summary: "Structured UAT test plans, execution sheets, defect logs, and stakeholder sign-off documentation.",
      blueprint: [
        "UAT Scope, Environment & Test Data Prep",
        "Stakeholder Execution Scripts & Walk-throughs",
        "Defect Severity Logging & Resolution Tracking",
        "Retest Verification & Release Readiness",
        "Formal Business Sign-Off Record"
      ]
    }
  ],

  // --------------------------------------------------------------------------
  // 8. SKILLS & TOOLS DASHBOARD (NO INVENTED PERCENTAGES)
  // --------------------------------------------------------------------------
  skillCategories: [
    {
      category: "Business Analysis",
      icon: "compass",
      accent: "blue",
      items: [
        "Requirement Gathering",
        "Stakeholder Collaboration",
        "Gap Analysis",
        "Functional Query Resolution",
        "Analytical Thinking"
      ],
      appliedIn: ["i-Vidyalaya ERP", "VMS", "Nithya Pooja"]
    },
    {
      category: "Requirement Management",
      icon: "file-spreadsheet",
      accent: "cyan",
      items: [
        "BRD, FRD & SRS Authoring",
        "User Stories & Use Cases",
        "Acceptance Criteria",
        "Requirement Traceability",
        "Change Request Reduction"
      ],
      appliedIn: ["VAPS Technosoft", "All 3 Core Projects"]
    },
    {
      category: "Process Modelling",
      icon: "workflow",
      accent: "violet",
      items: [
        "Flowcharts",
        "UML Diagrams",
        "Workflow Diagrams",
        "Role-Based Access Flows",
        "Transaction Flow Mapping"
      ],
      appliedIn: ["Nithya Pooja", "VMS", "i-Vidyalaya"]
    },
    {
      category: "Documentation",
      icon: "book-open",
      accent: "blue",
      items: [
        "Confluence",
        "MS Office Suite",
        "MS Excel",
        "Functional Specifications",
        "UAT & Defect Reports"
      ],
      appliedIn: ["Web & Mobile Apps", "ERP Modules"]
    },
    {
      category: "Wireframing",
      icon: "pen-tool",
      accent: "cyan",
      items: [
        "Figma",
        "Balsamiq",
        "Visily",
        "Feature Mock-ups",
        "UI/UX Improvement Flows"
      ],
      appliedIn: ["Feature Enhancements", "Dashboards"]
    },
    {
      category: "Project Management",
      icon: "kanban",
      accent: "violet",
      items: [
        "JIRA",
        "UAT Planning",
        "Defect Tracking & Resolution",
        "Cross-Team Coordination",
        "Dev & QA Alignment"
      ],
      appliedIn: ["Sprint Delivery", "VMS & ERP"]
    },
    {
      category: "Database and Reporting",
      icon: "database",
      accent: "blue",
      items: [
        "SQL (SELECT, JOIN)",
        "GROUP BY & Aggregations",
        "Dataset Extraction & Validation",
        "Data Analysis & Insights",
        "Operational Reporting"
      ],
      appliedIn: ["Data Validation", "Operational Dashboards"]
    },
    {
      category: "Agile Methodologies",
      icon: "refresh-cw",
      accent: "cyan",
      items: [
        "Agile Scrum",
        "SDLC",
        "Sprint Planning",
        "Daily Stand-ups",
        "Sprint Retrospectives"
      ],
      appliedIn: ["VAPS Technosoft Agile Teams"]
    }
  ],

  // --------------------------------------------------------------------------
  // 9. METHODOLOGIES & FRAMEWORKS
  // --------------------------------------------------------------------------
  methodologies: [
    {
      name: "Agile Scrum",
      tag: "Iterative Delivery",
      description:
        "Supporting sprint planning, daily stand-ups, backlog refinement, UAT cycles, and retrospectives for rapid iterative releases."
    },
    {
      name: "Waterfall",
      tag: "Sequential Phase Gate",
      description:
        "Structured sequential progression from upfront requirement sign-off through design, build, verification, and deployment."
    },
    {
      name: "SDLC",
      tag: "End-to-End Lifecycle",
      description:
        "Full lifecycle alignment across discovery, BRD/FRD specification, development support, QA testing, UAT, and rollout."
    },
    {
      name: "MoSCoW Prioritization",
      tag: "Scope Governance",
      description:
        "Classifying requirements into Must-Have, Should-Have, Could-Have, and Won't-Have to protect sprint commitments and timelines."
    },
    {
      name: "FURPS",
      tag: "Quality Attributes",
      description:
        "Evaluating Functionality, Usability, Reliability, Performance, and Supportability alongside functional specifications."
    },
    {
      name: "RACI Matrix",
      tag: "Stakeholder Clarity",
      description:
        "Defining Responsible, Accountable, Consulted, and Informed roles across multi-tier stakeholders and operational teams."
    },
    {
      name: "Requirement Traceability",
      tag: "Audit & Coverage",
      description:
        "Linking business needs to functional specs, user stories, and UAT cases so every delivered feature maps to verified intent."
    }
  ],

  // --------------------------------------------------------------------------
  // 10. CERTIFICATIONS & EDUCATION (FROM UPLOADED RESUME)
  // --------------------------------------------------------------------------
  education: [
    {
      degree: "Bachelor of Engineering (B.E.)",
      institution: "Sri Krishna Institute of Technology (VTU)",
      score: "7.0 CGPA",
      year: "Passing Year: 2024"
    }
  ],

  certifications: [
    {
      title: "Business Analysis – Entry Level BA",
      category: "Domain Certification",
      description: "Foundational mastery in requirement elicitation, documentation standards, and BA lifecycle practices."
    },
    {
      title: "SQL",
      category: "Data & Querying",
      description: "Relational querying, joins, grouping, aggregations, and dataset validation for business reporting."
    },
    {
      title: "Python",
      category: "Technical Foundations",
      description: "Core programming logic and analytical scripting capability supporting data understanding."
    }
  ],

  // --------------------------------------------------------------------------
  // 11. VISITOR ENQUIRY FORM DROPDOWNS
  // --------------------------------------------------------------------------
  formOptions: {
    industries: [
      "Information Technology / SaaS",
      "Education / EdTech",
      "Enterprise Software / ERP",
      "FinTech / Banking & Financial Services",
      "Healthcare / Life Sciences",
      "E-Commerce / Retail",
      "Consulting / Staffing & Recruitment",
      "Manufacturing / Supply Chain",
      "Non-Profit / Cultural & Public Sector",
      "Other"
    ],
    purposes: [
      "Job Opportunity",
      "Recruitment",
      "Business Collaboration",
      "Freelance Opportunity",
      "Consulting",
      "Professional Networking",
      "Other"
    ]
  }
};
