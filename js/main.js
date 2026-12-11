/**
 * ============================================================================
 * Main Virtual Labs Shell Controller
 * Handles Navigation, Hamburger Sidebar, Breadcrumbs, Feedback, & Bootstrapping
 * ============================================================================
 */
(function (global) {
  "use strict";

  const SECTION_META = {
    aim: "Aim",
    theory: "Theory",
    pretest: "Pretest",
    procedure: "Procedure",
    simulation: "Simulation",
    posttest: "Posttest",
    references: "References",
    feedback: "Feedback"
  };

  function setupHamburger() {
    const btn = document.getElementById("hamburger-toggle");
    const backdrop = document.getElementById("sidebar-backdrop");
    if (!btn) return;

    function isMobile() {
      return window.innerWidth <= 820;
    }

    btn.addEventListener("click", () => {
      if (isMobile()) {
        document.body.classList.toggle("sidebar-open-mobile");
      } else {
        document.body.classList.toggle("sidebar-collapsed");
      }
      const expanded = isMobile()
        ? document.body.classList.contains("sidebar-open-mobile")
        : !document.body.classList.contains("sidebar-collapsed");
      btn.setAttribute("aria-expanded", String(expanded));
    });

    if (backdrop) {
      backdrop.addEventListener("click", () => {
        document.body.classList.remove("sidebar-open-mobile");
        btn.setAttribute("aria-expanded", "false");
      });
    }

    window.addEventListener("resize", () => {
      if (!isMobile()) {
        document.body.classList.remove("sidebar-open-mobile");
      }
    });
  }

  function setupSectionRouting() {
    const navButtons = document.querySelectorAll(".vl-nav-link[data-section]");
    const sections = document.querySelectorAll(".vl-section[data-section]");
    const sectionPill = document.getElementById("active-section-pill");
    const crumbCurrent = document.getElementById("crumb-current-section");

    if (!navButtons.length || !sections.length) return;

    function activateSection(key, updateHash) {
      const targetKey = SECTION_META[key] ? key : "aim";

      navButtons.forEach((btn) => {
        const active = btn.dataset.section === targetKey;
        btn.classList.toggle("active", active);
        if (active) btn.setAttribute("aria-current", "page");
        else btn.removeAttribute("aria-current");
      });

      sections.forEach((sec) => {
        sec.classList.toggle("active", sec.dataset.section === targetKey);
      });

      if (sectionPill) sectionPill.textContent = SECTION_META[targetKey];
      if (crumbCurrent) crumbCurrent.textContent = SECTION_META[targetKey];

      if (window.innerWidth <= 820) {
        document.body.classList.remove("sidebar-open-mobile");
      }

      if (updateHash && window.location.hash !== `#${targetKey}`) {
        history.replaceState(null, "", `#${targetKey}`);
      }

      window.scrollTo({ top: 0, behavior: "smooth" });
    }

    navButtons.forEach((btn) => {
      btn.addEventListener("click", (e) => {
        e.preventDefault();
        activateSection(btn.dataset.section, true);
      });
    });

    document.querySelectorAll("[data-jump-section]").forEach((el) => {
      el.addEventListener("click", (e) => {
        e.preventDefault();
        activateSection(el.getAttribute("data-jump-section"), true);
      });
    });

    const initialHash = window.location.hash.replace("#", "").toLowerCase();
    activateSection(SECTION_META[initialHash] ? initialHash : "aim", false);

    window.addEventListener("hashchange", () => {
      const h = window.location.hash.replace("#", "").toLowerCase();
      if (SECTION_META[h]) activateSection(h, false);
    });

    global.VLabNavigate = function (sectionKey) {
      activateSection(sectionKey, true);
    };
  }

  function setupFeedbackForm() {
    const form = document.getElementById("vl-feedback-form");
    const resultBox = document.getElementById("feedback-confirmation");
    const resetBtn = document.getElementById("btn-reset-feedback");
    if (!form || !resultBox) return;

    form.addEventListener("submit", (e) => {
      e.preventDefault();
      const name = (document.getElementById("fb-name")?.value || "").trim();
      const role = document.getElementById("fb-role")?.value || "Student";
      const rating = document.getElementById("fb-rating")?.value || "5";
      const clarity = document.getElementById("fb-clarity")?.value || "Very Clear";
      const comments = (document.getElementById("fb-comments")?.value || "").trim();

      if (!comments) {
        resultBox.className = "vl-callout danger";
        resultBox.classList.remove("hidden");
        resultBox.innerHTML = "<strong>Please enter your comments or suggestions</strong> before submitting feedback.";
        return;
      }

      resultBox.className = "vl-callout success";
      resultBox.classList.remove("hidden");
      resultBox.innerHTML = `
        <strong>Thank you${name ? `, ${name}` : ""}!</strong> Your feedback has been recorded for this session.<br/>
        <span style="font-size:0.86rem;">Role: ${role} | Overall Rating: ${rating}/5 | Lab Clarity: ${clarity}</span>
      `;
    });

    if (resetBtn) {
      resetBtn.addEventListener("click", () => {
        form.reset();
        resultBox.classList.add("hidden");
      });
    }
  }

  document.addEventListener("DOMContentLoaded", () => {
    setupHamburger();
    setupSectionRouting();
    setupFeedbackForm();

    if (global.VLabProcedure && document.getElementById("procedure-container")) {
      global.VLabProcedure.render("procedure-container", {
        onLaunchSimulation: typeof global.VLabNavigate === "function"
          ? () => global.VLabNavigate("simulation")
          : null
      });
    }

    if (global.VLabPretest && document.getElementById("pretest-container")) {
      global.VLabPretest.init("pretest-container");
    }

    if (global.VLabPosttest && document.getElementById("posttest-container")) {
      global.VLabPosttest.init("posttest-container");
    }

    if (global.VLabSimulation && document.getElementById("simulation-root")) {
      global.VLabSimulation.init("simulation-root");
    }
  });
})(window);
