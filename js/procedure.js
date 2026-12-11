/**
 * ============================================================================
 * Procedure Module — 12-Step Sequential Educational Workflow
 * Substation Transformer Bushing Maintenance & Insulation Resistance (Megger)
 * ============================================================================
 */
(function (global) {
  "use strict";

  const PROCEDURE_STEPS = [
    {
      step: 1,
      title: "Laboratory Preparation",
      summary: "Review experiment objectives and familiarize yourself with the substation bay, transformer bushings, Megger tester, tools, and safety gear.",
      actions: [
        "Inspect the power transformer tank, HV bushings (HV-A, HV-B, HV-C), and LV bushings (LV-a, LV-b, LV-c, LV-n).",
        "Identify the digital Megger insulation resistance tester, test leads (LINE, EARTH, GUARD), cleaning materials, and PPE kit.",
        "Select the simulated bushing unit and insulation condition scenario to evaluate in the virtual lab."
      ],
      safetyNote: "Remember: This virtual lab models standard educational workflows. Real substation apparatus requires authorized utility clearances."
    },
    {
      step: 2,
      title: "Safety Precautions",
      summary: "Verify personal protective equipment (PPE), Permit-to-Work (PTW), Lockout/Tagout (LOTO), and pre-work earthing principles.",
      actions: [
        "Don required PPE: insulated high-voltage gloves, safety helmet, arc-rated face shield/safety glasses, and dielectric footwear.",
        "Confirm Permit-to-Work (PTW) authorization and Lockout/Tagout (LOTO) policy.",
        "Acknowledge verification of absence of voltage and mandatory discharging/earthing prior to touching any bushing."
      ],
      safetyNote: "Never approach or clean an unverified transformer bushing. Safety interlocks block progression until all checks are confirmed."
    },
    {
      step: 3,
      title: "Transformer Isolation",
      summary: "De-energize and isolate the power transformer in the legally and technically correct switching sequence.",
      actions: [
        "Open the Circuit Breaker (CB) first to interrupt load or magnetizing current.",
        "Open the HV and LV Isolators (disconnect switches) only after verifying the Circuit Breaker is OPEN.",
        "Apply LOTO padlocks and warning tags to the isolating switches.",
        "Verify absence of voltage on the bushing terminals using a calibrated voltage detector (0.0 kV confirmed).",
        "Apply temporary earthing/discharge stick to bleed any residual or induced charge."
      ],
      safetyNote: "Interlock Rule: Opening an isolator while the circuit breaker is closed causes dangerous arcing."
    },
    {
      step: 4,
      title: "Visual Inspection",
      summary: "Perform a structured physical inspection of the bushing sheds, flange, oil sight glass, terminal clamp, and earthing strap.",
      actions: [
        "Examine porcelain or composite weather sheds for cracks, chipped edges, tracking marks, or surface dust/salt.",
        "Inspect the mounting flange and gasket joint for signs of mineral oil weeping or leakage.",
        "Check the oil level sight glass (for OIP bushings) and silica-gel breather / moisture indicators.",
        "Inspect the top terminal clamp and earthing/test-tap hardware for corrosion or looseness."
      ],
      safetyNote: "Record all observed defects accurately; physical cracks or severe oil leaks require engineering escalation before return to service."
    },
    {
      step: 5,
      title: "Bushing Cleaning and Maintenance",
      summary: "Safely remove surface contamination and verify mechanical tightness of terminal fittings.",
      actions: [
        "Use a soft non-metallic brush to dislodge loose dry dust and cobwebs (never use abrasive metallic wire brushes on glazed porcelain).",
        "Wipe the weather sheds cleanly from top to bottom using a lint-free cloth and approved insulating cleaner.",
        "Perform a final dry wipe and re-inspect the cleaned shed surface.",
        "Inspect and check terminal clamp tightness using an insulated torque tool."
      ],
      safetyNote: "Surface contamination mixed with humidity creates conductive leakage paths that artificially depress Megger readings."
    },
    {
      step: 6,
      title: "Megger Instrument Introduction",
      summary: "Study the terminals, voltage selector, digital display, and safety controls of the insulation resistance tester.",
      actions: [
        "Identify the LINE (+ / Red) terminal connected to the energized test object conductor.",
        "Identify the EARTH (- / Black) terminal connected to the grounded transformer tank or mounting flange.",
        "Identify the GUARD (Blue) terminal used to shunt surface leakage current around the measuring circuit when needed.",
        "Review the DC test voltage selector, digital LCD readout (MΩ / GΩ), timer, and START / STOP test controls."
      ],
      safetyNote: "Confirm test leads are intact with undamaged insulation boots before making any connections."
    },
    {
      step: 7,
      title: "Test Connections",
      summary: "Manually wire the Megger leads between the instrument terminals and the isolated bushing test points.",
      actions: [
        "Remove the temporary grounding clamp from the specific conductor under test only after switching checks are complete (keeping adjacent phases safely cleared).",
        "Connect the Megger LINE lead to the selected bushing top conductor terminal.",
        "Connect the Megger EARTH lead to the grounded transformer tank / bushing mounting flange earth.",
        "Optionally connect the GUARD lead to a guard collar/ring around the lower shed to bypass surface leakage current.",
        "Verify all connections to ensure no short circuits or live-busbar contacts exist."
      ],
      safetyNote: "Wiring is not auto-completed; verify polarity and terminal locations carefully."
    },
    {
      step: 8,
      title: "Pre-Test Verification",
      summary: "Perform a final pre-energization audit of isolation, discharging, lead security, and equipment-specific settings.",
      actions: [
        "Confirm transformer remains isolated, locked out, and clear of personnel.",
        "Confirm the bushing was discharged prior to wiring and test leads are clear of adjacent phases.",
        "Select a simulated DC test voltage appropriate for the equipment profile and manufacturer-approved procedure.",
        "Verify ambient temperature, relative humidity, and configurable reference assessment criteria."
      ],
      safetyNote: "Do not invent universal test voltages—in practice always follow OEM manuals and IEEE/IEC standards."
    },
    {
      step: 9,
      title: "Insulation Resistance Testing",
      summary: "Apply simulated DC test voltage, observe the real-time R(t) polarization curve, and capture timed readings.",
      actions: [
        "Choose Spot IR (60 s), DAR (30 s / 60 s), or PI (1 min / 10 min accelerated lab scale) test mode.",
        "Click START TEST and monitor the HV DC indicator, elapsed timer, and live MΩ / GΩ digital display.",
        "Observe how apparent resistance evolves at 15 s, 30 s, 60 s (and 600 s in PI mode) until the test completes."
      ],
      safetyNote: "Allow the test cycle to finish before interpreting results; never touch leads while the HV test indicator is active."
    },
    {
      step: 10,
      title: "Observation and Result",
      summary: "Analyze measured insulation resistance, DAR, and PI values against environmental conditions and configured criteria.",
      actions: [
        "Record simulated IR readings (R15s, R30s, R60s, and R600s if measured) and test parameters.",
        "Evaluate Dielectric Absorption Ratio (DAR = R60 / R30) and Polarization Index (PI = R600 / R60) where applicable.",
        "Examine how temperature, moisture, contamination, or aging affected the R–t curve slope and steady value.",
        "Compare the result against the configured educational assessment threshold."
      ],
      safetyNote: "All readings are synthetic simulated data for learning—real pass/fail limits depend on OEM specs, temperature correction, and standards."
    },
    {
      step: 11,
      title: "Test Completion",
      summary: "De-energize the Megger, discharge stored capacitive energy from the bushing, and disconnect leads in the safe sequence.",
      actions: [
        "Confirm the Megger test is STOPPED and DC output is 0 V.",
        "Apply the discharge/earthing stick to the tested bushing terminal for several seconds to safely bleed stored dielectric charge.",
        "Disconnect the LINE lead first, then GUARD (if connected), and remove the EARTH lead last.",
        "Inspect that no tools or jumpers remain before clearing the permit for return-to-service authorization."
      ],
      safetyNote: "High-voltage DC testing leaves dangerous capacitive charge on bushings—always discharge before disconnecting leads!"
    },
    {
      step: 12,
      title: "Final Assessment",
      summary: "Review the complete maintenance checklist, diagnostic readings, and your procedural performance.",
      actions: [
        "Verify all 11 prior maintenance and testing stages are marked complete.",
        "Review recorded test readings, DAR/PI interpretation, and any procedural mistakes logged during the run.",
        "Save your run or reset the laboratory to investigate another simulated bushing defect condition."
      ],
      safetyNote: "Consistent documentation and zero-shortcut safety discipline are essential in real substation engineering."
    }
  ];

  function renderProcedureList(containerId, options) {
    const container = document.getElementById(containerId);
    if (!container) return;

    const opts = options || {};
    const html = PROCEDURE_STEPS.map((item) => {
      const actionItems = item.actions.map((a) => `<li>${a}</li>`).join("");
      return `
        <div class="procedure-step-card" data-proc-step="${item.step}">
          <div class="procedure-step-header">
            <div>
              <span class="procedure-step-badge">STEP ${item.step}</span>
              <strong>${item.title}</strong>
            </div>
            <label style="display:flex;align-items:center;gap:6px;font-size:0.84rem;cursor:pointer;">
              <input type="checkbox" class="proc-read-chk" data-step="${item.step}" />
              <span>Reviewed</span>
            </label>
          </div>
          <p style="margin:8px 0 6px;color:#334155;">${item.summary}</p>
          <ul style="margin:6px 0 8px 18px;padding:0;color:#1f2937;">
            ${actionItems}
          </ul>
          <div class="vl-callout warning" style="margin:6px 0 0;padding:8px 12px;font-size:0.84rem;">
            <strong>Safety &amp; Engineering Note:</strong> ${item.safetyNote}
          </div>
        </div>
      `;
    }).join("");

    const launchBtn = opts.onLaunchSimulation
      ? `<div style="margin-top:16px;display:flex;justify-content:flex-end;">
           <button type="button" class="btn btn-orange" id="btn-proc-go-sim">Proceed to Interactive Simulation &rarr;</button>
         </div>`
      : "";

    container.innerHTML = html + launchBtn;

    container.querySelectorAll(".proc-read-chk").forEach((chk) => {
      chk.addEventListener("change", () => {
        const card = chk.closest(".procedure-step-card");
        if (card) card.classList.toggle("checked", chk.checked);
      });
    });

    const goBtn = container.querySelector("#btn-proc-go-sim");
    if (goBtn && typeof opts.onLaunchSimulation === "function") {
      goBtn.addEventListener("click", opts.onLaunchSimulation);
    }
  }

  global.VLabProcedure = {
    STEPS: PROCEDURE_STEPS,
    render: renderProcedureList
  };
})(window);
