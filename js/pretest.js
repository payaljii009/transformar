/**
 * ============================================================================
 * Pretest Module — 12 Conceptual MCQs
 * Substation Transformer Bushing Maintenance & Insulation Resistance (Megger)
 * ============================================================================
 */
(function (global) {
  "use strict";

  const PRETEST_QUESTIONS = [
    {
      q: "What is the primary electrical and mechanical purpose of a substation transformer bushing?",
      options: [
        "To regulate the transformer tap-changer voltage automatically",
        "To provide an insulated passage for an energized conductor through the grounded transformer tank",
        "To circulate mineral oil through the cooling radiator banks",
        "To step down high transmission voltage to distribution voltage"
      ],
      answer: 1,
      explanation: "A bushing safely carries an energized high-voltage or low-voltage lead through the grounded metallic tank wall or cover while withstanding electrical, thermal, and mechanical stresses."
    },
    {
      q: "In a condenser-type Oil-Impregnated Paper (OIP) HV bushing, why are concentric metallic foils embedded inside the paper core?",
      options: [
        "To act as a heating element that prevents oil freezing",
        "To increase the weight of the porcelain weather sheds",
        "To grade the radial and axial electric field uniformly across the insulation",
        "To replace the need for a transformer earthing system"
      ],
      answer: 2,
      explanation: "Concentric aluminum grading foils divide the electric potential into balanced capacitive steps, preventing excessive field concentration near the central conductor and grounded mounting flange."
    },
    {
      q: "Which type of bushing uses a dry epoxy-impregnated condenser core without liquid mineral oil?",
      options: [
        "Oil-Impregnated Paper (OIP) bushing",
        "Resin-Impregnated Paper (RIP) bushing",
        "Bulk oil-filled porcelain bushing",
        "Silica-gel breather bushing"
      ],
      answer: 1,
      explanation: "RIP (Resin-Impregnated Paper) bushings are oil-free solid-core bushings impregnated with curable resin, offering lower fire risk and reduced leakage concerns compared to OIP units."
    },
    {
      q: "Why do external bushing insulators feature alternating wide and narrow weather sheds?",
      options: [
        "To increase surface creepage distance and interrupt continuous rain/moisture films",
        "To reduce the copper cross-section of the central conductor",
        "To allow higher AC frequency operation above 400 Hz",
        "To eliminate the need for mounting flange gaskets"
      ],
      answer: 0,
      explanation: "Ribbed weather sheds lengthen the surface creepage path between the energized top terminal and the grounded flange, reducing surface leakage and flashover risk during wet or polluted conditions."
    },
    {
      q: "What fundamental quantity does a Megger measure to assess electrical insulation health?",
      options: [
        "AC inductive reactance in millihenries",
        "Insulation resistance using an applied DC test voltage, expressed in MΩ or GΩ",
        "Transformer turns ratio across primary and secondary windings",
        "Dissolved acetylene gas concentration in ppm"
      ],
      answer: 1,
      explanation: "A Megger applies a regulated DC potential across the insulation and measures the resulting microampere/milliampere current to compute apparent insulation resistance (R = V_DC / I_total) in MΩ or GΩ."
    },
    {
      q: "During a Megger test on a transformer bushing, where are the LINE and EARTH terminals normally connected?",
      options: [
        "LINE to the grounded tank, EARTH to the overhead busbar",
        "LINE to the bushing conductor terminal, EARTH to the grounded transformer tank/flange",
        "Both LINE and EARTH to the same top terminal stud",
        "LINE to the cooling radiator, EARTH to the conservator oil cap"
      ],
      answer: 1,
      explanation: "The LINE (+) lead energizes the isolated bushing conductor under test, while the EARTH (-) lead returns from the solidly grounded transformer tank and mounting flange."
    },
    {
      q: "What is the specific function of the GUARD terminal on a three-terminal Megger?",
      options: [
        "To double the DC output voltage during testing",
        "To shunt unwanted surface leakage current away from the internal measuring circuit",
        "To charge the transformer core magnetically before testing",
        "To lock the circuit breaker mechanically"
      ],
      answer: 1,
      explanation: "When connected to a guard ring/collar on the bushing surface, the GUARD terminal intercepts surface leakage current and returns it directly to the source without passing through the resistance meter."
    },
    {
      q: "How does an increase in ambient or insulation temperature generally affect insulation resistance readings?",
      options: [
        "Insulation resistance increases exponentially with temperature",
        "Temperature has no measurable effect on solid or liquid insulation",
        "Insulation resistance decreases significantly as temperature rises",
        "Insulation resistance drops to zero above 25 °C"
      ],
      answer: 2,
      explanation: "Insulating materials have a negative temperature coefficient of resistance—higher temperature increases charge-carrier mobility and lowers IR (often roughly halving per 10–15 °C rise)."
    },
    {
      q: "Which defect is most commonly indicated by darkened oil stains around the bushing mounting flange or a low sight-glass reading?",
      options: [
        "Gasket degradation and mineral oil leakage",
        "Excessive capacitive grading foil count",
        "Over-tightened top terminal nut",
        "High Polarization Index"
      ],
      answer: 0,
      explanation: "Aged or cracked flange gaskets in OIP bushings allow mineral oil to weep out and atmospheric moisture to enter, compromising internal dielectric strength."
    },
    {
      q: "Before starting maintenance or Megger wiring on a substation transformer, which switching order is mandatory?",
      options: [
        "Open Isolator first, then open Circuit Breaker",
        "Open Circuit Breaker first, then open Isolator, apply LOTO, verify zero voltage, and earth/discharge",
        "Apply temporary earthing while the Circuit Breaker is still closed",
        "Connect the Megger leads before verifying isolation"
      ],
      answer: 1,
      explanation: "Isolators are off-load switches and must never break load current. Always open the Circuit Breaker first, then open Isolators, lock/tag out, test for absence of voltage, and apply earthing."
    },
    {
      q: "Why should a metallic wire brush NEVER be used to clean glazed porcelain transformer bushings?",
      options: [
        "It increases the dielectric constant of porcelain",
        "It scratches the protective glaze, creating rough micro-tracks that trap dirt and moisture",
        "It raises the insulation resistance too high",
        "It magnetizes the copper central conductor"
      ],
      answer: 1,
      explanation: "Porcelain relies on a smooth vitreous glaze to shed water and pollutants. Metallic brushes damage this glaze, accelerating surface contamination and tracking."
    },
    {
      q: "Which statement is true regarding pass/fail limits for transformer bushing insulation resistance tests?",
      options: [
        "Every transformer bushing worldwide must measure above exactly 1000 MΩ at any temperature",
        "Acceptance criteria depend on manufacturer specifications, bushing type, temperature correction, and applicable standards",
        "Any reading below 50 GΩ always requires immediate bushing scrapping",
        "Megger test voltages can be chosen arbitrarily without consulting equipment ratings"
      ],
      answer: 1,
      explanation: "There is no single universal numerical threshold. Engineers evaluate IR against OEM documentation, historical commissioning baselines, temperature-corrected values, and standards such as IEEE/IEC."
    }
  ];

  function createQuizController(questions, containerId, prefix) {
    const container = document.getElementById(containerId);
    if (!container) return;

    function render() {
      const qHtml = questions
        .map((item, idx) => {
          const optsHtml = item.options
            .map(
              (opt, oIdx) => `
              <label class="quiz-option-label">
                <input type="radio" name="${prefix}-q-${idx}" value="${oIdx}" />
                <span><strong>${String.fromCharCode(65 + oIdx)}.</strong> ${opt}</span>
              </label>`
            )
            .join("");

          return `
            <div class="quiz-question-card" id="${prefix}-card-${idx}">
              <p class="quiz-q-title">Q${idx + 1}. ${item.q}</p>
              <div class="quiz-options">${optsHtml}</div>
              <div class="quiz-explanation hidden" id="${prefix}-exp-${idx}"></div>
            </div>
          `;
        })
        .join("");

      container.innerHTML = `
        <div class="quiz-header-bar">
          <div>
            <strong>Total Questions:</strong> ${questions.length} &nbsp;|&nbsp;
            <span style="color:#4b5563;">Select one option per question, then click Submit.</span>
          </div>
          <div style="display:flex;gap:8px;">
            <button type="button" class="btn btn-primary" id="${prefix}-submit-btn">Submit Answers</button>
            <button type="button" class="btn btn-outline hidden" id="${prefix}-retake-btn">Retake Quiz</button>
          </div>
        </div>
        <div id="${prefix}-score-banner" class="quiz-score-banner hidden"></div>
        <form id="${prefix}-form" onsubmit="return false;">
          ${qHtml}
        </form>
        <div style="display:flex;justify-content:flex-end;gap:10px;margin-top:12px;">
          <button type="button" class="btn btn-primary" id="${prefix}-submit-btn-bottom">Submit Answers</button>
          <button type="button" class="btn btn-outline hidden" id="${prefix}-retake-btn-bottom">Retake Quiz</button>
        </div>
      `;

      const submitTop = container.querySelector(`#${prefix}-submit-btn`);
      const submitBot = container.querySelector(`#${prefix}-submit-btn-bottom`);
      const retakeTop = container.querySelector(`#${prefix}-retake-btn`);
      const retakeBot = container.querySelector(`#${prefix}-retake-btn-bottom`);

      const handleSubmit = () => {
        let score = 0;
        let unanswered = 0;

        questions.forEach((item, idx) => {
          const checked = container.querySelector(`input[name="${prefix}-q-${idx}"]:checked`);
          const card = container.querySelector(`#${prefix}-card-${idx}`);
          const exp = container.querySelector(`#${prefix}-exp-${idx}`);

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

        const pct = Math.round((score / questions.length) * 100);
        const banner = container.querySelector(`#${prefix}-score-banner`);
        banner.classList.remove("hidden");
        banner.innerHTML = `
          <div style="display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:10px;">
            <div>
              <strong style="font-size:1.1rem;color:#1b5e8a;">Your Score: ${score} / ${questions.length} (${pct}%)</strong>
              <p style="margin:4px 0 0;color:#334155;">
                ${pct >= 80 ? "Excellent conceptual readiness!" : pct >= 60 ? "Good foundation — review the explanations below before proceeding." : "Recommended: Review the Theory section and explanations below, then retake the quiz."}
                ${unanswered > 0 ? ` (${unanswered} question(s) left unanswered.)` : ""}
              </p>
            </div>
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
        render();
        container.scrollIntoView({ behavior: "smooth", block: "start" });
      };

      submitTop.addEventListener("click", handleSubmit);
      submitBot.addEventListener("click", handleSubmit);
      retakeTop.addEventListener("click", handleRetake);
      retakeBot.addEventListener("click", handleRetake);
    }

    render();
  }

  global.VLabPretest = {
    QUESTIONS: PRETEST_QUESTIONS,
    init: function (containerId) {
      createQuizController(PRETEST_QUESTIONS, containerId || "pretest-container", "pre");
    }
  };
})(window);
