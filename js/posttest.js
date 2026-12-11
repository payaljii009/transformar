/**
 * ============================================================================
 * Posttest Module — 15 Practical & Diagnostic MCQs
 * Substation Transformer Bushing Maintenance & Insulation Resistance (Megger)
 * ============================================================================
 */
(function (global) {
  "use strict";

  const POSTTEST_QUESTIONS = [
    {
      q: "In the substation maintenance workflow, what must immediately precede visual inspection and manual cleaning of the transformer bushings?",
      options: [
        "Applying the Megger 2500 V DC test voltage",
        "Complete transformer isolation (CB open, Isolator open, LOTO), voltage absence verification, and temporary earthing/discharging",
        "Recording the 10-minute Polarization Index",
        "Disconnecting the transformer tank grounding strap"
      ],
      answer: 1,
      explanation: "Physical contact during inspection and cleaning is only permitted after full electrical isolation, LOTO, zero-voltage verification, and protective discharging/earthing."
    },
    {
      q: "If an operator attempts to open an off-load substation isolator while the Circuit Breaker is still CLOSED, what hazard occurs?",
      options: [
        "The Megger LCD display turns off permanently",
        "A high-energy switching arc across the isolator contacts, risking equipment damage and personnel injury",
        "The bushing Polarization Index artificially increases to 5.0",
        "The transformer cooling oil turns into resin"
      ],
      answer: 1,
      explanation: "Isolators lack arc-quenching chambers and are designed only for no-load isolation after the Circuit Breaker has interrupted current."
    },
    {
      q: "During visual inspection of an OIP bushing, you observe damp oil residue around the mounting flange and a low oil sight glass. What is the most appropriate engineering interpretation?",
      options: [
        "Normal thermal expansion requiring no record",
        "Suspected seal/gasket oil leak that risks moisture ingress and internal core degradation",
        "Proof that the bushing is a dry RIP type",
        "Indication that the Megger test voltage should be doubled"
      ],
      answer: 1,
      explanation: "Oil weeping at flanges and low oil levels point to seal failure, which lets atmospheric moisture enter the paper insulation and requires corrective maintenance."
    },
    {
      q: "Why is bushing surface cleaning performed BEFORE running the final diagnostic insulation resistance test?",
      options: [
        "Clean sheds eliminate conductive dust/salt films that would otherwise mask the true internal insulation condition",
        "Cleaning increases the ambient temperature inside the transformer tank",
        "Cleaning permanently converts porcelain into composite silicone",
        "Megger instruments cannot power on unless moisture is present"
      ],
      answer: 0,
      explanation: "Surface pollution and moisture create parallel surface leakage paths across the sheds. Cleaning isolates the bulk dielectric condition (or as-found vs as-left comparison)."
    },
    {
      q: "What happens if a student accidentally connects the Megger LINE terminal to the grounded transformer tank and EARTH to the tank flange?",
      options: [
        "The Megger measures the exact internal paper resistance",
        "Both leads sit on the same grounded metal tank, creating a near-zero-ohm short circuit across the tester",
        "The Polarization Index automatically reaches 3.0",
        "The bushing becomes safely discharged"
      ],
      answer: 1,
      explanation: "Connecting both LINE and EARTH to the grounded tank shorts the test potential directly through the steel tank wall, giving ~0 Ω and failing to test the bushing insulation."
    },
    {
      q: "When testing a bushing in humid weather where slight surface condensation remains on the lower shed, which Megger terminal helps isolate internal bulk insulation resistance?",
      options: [
        "Connecting an extra EARTH jumper to the top stud",
        "Using the GUARD terminal connected to a conductive band/collar around the lower shed surface",
        "Switching the Megger to AC frequency mode",
        "Removing the tank ground connection"
      ],
      answer: 1,
      explanation: "The GUARD terminal bypasses surface leakage current flowing over the outer shed directly back to the Megger source, preventing it from distorting the bulk insulation reading."
    },
    {
      q: "During the first few seconds of a DC insulation resistance test, why is the apparent resistance lower before climbing upward in healthy insulation?",
      options: [
        "High initial capacitive charging current and dielectric absorption current slowly decay over time",
        "The Megger battery voltage drops continuously during the test",
        "The bushing central conductor heats up and melts",
        "Mineral oil evaporates during the first 15 seconds"
      ],
      answer: 0,
      explanation: "Total current I_total(t) = I_c(t) + I_a(t) + I_l. As geometric capacitive current (I_c) and dipole absorption current (I_a) decay, apparent resistance R(t) = V_DC / I_total(t) rises."
    },
    {
      q: "A bushing reads R_30s = 2.40 GΩ and R_60s = 3.60 GΩ under simulated test conditions. What is the Dielectric Absorption Ratio (DAR)?",
      options: [
        "0.67",
        "1.20",
        "1.50",
        "6.00"
      ],
      answer: 2,
      explanation: "DAR = R_60s / R_30s = 3.60 GΩ / 2.40 GΩ = 1.50, indicating strong dielectric polarization relative to steady leakage."
    },
    {
      q: "In a 10-minute test, R_60s = 180 MΩ and R_600s = 195 MΩ under high-moisture conditions. What does a Polarization Index (PI = 1.08) close to 1.0 generally suggest?",
      options: [
        "Extremely dry, high-integrity dielectric absorption",
        "Significant steady leakage current (moisture or contamination) masking dielectric absorption",
        "That the transformer circuit breaker was still closed",
        "That the test duration was too long"
      ],
      answer: 1,
      explanation: "When steady conduction/leakage current dominates due to moisture or contamination, R(t) barely rises between 1 min and 10 min, pulling PI close to 1.0."
    },
    {
      q: "What is the correct safe action IMMEDIATELY AFTER stopping a high-voltage DC Megger test on a transformer bushing?",
      options: [
        "Grab the LINE clip immediately by hand to speed up removal",
        "Keep the bushing isolated and discharge stored capacitive charge safely using an earthing/discharge stick before touching leads",
        "Close the circuit breaker while the Megger leads are still attached",
        "Spray water over the bushing sheds"
      ],
      answer: 1,
      explanation: "A condenser bushing acts like a high-voltage capacitor and retains dangerous DC charge after testing. Always discharge it safely to ground before disconnecting test leads."
    },
    {
      q: "In what sequence should Megger test leads be disconnected after completing the test and discharging the bushing?",
      options: [
        "Remove EARTH first, then LINE",
        "Remove LINE (and GUARD) from the test object first, and remove the EARTH lead last",
        "Cut all three leads simultaneously",
        "Leave LINE connected while closing the isolator"
      ],
      answer: 1,
      explanation: "Removing LINE first isolates the test terminal while the tank reference earth remains intact; EARTH is always disconnected last."
    },
    {
      q: "Two readings are taken on the same healthy bushing: one at 20 °C (6.0 GΩ) and another at 44 °C. Which trend is expected physically?",
      options: [
        "The 44 °C reading will be higher (~24 GΩ)",
        "The 44 °C reading will be noticeably lower (around one-quarter, ~1.5 GΩ, before temperature correction)",
        "Both readings will be identical",
        "The 44 °C reading will become negative"
      ],
      answer: 1,
      explanation: "Because insulation resistance roughly halves for every 10–12 °C temperature rise, a +24 °C increase drops resistance by roughly a factor of 4 unless corrected to a reference temperature."
    },
    {
      q: "Which simulated scenario typically exhibits high sensitivity to relative humidity (RH), showing sharp recovery after thorough surface cleaning and drying?",
      options: [
        "Surface Contamination",
        "Healthy Dry Insulation",
        "Mechanical terminal bolt fracture",
        "Internal core lamination short"
      ],
      answer: 0,
      explanation: "Surface pollutants absorb ambient moisture to form conductive films across the sheds; cleaning and drying restore surface resistance if internal insulation is intact."
    },
    {
      q: "Why must a student or technician check the equipment profile and manufacturer-approved procedure before selecting the Megger test voltage?",
      options: [
        "Applying excessive DC voltage to low-voltage or compromised insulation can overstress or damage it, while too low a voltage lacks diagnostic sensitivity",
        "Higher test voltage automatically repairs cracked porcelain",
        "Every bushing uses exactly 50 V DC regardless of kV rating",
        "Voltage selection only changes the LCD backlight brightness"
      ],
      answer: 0,
      explanation: "Test voltage must match the bushing's voltage class, insulation design, and OEM/IEEE/IEC recommendations—never arbitrary guesses."
    },
    {
      q: "Does completing an interactive Virtual Labs simulation qualify a student to test live substation equipment without utility authorization?",
      options: [
        "Yes, passing the posttest grants field switching clearance",
        "No—real substation maintenance and HV testing must only be performed by trained, authorized personnel under approved procedures and safety standards",
        "Yes, provided a handheld multimeter is used",
        "Only during dry weather conditions"
      ],
      answer: 1,
      explanation: "Virtual Labs simulations build conceptual understanding safely. Live substation work strictly requires certified personnel, approved switching orders, PTW/LOTO, and utility safety standards."
    }
  ];

  function renderPosttest(containerId) {
    const container = document.getElementById(containerId || "posttest-container");
    if (!container) return;

    function build() {
      const qHtml = POSTTEST_QUESTIONS.map((item, idx) => {
        const optsHtml = item.options
          .map(
            (opt, oIdx) => `
            <label class="quiz-option-label">
              <input type="radio" name="post-q-${idx}" value="${oIdx}" />
              <span><strong>${String.fromCharCode(65 + oIdx)}.</strong> ${opt}</span>
            </label>`
          )
          .join("");

        return `
          <div class="quiz-question-card" id="post-card-${idx}">
            <p class="quiz-q-title">Q${idx + 1}. ${item.q}</p>
            <div class="quiz-options">${optsHtml}</div>
            <div class="quiz-explanation hidden" id="post-exp-${idx}"></div>
          </div>
        `;
      }).join("");

      container.innerHTML = `
        <div class="quiz-header-bar">
          <div>
            <strong>Posttest Assessment:</strong> ${POSTTEST_QUESTIONS.length} Questions &nbsp;|&nbsp;
            <span style="color:#4b5563;">Evaluates practical sequence, Megger wiring, safety interlocks, and IR/DAR/PI interpretation.</span>
          </div>
          <div style="display:flex;gap:8px;">
            <button type="button" class="btn btn-primary" id="post-submit-btn">Submit Posttest</button>
            <button type="button" class="btn btn-outline hidden" id="post-retake-btn">Retake Posttest</button>
          </div>
        </div>
        <div id="post-score-banner" class="quiz-score-banner hidden"></div>
        <form id="post-form" onsubmit="return false;">
          ${qHtml}
        </form>
        <div style="display:flex;justify-content:flex-end;gap:10px;margin-top:12px;">
          <button type="button" class="btn btn-primary" id="post-submit-btn-bottom">Submit Posttest</button>
          <button type="button" class="btn btn-outline hidden" id="post-retake-btn-bottom">Retake Posttest</button>
        </div>
      `;

      const submitTop = container.querySelector("#post-submit-btn");
      const submitBot = container.querySelector("#post-submit-btn-bottom");
      const retakeTop = container.querySelector("#post-retake-btn");
      const retakeBot = container.querySelector("#post-retake-btn-bottom");

      const handleSubmit = () => {
        let score = 0;
        let unanswered = 0;

        POSTTEST_QUESTIONS.forEach((item, idx) => {
          const checked = container.querySelector(`input[name="post-q-${idx}"]:checked`);
          const card = container.querySelector(`#post-card-${idx}`);
          const exp = container.querySelector(`#post-exp-${idx}`);

          card.classList.remove("is-correct", "is-wrong");
          exp.classList.remove("hidden");

          if (!checked) {
            unanswered += 1;
            card.classList.add("is-wrong");
            exp.innerHTML = `<strong style="color:#b91c1c;">Not Answered.</strong> Correct Answer: <strong>${String.fromCharCode(65 + item.answer)}. ${item.options[item.answer]}</strong><br/>${item.explanation}`;
            return;
          }

          const chosen = Number(checked.value);
          if (chosen === item.answer) {
            score += 1;
            card.classList.add("is-correct");
            exp.innerHTML = `<strong style="color:#15803d;">Correct!</strong> ${item.explanation}`;
          } else {
            card.classList.add("is-wrong");
            exp.innerHTML = `<strong style="color:#b91c1c;">Incorrect.</strong> Correct Answer: <strong>${String.fromCharCode(65 + item.answer)}. ${item.options[item.answer]}</strong><br/>${item.explanation}`;
          }
        });

        const pct = Math.round((score / POSTTEST_QUESTIONS.length) * 100);
        const banner = container.querySelector("#post-score-banner");
        banner.classList.remove("hidden");
        banner.innerHTML = `
          <div>
            <strong style="font-size:1.12rem;color:#1b5e8a;">Final Posttest Score: ${score} / ${POSTTEST_QUESTIONS.length} (${pct}%)</strong>
            <p style="margin:4px 0 0;color:#334155;">
              ${pct >= 80 ? "Outstanding mastery of substation bushing maintenance, Megger safety, and insulation diagnostics!" : pct >= 60 ? "Satisfactory performance. Review any missed concepts below to reinforce safety and diagnostic reasoning." : "Please revisit the Procedure and Simulation steps, review the explanations below, and retake the Posttest."}
              ${unanswered > 0 ? ` (${unanswered} unanswered.)` : ""}
            </p>
          </div>
        `;

        retakeTop.classList.remove("hidden");
        retakeBot.classList.remove("hidden");
        submitTop.disabled = true;
        submitBot.disabled = true;
        container.querySelectorAll('input[type="radio"]').forEach((r) => { r.disabled = true; });
        banner.scrollIntoView({ behavior: "smooth", block: "nearest" });
      };

      const handleRetake = () => {
        build();
        container.scrollIntoView({ behavior: "smooth", block: "start" });
      };

      submitTop.addEventListener("click", handleSubmit);
      submitBot.addEventListener("click", handleSubmit);
      retakeTop.addEventListener("click", handleRetake);
      retakeBot.addEventListener("click", handleRetake);
    }

    build();
  }

  global.VLabPosttest = {
    QUESTIONS: POSTTEST_QUESTIONS,
    init: renderPosttest
  };
})(window);
