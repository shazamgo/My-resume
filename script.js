document.addEventListener("DOMContentLoaded", () => {
  const root = document.documentElement;
  const themeToggle = document.getElementById("theme-toggle");
  const mobileToggle = document.getElementById("mobile-menu-toggle");
  const mobileDrawer = document.getElementById("mobile-drawer");
  const printBtn = document.getElementById("print-btn");
  const vcardBtn = document.getElementById("download-vcard-btn");
  const yearEl = document.getElementById("year");
  const toastEl = document.getElementById("toast");
  const progressBar = document.getElementById("scroll-progress-bar");

  if (yearEl) {
    yearEl.textContent = new Date().getFullYear();
  }

  // Scroll Progress Bar
  function updateScrollProgress() {
    if (!progressBar) return;
    const scrollTop = window.scrollY;
    const docHeight = document.documentElement.scrollHeight - window.innerHeight;
    const pct = docHeight > 0 ? Math.min(100, (scrollTop / docHeight) * 100) : 0;
    progressBar.style.width = `${pct}%`;
  }
  window.addEventListener("scroll", updateScrollProgress, { passive: true });
  updateScrollProgress();

  // Theme Persistence
  const savedTheme = localStorage.getItem("resume-theme");
  if (savedTheme === "light" || savedTheme === "dark") {
    root.setAttribute("data-theme", savedTheme);
  }

  function toggleTheme() {
    const current = root.getAttribute("data-theme") === "light" ? "light" : "dark";
    const next = current === "dark" ? "light" : "dark";
    root.setAttribute("data-theme", next);
    localStorage.setItem("resume-theme", next);
    showToast(`Switched to ${next} theme`);
  }

  if (themeToggle) {
    themeToggle.addEventListener("click", toggleTheme);
  }

  // Mobile Menu
  if (mobileToggle && mobileDrawer) {
    mobileToggle.addEventListener("click", () => {
      const expanded = mobileToggle.getAttribute("aria-expanded") === "true";
      mobileToggle.setAttribute("aria-expanded", String(!expanded));
      mobileDrawer.hidden = expanded;
    });

    mobileDrawer.querySelectorAll("a").forEach((link) => {
      link.addEventListener("click", () => {
        mobileToggle.setAttribute("aria-expanded", "false");
        mobileDrawer.hidden = true;
      });
    });
  }

  // Toast
  let toastTimer;
  function showToast(message) {
    if (!toastEl) return;
    toastEl.textContent = message;
    toastEl.hidden = false;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      toastEl.hidden = true;
    }, 2400);
  }

  // Copy Helper
  async function copyValue(value) {
    if (!value) return;
    try {
      await navigator.clipboard.writeText(value);
      showToast(`Copied: ${value}`);
    } catch {
      showToast(`Value: ${value}`);
    }
  }

  document.querySelectorAll("[data-copy]").forEach((btn) => {
    btn.addEventListener("click", () => copyValue(btn.getAttribute("data-copy")));
  });

  // vCard Generator
  function downloadVCard() {
    const vcard = [
      "BEGIN:VCARD",
      "VERSION:3.0",
      "N:K V;Shashank;;;",
      "FN:Shashank K V",
      "ORG:Tata Consultancy Services (TCS)",
      "TITLE:Application Support Engineer | Production Support Engineer",
      "TEL;TYPE=CELL:+919902269678",
      "EMAIL;TYPE=INTERNET:Shashankgowda7214@gmail.com",
      "NOTE:3.8 years experience in Linux, Oracle WebLogic, PL/SQL, Shell Scripting, ServiceNow, Dynatrace, Splunk, JARVIS.",
      "END:VCARD",
    ].join("\r\n");

    const blob = new Blob([vcard], { type: "text/vcard;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = "Shashank_KV.vcf";
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
    showToast("Downloaded Shashank_KV.vcf");
  }

  if (vcardBtn) {
    vcardBtn.addEventListener("click", downloadVCard);
  }

  if (printBtn) {
    printBtn.addEventListener("click", () => window.print());
  }

  // Interactive Architecture Layer Explorer
  const archLayers = {
    observability: {
      tag: "MONITORING & LOGGING",
      title: "Proactive Application Observability",
      desc: "Real-time application monitoring, log analysis, performance diagnostics, and alert management using Dynatrace, Splunk, and JARVIS across 24x7 BT production systems.",
      chips: ["Dynatrace", "Splunk", "JARVIS", "Log Analysis", "Alert Management"],
    },
    middleware: {
      tag: "MIDDLEWARE & SECURITY",
      title: "WebLogic Administration & SSL/TLS",
      desc: "WebLogic server administration, JAR file deployments, application configuration, SSL/TLS certificate management, WebLogic keystores, and connectivity troubleshooting.",
      chips: ["WebLogic", "JARVIS", "JAR Deployment", "SSL/TLS", "Keystores"],
    },
    os: {
      tag: "OPERATING SYSTEMS & SCRIPTING",
      title: "Linux Ops, Migration & Automation",
      desc: "Linux, Oracle Linux, and Unix server administration, Oracle Linux migration execution, shell scripting, script execution, and process automation.",
      chips: ["Linux", "Oracle Linux", "Unix", "Shell Scripting", "Process Automation"],
    },
    database: {
      tag: "DATABASE & ITSM OPERATIONS",
      title: "PL/SQL Validation & ServiceNow SLA",
      desc: "Oracle Database PL/SQL & SQL query analysis for backend troubleshooting alongside ServiceNow incident, problem, change management, and SLA monitoring.",
      chips: ["Oracle Database", "PL/SQL", "ServiceNow", "SLA Monitoring", "RCA"],
    },
  };

  const archNodes = document.querySelectorAll(".arch-node");
  const inspectorTag = document.getElementById("inspector-tag");
  const inspectorTitle = document.getElementById("inspector-title");
  const inspectorDesc = document.getElementById("inspector-desc");
  const inspectorChips = document.getElementById("inspector-chips");

  archNodes.forEach((node) => {
    node.addEventListener("click", () => {
      const key = node.getAttribute("data-layer");
      const data = archLayers[key];
      if (!data) return;

      archNodes.forEach((n) => {
        const active = n === node;
        n.classList.toggle("is-active", active);
        n.setAttribute("aria-selected", String(active));
      });

      if (inspectorTag) inspectorTag.textContent = data.tag;
      if (inspectorTitle) inspectorTitle.textContent = data.title;
      if (inspectorDesc) inspectorDesc.textContent = data.desc;
      if (inspectorChips) {
        inspectorChips.innerHTML = "";
        data.chips.forEach((label) => {
          const span = document.createElement("span");
          span.className = "chip";
          span.textContent = label;
          inspectorChips.appendChild(span);
        });
      }
    });
  });

  // Skills Filtering & Search
  const filterPills = document.querySelectorAll(".filter-pill");
  const skillCards = document.querySelectorAll(".skill-card");
  const skillSearch = document.getElementById("skill-search");
  const skillsEmpty = document.getElementById("skills-empty");
  const skillsCounter = document.getElementById("skills-counter");
  const resetSkillsBtn = document.getElementById("reset-skills-btn");
  let activeGroup = "all";

  function applySkillFilters() {
    const query = (skillSearch ? skillSearch.value : "").trim().toLowerCase();
    let visibleCount = 0;

    skillCards.forEach((card) => {
      const group = card.getAttribute("data-group") || "";
      const groupMatches = activeGroup === "all" || group === activeGroup;
      const tags = card.querySelectorAll(".tag");
      const heading = (card.querySelector("h3")?.textContent || "").toLowerCase();

      let textMatches = query === "" || heading.includes(query);

      tags.forEach((tag) => {
        const tagText = (tag.textContent || "").toLowerCase();
        const isMatch = query !== "" && tagText.includes(query);
        tag.classList.toggle("is-match", isMatch);
        if (isMatch) textMatches = true;
      });

      const show = groupMatches && textMatches;
      card.hidden = !show;
      if (show) visibleCount += 1;
    });

    if (skillsCounter) {
      skillsCounter.textContent = `${visibleCount} / ${skillCards.length} domains`;
    }
    if (skillsEmpty) {
      skillsEmpty.hidden = visibleCount > 0;
    }
  }

  filterPills.forEach((pill) => {
    pill.addEventListener("click", () => {
      filterPills.forEach((p) => p.classList.remove("is-active"));
      pill.classList.add("is-active");
      activeGroup = pill.getAttribute("data-filter") || "all";
      applySkillFilters();
    });
  });

  if (skillSearch) {
    skillSearch.addEventListener("input", applySkillFilters);
  }

  if (resetSkillsBtn) {
    resetSkillsBtn.addEventListener("click", () => {
      activeGroup = "all";
      if (skillSearch) skillSearch.value = "";
      filterPills.forEach((p) => p.classList.toggle("is-active", p.getAttribute("data-filter") === "all"));
      applySkillFilters();
    });
  }

  // Project Tabs
  const tabBtns = document.querySelectorAll(".tab-btn");
  const tabPanels = {
    highlights: document.getElementById("tab-highlights"),
    summary: document.getElementById("tab-summary"),
    workflow: document.getElementById("tab-workflow"),
  };

  tabBtns.forEach((btn) => {
    btn.addEventListener("click", () => {
      const target = btn.getAttribute("data-tab");
      tabBtns.forEach((b) => {
        const active = b === btn;
        b.classList.toggle("is-active", active);
        b.setAttribute("aria-selected", String(active));
      });
      Object.entries(tabPanels).forEach(([key, panel]) => {
        if (!panel) return;
        const active = key === target;
        panel.hidden = !active;
        panel.classList.toggle("is-active", active);
      });
    });
  });

  // Command Palette
  const paletteBackdrop = document.getElementById("palette-backdrop");
  const openPaletteBtn = document.getElementById("open-palette-btn");
  const closePaletteBtn = document.getElementById("close-palette-btn");
  const paletteSearch = document.getElementById("palette-search");
  const paletteItems = document.querySelectorAll("#palette-list li");

  function openPalette() {
    if (!paletteBackdrop) return;
    paletteBackdrop.hidden = false;
    if (paletteSearch) {
      paletteSearch.value = "";
      filterPalette("");
      paletteSearch.focus();
    }
  }

  function closePalette() {
    if (!paletteBackdrop) return;
    paletteBackdrop.hidden = true;
  }

  function filterPalette(query) {
    const q = query.trim().toLowerCase();
    paletteItems.forEach((li) => {
      const text = (li.textContent || "").toLowerCase();
      li.hidden = q !== "" && !text.includes(q);
    });
  }

  if (openPaletteBtn) openPaletteBtn.addEventListener("click", openPalette);
  if (closePaletteBtn) closePaletteBtn.addEventListener("click", closePalette);
  if (paletteBackdrop) {
    paletteBackdrop.addEventListener("click", (e) => {
      if (e.target === paletteBackdrop) closePalette();
    });
  }
  if (paletteSearch) {
    paletteSearch.addEventListener("input", () => filterPalette(paletteSearch.value));
  }

  document.querySelectorAll("#palette-list button").forEach((btn) => {
    btn.addEventListener("click", () => {
      const action = btn.getAttribute("data-action") || "";
      closePalette();
      if (action.startsWith("nav:")) {
        const target = document.querySelector(action.slice(4));
        if (target) target.scrollIntoView({ behavior: "smooth" });
      } else if (action.startsWith("copy:")) {
        copyValue(action.slice(5));
      } else if (action === "theme") {
        toggleTheme();
      } else if (action === "vcard") {
        downloadVCard();
      } else if (action === "print") {
        window.print();
      }
    });
  });

  document.addEventListener("keydown", (e) => {
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
      e.preventDefault();
      if (paletteBackdrop?.hidden) openPalette();
      else closePalette();
    } else if (e.key === "Escape" && paletteBackdrop && !paletteBackdrop.hidden) {
      closePalette();
    }
  });

  // Active Navigation & Reveal Observer
  const sections = document.querySelectorAll("main section[id]");
  const navLinks = document.querySelectorAll(".desktop-nav .nav-link");

  const sectionObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          const id = entry.target.getAttribute("id");
          navLinks.forEach((link) => {
            link.classList.toggle("is-active", link.getAttribute("href") === `#${id}`);
          });
        }
      });
    },
    { rootMargin: "-35% 0px -55% 0px" }
  );

  sections.forEach((sec) => sectionObserver.observe(sec));

  const revealEls = document.querySelectorAll(".reveal");
  const revealObserver = new IntersectionObserver(
    (entries, obs) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          obs.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.08 }
  );

  revealEls.forEach((el) => revealObserver.observe(el));
});
