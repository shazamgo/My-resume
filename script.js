document.addEventListener("DOMContentLoaded", () => {
  const root = document.documentElement;
  const themeToggle = document.getElementById("theme-toggle");
  const mobileToggle = document.getElementById("mobile-menu-toggle");
  const mobileDrawer = document.getElementById("mobile-drawer");
  const printBtn = document.getElementById("print-btn");
  const yearEl = document.getElementById("year");
  const toastEl = document.getElementById("toast");

  if (yearEl) {
    yearEl.textContent = new Date().getFullYear();
  }

  // Theme persistence
  const savedTheme = localStorage.getItem("resume-theme");
  if (savedTheme === "light" || savedTheme === "dark") {
    root.setAttribute("data-theme", savedTheme);
  }

  if (themeToggle) {
    themeToggle.addEventListener("click", () => {
      const current = root.getAttribute("data-theme") === "light" ? "light" : "dark";
      const next = current === "dark" ? "light" : "dark";
      root.setAttribute("data-theme", next);
      localStorage.setItem("resume-theme", next);
    });
  }

  // Mobile menu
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

  // Print view
  if (printBtn) {
    printBtn.addEventListener("click", () => window.print());
  }

  // Toast helper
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

  // Copy-to-clipboard buttons
  document.querySelectorAll("[data-copy]").forEach((btn) => {
    btn.addEventListener("click", async () => {
      const value = btn.getAttribute("data-copy");
      if (!value) return;
      try {
        await navigator.clipboard.writeText(value);
        showToast(`Copied: ${value}`);
      } catch {
        showToast(`Value: ${value}`);
      }
    });
  });

  // Skills filter and live search
  const filterPills = document.querySelectorAll(".filter-pill");
  const skillCards = document.querySelectorAll(".skill-card");
  const skillSearch = document.getElementById("skill-search");
  const skillsEmpty = document.getElementById("skills-empty");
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
        const isTagMatch = query !== "" && tagText.includes(query);
        tag.classList.toggle("is-match", isTagMatch);
        if (isTagMatch) {
          textMatches = true;
        }
      });

      const show = groupMatches && textMatches;
      card.hidden = !show;
      if (show) visibleCount += 1;
    });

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

  // Project tabs
  const tabBtns = document.querySelectorAll(".tab-btn");
  const tabPanels = {
    highlights: document.getElementById("tab-highlights"),
    summary: document.getElementById("tab-summary"),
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

  // Active nav highlight & reveal on scroll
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
