/**
 * ============================================================================
 * Interactive 2D Substation Laboratory & Megger Simulation Engine
 * 12-Step Sequential Educational Workflow with Safety Interlocks,
 * Point-to-Point Lead Wiring, Defect Inspection, Cleaning, & DAR/PI Analysis
 * ============================================================================
 * DISCLAIMER: All measurements, voltages, and resistance curves are synthetic
 * educational values. Never use this software to assess real substation equipment.
 * ============================================================================
 */
(function (global) {
  "use strict";

  const STEP_TITLES = [
    "1. Lab Preparation",
    "2. Safety Precautions",
    "3. Transformer Isolation",
    "4. Visual Inspection",
    "5. Bushing Cleaning",
    "6. Megger Intro",
    "7. Test Connections",
    "8. Pre-Test Check",
    "9. IR Testing",
    "10. Observations",
    "11. Test Completion",
    "12. Final Assessment"
  ];

  const EQUIPMENT_PROFILES = {
    "132kv_oip": {
      label: "132 kV OIP Condenser Bushing",
      recommendedVoltages: [2500, 5000],
      defaultVoltage: 2500,
      defaultThresholdMOhm: 1000,
      classMultiplier: 1.0
    },
    "33kv_porcelain": {
      label: "33 kV Porcelain / RIP Bushing",
      recommendedVoltages: [1000, 2500],
      defaultVoltage: 1000,
      defaultThresholdMOhm: 500,
      classMultiplier: 0.72
    },
    "11kv_lv": {
      label: "11 kV LV Secondary Bushing",
      recommendedVoltages: [500, 1000],
      defaultVoltage: 1000,
      defaultThresholdMOhm: 100,
      classMultiplier: 0.5
    }
  };

  const CONDITIONS = {
    healthy: {
      label: "Healthy Insulation",
      baseMOhm: 8200,
      initialFrac: 0.44,
      tau: 24,
      rhSens: 0.22,
      cleanGain: 1.0,
      visual: {
        sheds: "clean",
        flange: "dry",
        sightGlass: "normal",
        terminal: "tight",
        earthing: "secure"
      },
      summary: "Clean glazed sheds, intact oil level/seals, and dry internal dielectric."
    },
    moisture: {
      label: "Moisture-Affected Insulation",
      baseMOhm: 220,
      initialFrac: 0.85,
      tau: 20,
      rhSens: 0.95,
      cleanGain: 1.18,
      visual: {
        sheds: "moisture",
        flange: "dry",
        sightGlass: "moisture",
        terminal: "tight",
        earthing: "secure"
      },
      summary: "Condensation beads on sheds and moisture ingress inside insulation/breather."
    },
    contaminated: {
      label: "Contaminated Insulation",
      baseMOhm: 340,
      initialFrac: 0.82,
      tau: 18,
      rhSens: 1.15,
      cleanGain: 4.8, // Cleaning removes conductive surface dust/salt film!
      visual: {
        sheds: "contaminated",
        flange: "dry",
        sightGlass: "normal",
        terminal: "oxidized",
        earthing: "secure"
      },
      summary: "Heavy surface dust/salt pollutants on weather sheds and slightly oxidized clamp."
    },
    aged: {
      label: "Aged / Deteriorated Insulation",
      baseMOhm: 145,
      initialFrac: 0.91,
      tau: 15,
      rhSens: 0.65,
      cleanGain: 1.08,
      visual: {
        sheds: "cracked",
        flange: "oilleak",
        sightGlass: "low",
        terminal: "loose",
        earthing: "secure"
      },
      summary: "Hairline glaze craze, gasket oil weeping at flange, low oil level, and loose clamp."
    }
  };

  const NODE_POSITIONS = {
    LINE_JACK: { x: 655, y: 405, label: "Megger LINE" },
    EARTH_JACK: { x: 710, y: 405, label: "Megger EARTH" },
    GUARD_JACK: { x: 765, y: 405, label: "Megger GUARD" },

    "HV-A": { x: 295, y: 98, label: "HV-A Terminal" },
    "HV-B": { x: 365, y: 98, label: "HV-B Terminal" },
    "HV-C": { x: 435, y: 98, label: "HV-C Terminal" },
    "LV-a": { x: 525, y: 152, label: "LV-a Terminal" },
    "LV-b": { x: 560, y: 152, label: "LV-b Terminal" },
    "LV-c": { x: 595, y: 152, label: "LV-c Terminal" },
    "LV-n": { x: 630, y: 152, label: "LV-n Neutral" },
    GUARD_COLLAR: { x: 365, y: 196, label: "Bushing Guard Collar" },
    TANK_EARTH: { x: 482, y: 365, label: "Transformer Tank Earth" },
    LIVE_BUSBAR: { x: 112, y: 58, label: "Overhead Busbar" }
  };

  let state = null;
  let rootEl = null;
  let testTimerId = null;
  let dischargeTimerId = null;

  function createInitialState() {
    return {
      currentStep: 1,
      highestStep: 1,
      bushingId: "HV-A",
      bushingMaterial: "porcelain",
      equipmentProfile: "132kv_oip",
      condition: "contaminated",
      tempC: 28,
      humidityPct: 55,
      thresholdMOhm: 1000,

      // Step 1
      inspectedItems: {
        transformer: false,
        hv: false,
        lv: false,
        switchgear: false,
        megger: false,
        tools: false
      },
      step1Confirmed: false,

      // Step 2
      ppe: { gloves: false, helmet: false, shield: false, boots: false },
      safetyChecks: { ptw: false, loto: false, voltage: false, discharge: false },

      // Step 3
      isolation: {
        cbOpen: false,
        isolatorOpen: false,
        lotoApplied: false,
        voltageChecked: false,
        earthed: false
      },

      // Step 4
      selectedZone: null,
      inspectedZones: {
        sheds: false,
        flange: false,
        sightGlass: false,
        terminal: false,
        earthing: false
      },
      zoneFindings: {
        sheds: "",
        flange: "",
        sightGlass: "",
        terminal: "",
        earthing: ""
      },

      // Step 5
      activeTool: null,
      maintenance: {
        brushed: false,
        wiped: false,
        dried: false,
        torqued: false
      },

      // Step 6
      meggerParts: {
        line: false,
        earth: false,
        guard: false,
        controls: false
      },

      // Step 7
      selectedMeggerJack: null,
      connections: {
        LINE: null,
        EARTH: null,
        GUARD: null
      },
      tempEarthLiftedForTest: false,
      wrongWireFlash: null,
      wiringVerified: false,

      // Step 8
      preTest: {
        isolated: false,
        discharged: false,
        leadsOk: false,
        settingsOk: false
      },

      // Step 9 & 10
      testMode: "PI", // SPOT | DAR | PI
      testVoltageV: 2500,
      simSpeed: 8,
      testRun: {
        running: false,
        completed: false,
        aborted: false,
        elapsedSec: 0,
        targetSec: 600,
        currentMOhm: null,
        r15: null,
        r30: null,
        r60: null,
        r600: null,
        series: [] // { t, r }
      },

      // Step 11
      completion: {
        stopped: true,
        discharged: false,
        discharging: false,
        dischargeProgress: 0,
        removedLine: false,
        removedGuard: false,
        removedEarth: false,
        returnCleared: false
      },

      // Tracking & UI
      showHint: false,
      mistakes: [],
      savedRuns: [],
      feedback: {
        type: "info",
        title: "Step 1: Laboratory Preparation",
        text: "Click components on the 2D substation diagram to inspect them, select a simulated bushing & condition scenario, then confirm readiness."
      }
    };
  }

  /* ==========================================================================
     Synthetic Educational Insulation Resistance Model
     ========================================================================== */
  function computeIR(elapsedSec, withNoise) {
    const cond = CONDITIONS[state.condition] || CONDITIONS.healthy;
    const prof = EQUIPMENT_PROFILES[state.equipmentProfile] || EQUIPMENT_PROFILES["132kv_oip"];
    const isHV = state.bushingId.startsWith("HV");
    const classFactor = (isHV ? 1.0 : 0.58) * prof.classMultiplier;

    let rSteady = cond.baseMOhm * classFactor;

    // Cleaning improvement if Step 5 cleaning was performed
    const cleaned = state.maintenance.brushed && state.maintenance.wiped && state.maintenance.dried;
    if (cleaned) {
      rSteady *= cond.cleanGain;
    }

    // Temperature rule (~halves every 12°C above 25°C)
    const tempFactor = Math.pow(0.5, (state.tempC - 25) / 12);

    // Humidity effect (GUARD lead reduces surface leakage impact!)
    const deltaRH = Math.max(0, state.humidityPct - 35) / 60;
    const guardMitigation = state.connections.GUARD === "GUARD_COLLAR" ? 0.35 : 1.0;
    const rhFactor = Math.max(0.16, 1.0 - deltaRH * 0.52 * cond.rhSens * guardMitigation);

    // Material bonus for RIP/Composite under humid surface stress
    const matFactor = state.bushingMaterial === "rip" ? 1.12 : state.bushingMaterial === "oip" ? 1.04 : 1.0;

    // Voltage stress sensitivity on compromised insulation
    const vNorm = (Number(state.testVoltageV) - 500) / 4500;
    const vSens = state.condition === "healthy" ? 0.02 : state.condition === "aged" ? 0.16 : 0.09;
    const vFactor = Math.max(0.76, 1.0 - vNorm * vSens);

    rSteady = rSteady * tempFactor * rhFactor * matFactor * vFactor;

    // Time response over 0..600s (capacitive charging + dielectric absorption)
    const t = Math.max(0, Math.min(600, elapsedSec));
    const capDecay = 0.2 * Math.exp(-t / 2.5);
    const cleanedFrac = cleaned && state.condition === "contaminated" ? 0.52 : cond.initialFrac;
    const absFrac = 1 - cleanedFrac;
    const absRise = 1 - Math.exp(-t / cond.tau) * 0.72 - Math.exp(-t / 180) * 0.28;
    const timeMult = (cleanedFrac + absFrac * Math.max(0, absRise)) / (1 + capDecay);

    let rVal = rSteady * timeMult;
    if (withNoise) {
      rVal *= 1 + (Math.random() - 0.5) * 0.012;
    }
    return Math.max(0.5, Number(rVal.toFixed(2)));
  }

  function formatIR(mOhm) {
    if (mOhm === null || mOhm === undefined || Number.isNaN(mOhm)) return "-- MΩ";
    if (mOhm >= 1000) return `${(mOhm / 1000).toFixed(2)} GΩ`;
    if (mOhm >= 100) return `${mOhm.toFixed(1)} MΩ`;
    return `${mOhm.toFixed(2)} MΩ`;
  }

  function setFeedback(type, title, text) {
    state.feedback = { type, title, text };
  }

  function logMistake(step, message) {
    state.mistakes.push({ step, message, time: new Date().toLocaleTimeString() });
  }

  function canAdvanceFrom(step) {
    switch (step) {
      case 1:
        return state.step1Confirmed;
      case 2:
        return (
          Object.values(state.ppe).every(Boolean) &&
          Object.values(state.safetyChecks).every(Boolean)
        );
      case 3:
        return Object.values(state.isolation).every(Boolean);
      case 4:
        return Object.values(state.inspectedZones).every(Boolean);
      case 5:
        return Object.values(state.maintenance).every(Boolean);
      case 6:
        return Object.values(state.meggerParts).every(Boolean);
      case 7:
        return state.wiringVerified;
      case 8:
        return Object.values(state.preTest).every(Boolean);
      case 9:
        return state.testRun.completed;
      case 10:
        return state.testRun.completed;
      case 11:
        return (
          state.completion.discharged &&
          state.completion.removedLine &&
          (!state.connections.GUARD || state.completion.removedGuard) &&
          state.completion.removedEarth &&
          state.completion.returnCleared
        );
      default:
        return true;
    }
  }

  function goToStep(targetStep) {
    if (targetStep < 1 || targetStep > 12) return;
    if (targetStep > state.highestStep) {
      if (!canAdvanceFrom(state.currentStep)) {
        setFeedback(
          "error",
          "Safety / Procedure Interlock Active",
          `Complete all mandatory actions in Step ${state.currentStep} (${STEP_TITLES[state.currentStep - 1]}) before advancing.`
        );
        render();
        return;
      }
    }
    state.currentStep = targetStep;
    if (targetStep > state.highestStep) state.highestStep = targetStep;
    state.showHint = false;

    const hints = {
      1: "Click equipment on the diagram to inspect the lab setup, select your bushing/condition, and confirm readiness.",
      2: "Don all 4 PPE items in the workbench tray and confirm all 4 safety checklist statements.",
      3: "Isolate the transformer strictly in order: Circuit Breaker -> Isolator -> LOTO -> Voltage Check -> Earthing Stick.",
      4: "Click each of the 5 inspection zones on the highlighted bushing and record your visual observation.",
      5: "Select the soft brush, lint-free cleaner cloth, dry cloth, and torque wrench in sequence to service the bushing.",
      6: "Click each Megger terminal (LINE, EARTH, GUARD) and Control Panel item to review its function.",
      7: "Lift temporary earth on the tested terminal, then click a Megger terminal (LINE/EARTH/GUARD) and click its target node on the transformer.",
      8: "Verify isolation, prior discharge, lead security, and equipment-appropriate voltage settings.",
      9: "Choose test mode & voltage, then click START TEST on the Megger console and wait for completion.",
      10: "Review the measured MΩ/GΩ readings, DAR & PI ratios, and configured assessment status.",
      11: "Apply the Discharge Stick first, then disconnect LINE, GUARD (if used), and EARTH last, and confirm return-to-service clearance.",
      12: "Review your maintenance checklist, test summary, and procedural accuracy log."
    };
    setFeedback("info", STEP_TITLES[targetStep - 1], hints[targetStep]);
    render();
  }

  /* ==========================================================================
     Interactive Step Actions
     ========================================================================== */
  function handleEquipmentClick(key) {
    if (state.currentStep === 1) {
      state.inspectedItems[key] = true;
      const desc = {
        transformer: "Main Power Transformer Tank & Conservator: Houses core, windings, and mineral oil. Solidly grounded to the substation earth mat.",
        hv: `HV Condenser Bushings (HV-A, HV-B, HV-C): Bring 132 kV leads out through the grounded tank using concentric grading foils and weather sheds.`,
        lv: "LV Secondary Bushings (LV-a, LV-b, LV-c, LV-n): Carry secondary phase and neutral currents at 11 kV class.",
        switchgear: "Bay Switchgear (Circuit Breaker & Isolator): Provides load interruption and visible air-gap isolation prior to maintenance.",
        megger: "Digital Megger Tester: Applies regulated DC voltage across LINE and EARTH (with optional GUARD) to measure MΩ / GΩ insulation resistance.",
        tools: "PPE & Maintenance Kit: Insulated gloves, helmet, arc shield, soft brush, lint-free wipes, torque wrench, and discharge stick."
      };
      setFeedback("success", "Component Identified", desc[key] || "Equipment inspected.");
      render();
      return;
    }

    // Step 4: Visual Inspection Zones
    if (state.currentStep === 4 && ["sheds", "flange", "sightGlass", "terminal", "earthing"].includes(key)) {
      state.selectedZone = key;
      const cond = CONDITIONS[state.condition];
      const zoneLabels = {
        sheds: "Weather Sheds & Creepage Surface",
        flange: "Mounting Flange & Gasket Seal",
        sightGlass: "Oil Level Sight Glass / Breather",
        terminal: "Top Terminal Clamp & Stud",
        earthing: "Tank Earthing Strap & Test Tap"
      };
      setFeedback(
        "info",
        `Inspecting: ${zoneLabels[key]}`,
        `Observe the visual detail on the diagram (${cond.visual[key]}), then select the matching finding in the Step 4 panel.`
      );
      render();
      return;
    }

    // Step 5: Applying selected maintenance tool onto bushing
    if (state.currentStep === 5 && (key === "sheds" || key === "terminal" || key === "bushing_body")) {
      applyMaintenanceTool();
    }
  }

  function applyMaintenanceTool() {
    const t = state.activeTool;
    if (!t) {
      setFeedback("warning", "Select a Tool First", "Pick a cleaning or maintenance tool from the workbench tray below the diagram.");
      render();
      return;
    }
    if (t === "wire_brush") {
      logMistake(5, "Attempted to use a metallic wire brush on glazed bushing sheds.");
      setFeedback(
        "error",
        "Incorrect Tool Warning!",
        "Never use a metallic wire brush on porcelain or composite sheds—it scratches the protective glaze and accelerates surface tracking. Select the Soft Non-Metallic Brush instead."
      );
      render();
      return;
    }
    if (t === "soft_brush") {
      state.maintenance.brushed = true;
      setFeedback("success", "Loose Dust Removed", "Soft non-metallic brush removed dry surface dust without damaging the glaze.");
    } else if (t === "cleaner_cloth") {
      if (!state.maintenance.brushed) {
        setFeedback("warning", "Brush Dry Dust First", "Best practice: use the Soft Brush before wet wiping so grit does not smear across the sheds.");
      } else {
        state.maintenance.wiped = true;
        setFeedback("success", "Sheds Cleaned", "Approved insulating cleaner cloth wiped away grime and conductive pollutants from top to bottom.");
      }
    } else if (t === "dry_cloth") {
      if (!state.maintenance.wiped) {
        setFeedback("warning", "Wet Clean First", "Use the Lint-Free Cleaner Cloth before final dry polishing.");
      } else {
        state.maintenance.dried = true;
        setFeedback("success", "Surface Dried & Polished", "Bushing sheds are now dry and clean, restoring surface creepage integrity.");
      }
    } else if (t === "torque_wrench") {
      state.maintenance.torqued = true;
      setFeedback("success", "Terminal Hardware Inspected", "Top terminal clamp and earthing/test-tap hardware checked and secured to specification.");
    }
    render();
  }

  function handleIsolationAction(action) {
    const iso = state.isolation;
    if (action === "cb") {
      if (iso.cbOpen) return;
      iso.cbOpen = true;
      setFeedback("success", "Circuit Breaker Opened", "Load and magnetizing current interrupted safely. Now open the Isolator.");
    } else if (action === "isolator") {
      if (!iso.cbOpen) {
        logMistake(3, "Attempted to open Isolator before opening the Circuit Breaker.");
        setFeedback(
          "error",
          "Switching Interlock Violation!",
          "Dangerous Error: Never open an off-load isolator while the Circuit Breaker is CLOSED! Open the Circuit Breaker first."
        );
        render();
        return;
      }
      iso.isolatorOpen = true;
      setFeedback("success", "Isolator Opened", "Visible air-gap isolation established. Next, apply Lockout/Tagout (LOTO).");
    } else if (action === "loto") {
      if (!iso.isolatorOpen) {
        logMistake(3, "Attempted to apply LOTO before opening Isolator.");
        setFeedback("error", "Sequence Error", "Open both the Circuit Breaker and Isolator before applying LOTO padlocks and tags.");
        render();
        return;
      }
      iso.lotoApplied = true;
      setFeedback("success", "LOTO Applied", "Padlock and 'DO NOT OPERATE' tag secured. Next, verify absence of voltage.");
    } else if (action === "voltage") {
      if (!iso.lotoApplied) {
        logMistake(3, "Attempted voltage verification before LOTO.");
        setFeedback("error", "Sequence Error", "Complete CB opening, Isolator opening, and LOTO before approaching with the voltage detector.");
        render();
        return;
      }
      iso.voltageChecked = true;
      setFeedback("success", "Absence of Voltage Verified (0.0 kV)", "Calibrated HV detector confirms zero voltage on all terminals. Now apply Temporary Earthing.");
    } else if (action === "earth") {
      if (!iso.voltageChecked) {
        logMistake(3, "Attempted earthing before verifying absence of voltage.");
        setFeedback("error", "Safety Interlock Violation!", "Always verify absence of voltage (0.0 kV) BEFORE applying a temporary earthing stick!");
        render();
        return;
      }
      iso.earthed = true;
      setFeedback("success", "Transformer Discharged & Earthed", "Residual charge safely bled to the substation earth mat. You may proceed to Step 4.");
    }
    render();
  }

  function handleTargetNodeClick(nodeId) {
    if (state.currentStep !== 7) return;

    if (!state.tempEarthLiftedForTest) {
      logMistake(7, "Attempted to connect Megger leads while temporary earthing clamp was still attached to the test terminal.");
      setFeedback(
        "error",
        "Temporary Earth Still Attached",
        "Lift the temporary earthing clamp from the tested bushing terminal first (using the Step 7 toggle) so the Megger does not read a dead short to ground."
      );
      render();
      return;
    }

    const jack = state.selectedMeggerJack;
    if (!jack) {
      setFeedback("warning", "Select a Megger Terminal First", "Click LINE (Red), EARTH (Black), or GUARD (Blue) on the Megger instrument before clicking a transformer terminal.");
      render();
      return;
    }

    // Validate connection logic
    const selectedBushing = state.bushingId;
    let valid = false;
    let errMsg = "";

    if (nodeId === "LIVE_BUSBAR") {
      errMsg = "Never connect a Megger lead to the overhead bay busbar! Connect only to the isolated transformer bushing under test.";
    } else if (jack === "LINE") {
      if (nodeId === selectedBushing) {
        valid = true;
      } else if (nodeId === "TANK_EARTH") {
        errMsg = "Incorrect LINE connection: Connecting LINE to Tank Earth creates a direct short circuit when EARTH is also on the tank. Connect LINE to the selected bushing terminal (" + selectedBushing + ").";
      } else if (nodeId === "GUARD_COLLAR") {
        errMsg = "Incorrect LINE connection: The collar around the shed is for the GUARD lead. Connect LINE to the top conductor stud of " + selectedBushing + ".";
      } else {
        errMsg = `You selected ${selectedBushing} for testing, but clicked ${nodeId}. Connect LINE to ${selectedBushing} (or switch your target bushing in Step 1).`;
      }
    } else if (jack === "EARTH") {
      if (nodeId === "TANK_EARTH") {
        valid = true;
      } else if (nodeId.startsWith("HV-") || nodeId.startsWith("LV-")) {
        errMsg = "Incorrect EARTH connection: EARTH (-) must connect to the grounded Transformer Tank / Mounting Flange, not the bushing conductor terminal.";
      } else {
        errMsg = "Connect EARTH (-) to the grounded Transformer Tank Earth point.";
      }
    } else if (jack === "GUARD") {
      if (nodeId === "GUARD_COLLAR") {
        valid = true;
      } else if (nodeId === "TANK_EARTH") {
        errMsg = "Connecting GUARD directly to Tank Earth bypasses its surface-leakage isolation purpose. Connect GUARD to the Bushing Guard Collar (or leave optional GUARD disconnected).";
      } else {
        errMsg = "GUARD connects to the conductive Guard Collar around the bushing shed to shunt surface leakage current.";
      }
    }

    if (!valid) {
      logMistake(7, `Wrong wiring: ${jack} -> ${nodeId}`);
      state.wrongWireFlash = { jack, nodeId };
      setFeedback("error", "Incorrect Wiring Connection", errMsg);
      render();
      setTimeout(() => {
        state.wrongWireFlash = null;
        render();
      }, 1800);
      return;
    }

    state.connections[jack] = nodeId;
    state.selectedMeggerJack = null;
    state.wiringVerified = false;
    setFeedback("success", `${jack} Lead Connected`, `${jack} lead securely connected to ${NODE_POSITIONS[nodeId].label}.`);
    render();
  }

  function verifyWiring() {
    if (!state.tempEarthLiftedForTest) {
      logMistake(7, "Tried verifying wiring without lifting temporary earth from test terminal.");
      setFeedback("error", "Temporary Earth Active", "Lift the temporary earth clamp from the tested bushing terminal before verifying Megger wiring.");
      render();
      return;
    }
    if (!state.connections.LINE || !state.connections.EARTH) {
      logMistake(7, "Attempted wiring verification with missing LINE or EARTH lead.");
      const missing = [];
      if (!state.connections.LINE) missing.push("LINE to " + state.bushingId);
      if (!state.connections.EARTH) missing.push("EARTH to Transformer Tank Earth");
      setFeedback("error", "Incomplete Wiring", `Missing mandatory connection(s): ${missing.join(" and ")}.`);
      render();
      return;
    }
    state.wiringVerified = true;
    const guardNote = state.connections.GUARD
      ? "GUARD collar is also connected to shunt surface leakage."
      : "Optional GUARD lead is not connected (total bulk + surface IR will be measured).";
    setFeedback("success", "Wiring Verified Successfully", `LINE -> ${state.bushingId} and EARTH -> Tank Ground verified. ${guardNote} Proceed to Step 8.`);
    render();
  }

  /* ==========================================================================
     Megger Test Execution (Step 9)
     ========================================================================== */
  function startMeggerTest() {
    if (state.currentStep !== 9) {
      logMistake(state.currentStep, "Attempted to start Megger test before reaching Step 9.");
      setFeedback("error", "Safety Interlock Blocked Start", "Complete safety checks, isolation, wiring, and pre-test verification (Steps 1–8) before starting the Megger test.");
      render();
      return;
    }
    if (!state.wiringVerified || !Object.values(state.preTest).every(Boolean)) {
      logMistake(9, "Attempted to start test without verified wiring or pre-test checks.");
      setFeedback("error", "Pre-Test Checks Incomplete", "Ensure Step 7 wiring and Step 8 pre-test checks are complete before energizing DC output.");
      render();
      return;
    }
    if (state.testRun.running) return;

    const prof = EQUIPMENT_PROFILES[state.equipmentProfile];
    if (!prof.recommendedVoltages.includes(Number(state.testVoltageV))) {
      logMistake(9, `Selected non-recommended voltage (${state.testVoltageV} V) for ${prof.label}.`);
      setFeedback(
        "warning",
        "Voltage Selection Advisory",
        `Note: ${state.testVoltageV} V DC is outside the typical illustrative range (${prof.recommendedVoltages.join(" / ")} V) for ${prof.label}. Test is running so you can observe behavior, but always match OEM specifications in practice.`
      );
    } else {
      setFeedback("info", "Megger HV DC Test Running", "Applying simulated DC potential... Observe the R(t) curve rising as capacitive and absorption currents decay.");
    }

    const targetSec = state.testMode === "PI" ? 600 : 60;
    state.testRun = {
      running: true,
      completed: false,
      aborted: false,
      elapsedSec: 0,
      targetSec,
      currentMOhm: computeIR(1, true),
      r15: null,
      r30: null,
      r60: null,
      r600: null,
      series: [{ t: 0, r: computeIR(0, false) }]
    };
    state.completion.stopped = false;
    state.completion.discharged = false;

    clearInterval(testTimerId);
    const tickMs = 180;
    const secPerTick = state.testMode === "PI" ? 12 : Math.max(1, Number(state.simSpeed) * 0.25);

    testTimerId = setInterval(() => {
      if (!state.testRun.running) {
        clearInterval(testTimerId);
        return;
      }
      const prevT = state.testRun.elapsedSec;
      const nextT = Math.min(targetSec, Math.round(prevT + secPerTick));
      state.testRun.elapsedSec = nextT;

      // Fill intermediate milestone timestamps cleanly
      for (let t = prevT + 1; t <= nextT; t++) {
        const val = computeIR(t, false);
        if (t === 15 && state.testRun.r15 === null) state.testRun.r15 = val;
        if (t === 30 && state.testRun.r30 === null) state.testRun.r30 = val;
        if (t === 60 && state.testRun.r60 === null) state.testRun.r60 = val;
        if (t === 600 && state.testRun.r600 === null) state.testRun.r600 = val;
        if (t % (targetSec === 600 ? 15 : 2) === 0 || t === targetSec) {
          state.testRun.series.push({ t, r: val });
        }
      }

      state.testRun.currentMOhm = computeIR(nextT, true);

      if (nextT >= targetSec) {
        clearInterval(testTimerId);
        state.testRun.running = false;
        state.testRun.completed = true;
        state.testRun.currentMOhm = computeIR(targetSec, false);
        state.completion.stopped = true;
        setFeedback(
          "success",
          "Simulated Megger Test Complete",
          `60s reading: ${formatIR(state.testRun.r60)}${state.testRun.r600 ? ` | 600s reading: ${formatIR(state.testRun.r600)}` : ""}. Click 'Next Step' to analyze Observations & Results.`
        );
      }
      render();
    }, tickMs);

    render();
  }

  function stopMeggerTest() {
    if (!state.testRun.running) return;
    clearInterval(testTimerId);
    state.testRun.running = false;
    state.testRun.aborted = true;
    state.completion.stopped = true;
    setFeedback(
      "warning",
      "Test Stopped Early",
      "You stopped the test before completion. Re-run the full cycle to capture valid DAR/PI readings before advancing to Step 10."
    );
    render();
  }

  /* ==========================================================================
     Step 11 Safe Discharge & Lead Removal
     ========================================================================== */
  function startDischarge() {
    if (state.testRun.running) {
      setFeedback("error", "Stop Megger First", "Stop the Megger test before applying the discharge stick.");
      return;
    }
    if (state.completion.discharged || state.completion.discharging) return;

    state.completion.discharging = true;
    state.completion.dischargeProgress = 0;
    setFeedback("info", "Discharging Stored Capacitive Energy...", "Holding earthing/discharge stick on bushing terminal until residual DC voltage reaches 0 V.");
    render();

    clearInterval(dischargeTimerId);
    dischargeTimerId = setInterval(() => {
      state.completion.dischargeProgress += 34;
      if (state.completion.dischargeProgress >= 100) {
        clearInterval(dischargeTimerId);
        state.completion.discharging = false;
        state.completion.dischargeProgress = 100;
        state.completion.discharged = true;
        setFeedback("success", "Bushing Safely Discharged (0 V)", "Capacitive and absorption charge bled safely to earth. Now disconnect LINE first, GUARD next (if used), and EARTH last.");
      }
      render();
    }, 380);
  }

  function removeLead(which) {
    const c = state.completion;
    if (!c.discharged) {
      logMistake(11, `Attempted to remove ${which} lead BEFORE discharging the bushing!`);
      setFeedback(
        "error",
        "CRITICAL SAFETY VIOLATION: Undischarged Test Object!",
        "Never touch or disconnect Megger leads before discharging stored HV DC charge with the earthing stick!"
      );
      render();
      return;
    }
    if (which === "LINE") {
      c.removedLine = true;
      setFeedback("success", "LINE Lead Disconnected", "LINE lead safely removed from the discharged bushing terminal.");
    } else if (which === "GUARD") {
      if (!c.removedLine) {
        logMistake(11, "Removed GUARD before removing LINE lead.");
        setFeedback("error", "Lead Removal Sequence Error", "Disconnect the LINE lead first, then GUARD, and EARTH last.");
        render();
        return;
      }
      c.removedGuard = true;
      setFeedback("success", "GUARD Lead Disconnected", "GUARD lead safely removed. Now disconnect the EARTH lead last.");
    } else if (which === "EARTH") {
      if (!c.removedLine || (state.connections.GUARD && !c.removedGuard)) {
        logMistake(11, "Attempted to remove EARTH lead before removing LINE/GUARD.");
        setFeedback(
          "error",
          "Incorrect Lead Removal Sequence!",
          "Always disconnect LINE (and GUARD) BEFORE removing the EARTH reference lead!"
        );
        render();
        return;
      }
      c.removedEarth = true;
      setFeedback("success", "EARTH Lead Disconnected Last", "All test leads safely removed. Confirm return-to-service equipment clearance.");
    }
    render();
  }

  function saveCurrentRun() {
    if (!state.testRun.completed) return;
    const r60 = state.testRun.r60;
    const r30 = state.testRun.r30;
    const r600 = state.testRun.r600;
    const dar = r30 ? (r60 / r30).toFixed(2) : "--";
    const pi = r600 && r60 ? (r600 / r60).toFixed(2) : "--";
    const pass = r60 >= state.thresholdMOhm;

    state.savedRuns.push({
      id: state.savedRuns.length + 1,
      bushing: state.bushingId,
      condition: CONDITIONS[state.condition].label,
      voltage: `${state.testVoltageV} V`,
      temp: `${state.tempC} °C / ${state.humidityPct}%`,
      r60: formatIR(r60),
      dar,
      pi,
      status: pass ? "Meets Criterion" : "Below Criterion"
    });
    setFeedback("success", "Run Recorded", "Added this simulated test run to your session log below.");
    render();
  }

  /* ==========================================================================
     SVG 2D Substation Laboratory Renderer
     ========================================================================== */
  function buildSubstationSVG() {
    const iso = state.isolation;
    const cond = CONDITIONS[state.condition];
    const isEnergized = !iso.cbOpen || !iso.isolatorOpen;
    const cleaned = state.maintenance.brushed && state.maintenance.wiped && state.maintenance.dried;
    const activeB = state.bushingId;
    const activeNode = NODE_POSITIONS[activeB] || NODE_POSITIONS["HV-A"];

    // Helper for 3 HV bushings
    const hvIds = ["HV-A", "HV-B", "HV-C"];
    const hvBushingsSvg = hvIds
      .map((id, i) => {
        const cx = 295 + i * 70;
        const isSel = activeB === id;
        const shedFill = state.bushingMaterial === "rip" ? "#cbd5e1" : state.bushingMaterial === "oip" ? "#b45309" : "#9a3412";
        const shedStroke = isSel ? "#f37021" : "#475569";

        // Defect overlays if this bushing is selected
        let defectOverlay = "";
        if (isSel) {
          if (state.condition === "contaminated" && !cleaned) {
            defectOverlay = `
              <g opacity="0.88">
                <circle cx="${cx - 6}" cy="132" r="2.2" fill="#57534e"/>
                <circle cx="${cx + 7}" cy="144" r="2.5" fill="#44403c"/>
                <circle cx="${cx - 5}" cy="160" r="2.1" fill="#57534e"/>
                <circle cx="${cx + 6}" cy="176" r="2.3" fill="#44403c"/>
                <path d="M${cx - 8} 138 Q${cx} 152 ${cx + 5} 170" stroke="#78716c" stroke-width="1.6" fill="none" stroke-dasharray="3 2"/>
              </g>`;
          } else if (state.condition === "moisture" && !cleaned) {
            defectOverlay = `
              <g opacity="0.9">
                <circle cx="${cx - 7}" cy="135" r="2.4" fill="#0284c7"/>
                <circle cx="${cx + 7}" cy="150" r="2.6" fill="#0ea5e9"/>
                <circle cx="${cx - 6}" cy="168" r="2.3" fill="#0284c7"/>
                <circle cx="${cx + 6}" cy="184" r="2.2" fill="#0ea5e9"/>
              </g>`;
          } else if (state.condition === "aged") {
            defectOverlay = `
              <g>
                <path d="M${cx - 5} 135 L${cx + 4} 151 L${cx - 2} 166" stroke="#1e293b" stroke-width="1.6" fill="none"/>
                <ellipse cx="${cx}" cy="204" rx="18" ry="4" fill="#b45309" opacity="0.65"/>
              </g>`;
          }
        }

        // Guard collar graphic on selected bushing
        const guardCollar =
          isSel && (state.currentStep >= 7 || state.connections.GUARD)
            ? `<g class="svg-terminal-node" data-node="GUARD_COLLAR">
                 <rect x="${cx - 17}" y="191" width="34" height="7" rx="2" fill="#2563eb" stroke="#ffffff" stroke-width="1.2"/>
                 <title>Bushing Guard Collar (for GUARD lead)</title>
               </g>`
            : "";

        return `
          <g class="svg-clickable" data-equip="${isSel && state.currentStep === 4 ? "sheds" : "hv"}" data-bushing="${id}">
            ${isSel ? `<rect x="${cx - 22}" y="86" width="44" height="126" rx="8" class="svg-selected-ring"/>` : ""}
            <!-- Top terminal stud -->
            <rect x="${cx - 4}" y="92" width="8" height="16" rx="2" fill="#d97706" stroke="#78350f" stroke-width="1"/>
            <circle cx="${cx}" cy="98" r="7" fill="${isSel ? "#f37021" : "#f59e0b"}" stroke="#78350f" stroke-width="1.5" class="svg-terminal-node" data-node="${id}"/>
            <!-- Oil cap -->
            <rect x="${cx - 10}" y="108" width="20" height="10" rx="2" fill="#64748b" stroke="#334155"/>
            <!-- Weather sheds -->
            <polygon points="${cx - 15},124 ${cx + 15},124 ${cx + 11},132 ${cx - 11},132" fill="${shedFill}" stroke="${shedStroke}" stroke-width="1"/>
            <polygon points="${cx - 17},136 ${cx + 17},136 ${cx + 12},144 ${cx - 12},144" fill="${shedFill}" stroke="${shedStroke}" stroke-width="1"/>
            <polygon points="${cx - 16},148 ${cx + 16},148 ${cx + 12},156 ${cx - 12},156" fill="${shedFill}" stroke="${shedStroke}" stroke-width="1"/>
            <polygon points="${cx - 18},160 ${cx + 18},160 ${cx + 13},168 ${cx - 13},168" fill="${shedFill}" stroke="${shedStroke}" stroke-width="1"/>
            <polygon points="${cx - 17},172 ${cx + 17},172 ${cx + 13},180 ${cx - 13},180" fill="${shedFill}" stroke="${shedStroke}" stroke-width="1"/>
            <polygon points="${cx - 19},184 ${cx + 19},184 ${cx + 14},193 ${cx - 14},193" fill="${shedFill}" stroke="${shedStroke}" stroke-width="1"/>
            <!-- Mounting flange -->
            <rect x="${cx - 20}" y="198" width="40" height="10" rx="2" fill="#475569" stroke="#1e293b"/>
            ${guardCollar}
            ${defectOverlay}
            <text x="${cx}" y="82" text-anchor="middle" font-size="11" font-weight="700" fill="${isSel ? "#d95b10" : "#1e4e79"}">${id}</text>
          </g>
        `;
      })
      .join("");

    // LV bushings
    const lvIds = ["LV-a", "LV-b", "LV-c", "LV-n"];
    const lvBushingsSvg = lvIds
      .map((id, i) => {
        const cx = 525 + i * 35;
        const isSel = activeB === id;
        return `
          <g class="svg-clickable" data-equip="lv" data-bushing="${id}">
            ${isSel ? `<rect x="${cx - 14}" y="142" width="28" height="72" rx="6" class="svg-selected-ring"/>` : ""}
            <circle cx="${cx}" cy="152" r="5.5" fill="${isSel ? "#f37021" : "#eab308"}" stroke="#78350f" stroke-width="1.2" class="svg-terminal-node" data-node="${id}"/>
            <rect x="${cx - 7}" y="160" width="14" height="44" rx="3" fill="#7c2d12" stroke="#431407" stroke-width="1"/>
            <rect x="${cx - 10}" y="168" width="20" height="4" rx="1" fill="#9a3412"/>
            <rect x="${cx - 10}" y="179" width="20" height="4" rx="1" fill="#9a3412"/>
            <rect x="${cx - 10}" y="190" width="20" height="4" rx="1" fill="#9a3412"/>
            <rect x="${cx - 11}" y="202" width="22" height="6" rx="1" fill="#475569"/>
            <text x="${cx}" y="139" text-anchor="middle" font-size="10" font-weight="700" fill="${isSel ? "#d95b10" : "#1e4e79"}">${id}</text>
          </g>
        `;
      })
      .join("");

    // Dynamic Megger Lead Wires
    function drawWire(startKey, endKey, color, isDashed) {
      if (!endKey || !NODE_POSITIONS[endKey]) return "";
      const s = NODE_POSITIONS[startKey];
      const e = NODE_POSITIONS[endKey];
      const midX = (s.x + e.x) / 2 + 25;
      const midY = Math.min(s.y, e.y) - 35;
      return `<path d="M ${s.x} ${s.y} Q ${midX} ${midY} ${e.x} ${e.y}" fill="none" stroke="${color}" stroke-width="3.6" stroke-linecap="round" ${isDashed ? 'stroke-dasharray="7 5"' : ""}/>
              <circle cx="${e.x}" cy="${e.y}" r="5.5" fill="${color}" stroke="#ffffff" stroke-width="1.5"/>`;
    }

    const lineWire = !state.completion.removedLine ? drawWire("LINE_JACK", state.connections.LINE, "#dc2626", false) : "";
    const earthWire = !state.completion.removedEarth ? drawWire("EARTH_JACK", state.connections.EARTH, "#111827", false) : "";
    const guardWire = !state.completion.removedGuard ? drawWire("GUARD_JACK", state.connections.GUARD, "#2563eb", false) : "";
    const wrongWire = state.wrongWireFlash
      ? drawWire(`${state.wrongWireFlash.jack}_JACK`, state.wrongWireFlash.nodeId, "#ef4444", true)
      : "";

    // Sight glass oil color
    const oilFill = state.condition === "aged" ? "#78350f" : state.condition === "moisture" ? "#0284c7" : "#f59e0b";
    const oilHeight = state.condition === "aged" ? 10 : 20;

    return `
      <svg id="substation-svg" viewBox="0 0 820 465" role="img" aria-label="Interactive 2D Substation Transformer Laboratory">
        <defs>
          <linearGradient id="tankGrad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stop-color="#64748b"/>
            <stop offset="100%" stop-color="#334155"/>
          </linearGradient>
          <linearGradient id="skyGrad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stop-color="#e0f2fe"/>
            <stop offset="100%" stop-color="#f8fafc"/>
          </linearGradient>
        </defs>

        <!-- Substation Bay Backdrop & Concrete Pad -->
        <rect x="0" y="0" width="820" height="395" fill="url(#skyGrad)"/>
        <rect x="0" y="395" width="820" height="70" fill="#cbd5e1"/>
        <rect x="190" y="382" width="465" height="20" rx="3" fill="#94a3b8" stroke="#64748b"/>
        <!-- Earth Grid Line -->
        <line x1="25" y1="432" x2="795" y2="432" stroke="#15803d" stroke-width="4" stroke-dasharray="10 4"/>
        <text x="35" y="450" font-size="11" font-weight="700" fill="#14532d">SUBSTATION EARTH GRID (0 Ω REF)</text>

        <!--Overhead Busbar & Bay Switchgear (Left) -->
        <g class="svg-clickable" data-equip="switchgear">
          <rect x="20" y="42" width="180" height="8" rx="4" fill="${isEnergized ? "#dc2626" : "#64748b"}" class="svg-terminal-node" data-node="LIVE_BUSBAR"/>
          <text x="24" y="33" font-size="11" font-weight="700" fill="${isEnergized ? "#b91c1c" : "#15803d"}">
            132 kV BUSBAR: ${isEnergized ? "ENERGIZED" : "ISOLATED (0 kV)"}
          </text>

          <!-- Circuit Breaker CB-52 -->
          <rect x="30" y="75" width="76" height="58" rx="6" fill="#ffffff" stroke="${iso.cbOpen ? "#15803d" : "#dc2626"}" stroke-width="2.5"/>
          <text x="68" y="94" text-anchor="middle" font-size="10.5" font-weight="700" fill="#1e293b">BREAKER CB</text>
          <rect x="44" y="102" width="48" height="20" rx="4" fill="${iso.cbOpen ? "#dcfce7" : "#fee2e2"}"/>
          <text x="68" y="116" text-anchor="middle" font-size="11" font-weight="800" fill="${iso.cbOpen ? "#15803d" : "#b91c1c"}">${iso.cbOpen ? "OPEN" : "CLOSED"}</text>

          <!-- Line down from Busbar to CB -->
          <line x1="68" y1="50" x2="68" y2="75" stroke="#475569" stroke-width="3"/>
          <!-- Line from CB to Isolator -->
          <line x1="106" y1="104" x2="132" y2="104" stroke="#475569" stroke-width="3"/>

          <!-- Isolator ISO-89 -->
          <rect x="132" y="75" width="84" height="58" rx="6" fill="#ffffff" stroke="${iso.isolatorOpen ? "#15803d" : "#dc2626"}" stroke-width="2.5"/>
          <text x="174" y="94" text-anchor="middle" font-size="10.5" font-weight="700" fill="#1e293b">ISOLATOR</text>
          <line x1="145" y1="117" x2="${iso.isolatorOpen ? "165" : "195"}" y2="${iso.isolatorOpen ? "100" : "117"}" stroke="${iso.isolatorOpen ? "#15803d" : "#b91c1c"}" stroke-width="3.5" stroke-linecap="round"/>
          <circle cx="145" cy="117" r="3.5" fill="#334155"/>
          <circle cx="195" cy="117" r="3.5" fill="#334155"/>
          <text x="174" y="129" text-anchor="middle" font-size="9.5" font-weight="700" fill="${iso.isolatorOpen ? "#15803d" : "#b91c1c"}">${iso.isolatorOpen ? "OPEN" : "CLOSED"}</text>

          <!-- LOTO Tag -->
          ${
            iso.lotoApplied
              ? `<g transform="translate(178,138)">
                   <rect x="0" y="0" width="54" height="22" rx="4" fill="#dc2626" stroke="#ffffff" stroke-width="1.5"/>
                   <text x="27" y="14" text-anchor="middle" font-size="9.5" font-weight="800" fill="#ffffff">LOTO LOCK</text>
                 </g>`
              : ""
          }
          <!-- Overhead lead to HV bushings -->
          <path d="M 216 104 L 245 104 L 245 64 L 295 64 L 295 92" fill="none" stroke="${isEnergized ? "#dc2626" : "#64748b"}" stroke-width="2.4" stroke-dasharray="${iso.isolatorOpen ? "5 4" : "none"}"/>
        </g>

        <!-- Cooling Radiator Banks (Left of Tank) -->
        <g class="svg-clickable" data-equip="transformer">
          <rect x="206" y="236" width="52" height="122" rx="4" fill="#475569" stroke="#1e293b" stroke-width="1.5"/>
          <line x1="215" y1="242" x2="215" y2="352" stroke="#94a3b8" stroke-width="3"/>
          <line x1="224" y1="242" x2="224" y2="352" stroke="#94a3b8" stroke-width="3"/>
          <line x1="233" y1="242" x2="233" y2="352" stroke="#94a3b8" stroke-width="3"/>
          <line x1="242" y1="242" x2="242" y2="352" stroke="#94a3b8" stroke-width="3"/>
          <line x1="251" y1="242" x2="251" y2="352" stroke="#94a3b8" stroke-width="3"/>
          <text x="232" y="372" text-anchor="middle" font-size="9.5" font-weight="700" fill="#334155">RADIATORS</text>
        </g>

        <!-- Conservator Tank & Sight Glass -->
        <g class="svg-clickable" data-equip="${state.currentStep === 4 ? "sightGlass" : "transformer"}">
          <rect x="195" y="176" width="70" height="32" rx="14" fill="#64748b" stroke="#1e293b" stroke-width="1.8"/>
          <line x1="230" y1="208" x2="230" y2="230" stroke="#334155" stroke-width="4"/>
          <!-- Oil Sight Glass -->
          <rect x="205" y="182" width="12" height="20" rx="2" fill="#ffffff" stroke="#0f172a"/>
          <rect x="207" y="${201 - oilHeight + 1}" width="8" height="${oilHeight - 2}" fill="${oilFill}"/>
          <text x="230" y="170" text-anchor="middle" font-size="9.5" font-weight="700" fill="#1e4e79">CONSERVATOR</text>
        </g>

        <!-- Main Power Transformer Steel Tank -->
        <g class="svg-clickable" data-equip="transformer">
          <rect x="258" y="208" width="390" height="174" rx="6" fill="url(#tankGrad)" stroke="#1e293b" stroke-width="2.2"/>
          <rect x="253" y="203" width="400" height="10" rx="2" fill="#475569" stroke="#1e293b"/>
          <text x="453" y="292" text-anchor="middle" font-size="16" font-weight="800" fill="#f8fafc" letter-spacing="0.8">SUBSTATION POWER TRANSFORMER</text>
          <text x="453" y="314" text-anchor="middle" font-size="11.5" fill="#cbd5e1">132 / 11 kV &bull; ${EQUIPMENT_PROFILES[state.equipmentProfile].label}</text>
          <rect x="370" y="328" width="166" height="24" rx="4" fill="#1e293b" stroke="#64748b"/>
          <text x="453" y="344" text-anchor="middle" font-size="10.5" font-weight="700" fill="#38bdf8">CONDITION: ${cond.label.toUpperCase()}</text>
        </g>

        <!-- Tank Earth Grounding Connection (Target Node TANK_EARTH) -->
        <g class="svg-terminal-node svg-clickable" data-node="TANK_EARTH" data-equip="${state.currentStep === 4 ? "earthing" : "transformer"}">
          <line x1="482" y1="365" x2="482" y2="432" stroke="#15803d" stroke-width="5"/>
          <circle cx="482" cy="365" r="9" fill="#16a34a" stroke="#ffffff" stroke-width="2"/>
          <text x="482" y="423" text-anchor="middle" font-size="10" font-weight="800" fill="#14532d">TANK EARTH</text>
        </g>

        <!-- HV & LV Bushings -->
        ${hvBushingsSvg}
        ${lvBushingsSvg}

        <!-- Temporary Earthing Stick Graphic (when earthed & not lifted) -->
        ${
          iso.earthed && !state.tempEarthLiftedForTest
            ? `<g>
                 <path d="M ${activeNode.x} ${activeNode.y} L ${activeNode.x - 32} 260 L ${activeNode.x - 32} 432" fill="none" stroke="#16a34a" stroke-width="3" stroke-dasharray="4 3"/>
                 <rect x="${activeNode.x - 62}" y="252" width="66" height="18" rx="4" fill="#15803d" stroke="#ffffff"/>
                 <text x="${activeNode.x - 29}" y="264" text-anchor="middle" font-size="9" font-weight="700" fill="#ffffff">TEMP EARTH</text>
               </g>`
            : ""
        }

        <!-- Discharge Stick Animation in Step 11 -->
        ${
          state.completion.discharging || state.completion.discharged
            ? `<g transform="translate(${activeNode.x + 12}, 62)">
                 <line x1="0" y1="36" x2="36" y2="2" stroke="#f59e0b" stroke-width="4" stroke-linecap="round"/>
                 <circle cx="0" cy="36" r="6" fill="${state.completion.discharging ? "#ef4444" : "#22c55e"}"/>
                 <text x="42" y="14" font-size="10" font-weight="800" fill="${state.completion.discharging ? "#b91c1c" : "#15803d"}">
                   ${state.completion.discharging ? "DISCHARGING..." : "DISCHARGED 0V"}
                 </text>
               </g>`
            : ""
        }

        <!-- In-Scene Megger Jack Dock (Bottom Right) -->
        <g class="svg-clickable" data-equip="megger">
          <rect x="630" y="372" width="166" height="54" rx="8" fill="#0f172a" stroke="#334155" stroke-width="2"/>
          <text x="713" y="388" text-anchor="middle" font-size="10" font-weight="800" fill="#38bdf8">MEGGER TERMINALS</text>
          <circle cx="655" cy="405" r="8" fill="#dc2626" stroke="#fca5a5" stroke-width="2"/>
          <text x="655" y="421" text-anchor="middle" font-size="8.5" font-weight="700" fill="#fca5a5">LINE</text>
          <circle cx="710" cy="405" r="8" fill="#1f2937" stroke="#9ca3af" stroke-width="2"/>
          <text x="710" y="421" text-anchor="middle" font-size="8.5" font-weight="700" fill="#cbd5e1">EARTH</text>
          <circle cx="765" cy="405" r="8" fill="#2563eb" stroke="#93c5fd" stroke-width="2"/>
          <text x="765" y="421" text-anchor="middle" font-size="8.5" font-weight="700" fill="#93c5fd">GUARD</text>
        </g>

        <!-- Dynamic Wiring Layer -->
        ${lineWire}
        ${earthWire}
        ${guardWire}
        ${wrongWire}
      </svg>
    `;
  }

  /* ==========================================================================
     Custom Zero-Dependency SVG R(t) Live Curve Chart
     ========================================================================== */
  function buildRTChartSVG() {
    const W = 540;
    const H = 250;
    const pad = { l: 62, r: 22, t: 20, b: 36 };
    const pw = W - pad.l - pad.r;
    const ph = H - pad.t - pad.b;

    const series = state.testRun.series;
    const maxT = state.testRun.targetSec || 60;
    const values = series.map((p) => p.r);
    const maxR = Math.max(100, ...values, state.thresholdMOhm * 1.2);
    const yMax = Math.ceil(maxR / 100) * 100;

    const toX = (t) => pad.l + (t / maxT) * pw;
    const toY = (r) => pad.t + ph - Math.min(1, r / yMax) * ph;

    // Gridlines
    let grid = "";
    for (let i = 0; i <= 4; i++) {
      const val = (yMax * i) / 4;
      const y = toY(val);
      grid += `<line x1="${pad.l}" y1="${y}" x2="${W - pad.r}" y2="${y}" stroke="#e2e8f0" stroke-width="1"/>
               <text x="${pad.l - 8}" y="${y + 4}" text-anchor="end" font-size="10" fill="#64748b">${formatIR(val)}</text>`;
    }

    const xTicks = maxT === 600 ? [0, 60, 180, 300, 450, 600] : [0, 15, 30, 45, 60];
    xTicks.forEach((t) => {
      const x = toX(t);
      grid += `<line x1="${x}" y1="${pad.t}" x2="${x}" y2="${pad.t + ph}" stroke="#f1f5f9" stroke-width="1"/>
               <text x="${x}" y="${H - 12}" text-anchor="middle" font-size="10" fill="#64748b">${t}s</text>`;
    });

    // Threshold line
    const threshY = toY(state.thresholdMOhm);
    const threshLine =
      state.thresholdMOhm <= yMax
        ? `<line x1="${pad.l}" y1="${threshY}" x2="${W - pad.r}" y2="${threshY}" stroke="#f37021" stroke-width="1.5" stroke-dasharray="5 4"/>
           <text x="${W - pad.r - 4}" y="${threshY - 5}" text-anchor="end" font-size="9.5" font-weight="700" fill="#d95b10">Configured Criterion (${formatIR(state.thresholdMOhm)})</text>`
        : "";

    let pathD = "";
    if (series.length > 1) {
      pathD = series
        .map((pt, idx) => `${idx === 0 ? "M" : "L"} ${toX(pt.t).toFixed(1)} ${toY(pt.r).toFixed(1)}`)
        .join(" ");
    }

    return `
      <svg viewBox="0 0 ${W} ${H}" width="100%" height="auto" role="img" aria-label="Simulated Insulation Resistance vs Time Curve">
        <rect x="0" y="0" width="${W}" height="${H}" fill="#ffffff"/>
        ${grid}
        <rect x="${pad.l}" y="${pad.t}" width="${pw}" height="${ph}" fill="none" stroke="#94a3b8" stroke-width="1.2"/>
        ${threshLine}
        ${pathD ? `<path d="${pathD}" fill="none" stroke="#1b5e8a" stroke-width="2.8" stroke-linecap="round"/>` : `<text x="${W / 2}" y="${H / 2}" text-anchor="middle" font-size="12" fill="#64748b">Start the Megger test in Step 9 to plot simulated R(t) curve</text>`}
        <text x="${W / 2}" y="${H - 1}" text-anchor="middle" font-size="10" font-weight="600" fill="#475569">Elapsed Test Time (seconds)</text>
      </svg>
    `;
  }

  /* ==========================================================================
     Step-Specific Right Panel Controls
     ========================================================================== */
  function buildStepControlsHTML() {
    const s = state.currentStep;

    if (s === 1) {
      const doneCount = Object.values(state.inspectedItems).filter(Boolean).length;
      return `
        <h3>Step 1: Laboratory Preparation</h3>
        <p style="margin:0 0 10px;font-size:0.9rem;color:#334155;">
          Explore the substation bay by clicking components on the diagram (${doneCount}/6 inspected) and configure the simulated bushing scenario:
        </p>
        <div class="form-row">
          <div class="form-field">
            <label for="sim-sel-bushing">Target Bushing</label>
            <select id="sim-sel-bushing">
              ${["HV-A", "HV-B", "HV-C", "LV-a", "LV-b", "LV-c", "LV-n"]
                .map((id) => `<option value="${id}" ${state.bushingId === id ? "selected" : ""}>${id}</option>`)
                .join("")}
            </select>
          </div>
          <div class="form-field">
            <label for="sim-sel-profile">Equipment Profile</label>
            <select id="sim-sel-profile">
              ${Object.entries(EQUIPMENT_PROFILES)
                .map(([k, v]) => `<option value="${k}" ${state.equipmentProfile === k ? "selected" : ""}>${v.label}</option>`)
                .join("")}
            </select>
          </div>
        </div>
        <div class="form-row">
          <div class="form-field">
            <label for="sim-sel-material">Bushing Type</label>
            <select id="sim-sel-material">
              <option value="porcelain" ${state.bushingMaterial === "porcelain" ? "selected" : ""}>Porcelain Sheds</option>
              <option value="oip" ${state.bushingMaterial === "oip" ? "selected" : ""}>Oil-Impregnated Paper (OIP)</option>
              <option value="rip" ${state.bushingMaterial === "rip" ? "selected" : ""}>Resin-Impregnated Paper (RIP)</option>
            </select>
          </div>
          <div class="form-field">
            <label for="sim-sel-condition">Simulated Condition</label>
            <select id="sim-sel-condition">
              ${Object.entries(CONDITIONS)
                .map(([k, v]) => `<option value="${k}" ${state.condition === k ? "selected" : ""}>${v.label}</option>`)
                .join("")}
            </select>
          </div>
        </div>
        <button type="button" class="btn ${state.step1Confirmed ? "btn-success" : "btn-primary"}" id="btn-step1-confirm">
          ${state.step1Confirmed ? "&#10003; Lab Preparation Confirmed" : "Confirm Lab Readiness"}
        </button>
      `;
    }

    if (s === 2) {
      const ppeDone = Object.values(state.ppe).every(Boolean);
      return `
        <h3>Step 2: Safety Precautions</h3>
        <p style="margin:0 0 8px;font-size:0.89rem;color:#334155;">
          1. Click all 4 PPE items in the <strong>Workbench Tray</strong> below the diagram (${Object.values(state.ppe).filter(Boolean).length}/4 donned).<br/>
          2. Confirm the mandatory safety checks:
        </p>
        ${[
          ["ptw", "Permit-to-Work (PTW) authorization verified for this bay."],
          ["loto", "Lockout / Tagout (LOTO) procedure understood and ready."],
          ["voltage", "Absence of voltage will be verified before touching any bushing."],
          ["discharge", "Equipment must be discharged and earthed prior to maintenance."]
        ]
          .map(
            ([k, label]) => `
            <label class="checklist-item ${state.safetyChecks[k] ? "completed" : ""}">
              <input type="checkbox" class="step2-chk" data-key="${k}" ${state.safetyChecks[k] ? "checked" : ""} />
              <span>${label}</span>
            </label>`
          )
          .join("")}
        <p style="margin:6px 0 0;font-size:0.82rem;color:${ppeDone ? "#15803d" : "#b45309"};font-weight:600;">
          PPE Status: ${ppeDone ? "All 4 PPE items equipped." : "Equip all 4 PPE items from the workbench tray."}
        </p>
      `;
    }

    if (s === 3) {
      const iso = state.isolation;
      return `
        <h3>Step 3: Transformer Isolation Sequence</h3>
        <p style="margin:0 0 10px;font-size:0.89rem;color:#334155;">
          Execute the switching and isolation workflow in strict safety order:
        </p>
        <div style="display:flex;flex-direction:column;gap:7px;">
          <button type="button" class="btn ${iso.cbOpen ? "btn-success" : "btn-danger"}" data-iso="cb">
            ${iso.cbOpen ? "&#10003; 1. Circuit Breaker OPEN" : "1. Open Circuit Breaker (CB-52)"}
          </button>
          <button type="button" class="btn ${iso.isolatorOpen ? "btn-success" : "btn-outline"}" data-iso="isolator">
            ${iso.isolatorOpen ? "&#10003; 2. Isolator OPEN" : "2. Open Isolator (ISO-89)"}
          </button>
          <button type="button" class="btn ${iso.lotoApplied ? "btn-success" : "btn-outline"}" data-iso="loto">
            ${iso.lotoApplied ? "&#10003; 3. LOTO Padlock &amp; Tag Applied" : "3. Apply Lockout / Tagout (LOTO)"}
          </button>
          <button type="button" class="btn ${iso.voltageChecked ? "btn-success" : "btn-outline"}" data-iso="voltage">
            ${iso.voltageChecked ? "&#10003; 4. Voltage Absent (0.0 kV Confirmed)" : "4. Verify Absence of Voltage"}
          </button>
          <button type="button" class="btn ${iso.earthed ? "btn-success" : "btn-outline"}" data-iso="earth">
            ${iso.earthed ? "&#10003; 5. Discharged &amp; Temporary Earth Applied" : "5. Discharge &amp; Apply Temporary Earthing"}
          </button>
        </div>
      `;
    }

    if (s === 4) {
      const zones = [
        ["sheds", "Weather Sheds"],
        ["flange", "Flange & Gasket"],
        ["sightGlass", "Oil Sight Glass"],
        ["terminal", "Top Terminal Clamp"],
        ["earthing", "Tank Earthing Strap"]
      ];
      const cond = CONDITIONS[state.condition];
      const sel = state.selectedZone;
      return `
        <h3>Step 4: Visual Inspection (${state.bushingId})</h3>
        <p style="margin:0 0 8px;font-size:0.88rem;color:#334155;">
          Select each inspection zone below (or click it on the diagram) and record what you observe:
        </p>
        <div style="display:flex;flex-wrap:wrap;gap:6px;margin-bottom:10px;">
          ${zones
            .map(
              ([k, lbl]) => `
              <button type="button" class="btn btn-sm ${state.inspectedZones[k] ? "btn-success" : sel === k ? "btn-orange" : "btn-outline"}" data-zone-btn="${k}">
                ${state.inspectedZones[k] ? "&#10003; " : ""}${lbl}
              </button>`
            )
            .join("")}
        </div>
        ${
          sel
            ? `<div style="background:#f8fafc;border:1px solid #cbd5e1;border-radius:6px;padding:10px;">
                 <strong style="color:#1b5e8a;">Zone: ${zones.find((z) => z[0] === sel)[1]}</strong>
                 <p style="margin:4px 0 8px;font-size:0.85rem;">Observed symptom on model: <strong>${cond.visual[sel].toUpperCase()}</strong></p>
                 <div class="form-field">
                   <label for="sel-zone-finding">Log Inspection Observation:</label>
                   <select id="sel-zone-finding">
                     <option value="">-- Select Observation --</option>
                     <option value="normal" ${state.zoneFindings[sel] === "normal" ? "selected" : ""}>Clean / Intact / Normal</option>
                     <option value="contaminated" ${state.zoneFindings[sel] === "contaminated" ? "selected" : ""}>Surface Dust / Pollution Deposit</option>
                     <option value="moisture" ${state.zoneFindings[sel] === "moisture" ? "selected" : ""}>Surface Moisture / Condensation</option>
                     <option value="cracked" ${state.zoneFindings[sel] === "cracked" ? "selected" : ""}>Hairline Crack / Glaze Damage</option>
                     <option value="oilleak" ${state.zoneFindings[sel] === "oilleak" ? "selected" : ""}>Oil Weeping / Low Oil Level</option>
                     <option value="loose" ${state.zoneFindings[sel] === "loose" ? "selected" : ""}>Oxidized / Loose Terminal Hardware</option>
                   </select>
                 </div>
                 <button type="button" class="btn btn-primary btn-sm" id="btn-save-zone" style="margin-top:6px;">Record Zone Observation</button>
               </div>`
            : `<p style="font-size:0.85rem;color:#64748b;">Click one of the 5 zone buttons above to inspect ${state.bushingId}.</p>`
        }
      `;
    }

    if (s === 5) {
      const m = state.maintenance;
      return `
        <h3>Step 5: Bushing Cleaning &amp; Maintenance</h3>
        <p style="margin:0 0 8px;font-size:0.89rem;color:#334155;">
          Pick a tool from the <strong>Workbench Tray</strong> below the diagram, then click the bushing on the diagram (or click "Apply Active Tool") in safe order:
        </p>
        <ul style="margin:0 0 10px 18px;padding:0;font-size:0.87rem;">
          <li style="color:${m.brushed ? "#15803d" : "#334155"};font-weight:${m.brushed ? "700" : "400"};">${m.brushed ? "&#10003;" : "&#9711;"} Soft Non-Metallic Brush (dry dust removal)</li>
          <li style="color:${m.wiped ? "#15803d" : "#334155"};font-weight:${m.wiped ? "700" : "400"};">${m.wiped ? "&#10003;" : "&#9711;"} Lint-Free Cleaner Cloth (wipe top-to-bottom)</li>
          <li style="color:${m.dried ? "#15803d" : "#334155"};font-weight:${m.dried ? "700" : "400"};">${m.dried ? "&#10003;" : "&#9711;"} Dry Polishing Cloth (moisture-free check)</li>
          <li style="color:${m.torqued ? "#15803d" : "#334155"};font-weight:${m.torqued ? "700" : "400"};">${m.torqued ? "&#10003;" : "&#9711;"} Insulated Torque Wrench (terminal &amp; hardware check)</li>
        </ul>
        <button type="button" class="btn btn-orange" id="btn-apply-tool">
          Apply Selected Tool (${state.activeTool ? state.activeTool.replace("_", " ") : "None"})
        </button>
      `;
    }

    if (s === 6) {
      const mp = state.meggerParts;
      return `
        <h3>Step 6: Megger Instrument Introduction</h3>
        <p style="margin:0 0 8px;font-size:0.89rem;color:#334155;">
          Click each terminal and control section below to understand the digital Megger before wiring:
        </p>
        <div style="display:flex;flex-direction:column;gap:7px;">
          <button type="button" class="btn ${mp.line ? "btn-success" : "btn-outline"}" data-mintro="line">
            ${mp.line ? "&#10003; " : ""}LINE (+ / Red) Terminal — Energized Test Object Lead
          </button>
          <button type="button" class="btn ${mp.earth ? "btn-success" : "btn-outline"}" data-mintro="earth">
            ${mp.earth ? "&#10003; " : ""}EARTH (- / Black) Terminal — Grounded Tank Return
          </button>
          <button type="button" class="btn ${mp.guard ? "btn-success" : "btn-outline"}" data-mintro="guard">
            ${mp.guard ? "&#10003; " : ""}GUARD (Blue) Terminal — Surface Leakage Shunt
          </button>
          <button type="button" class="btn ${mp.controls ? "btn-success" : "btn-outline"}" data-mintro="controls">
            ${mp.controls ? "&#10003; " : ""}Voltage Selector, Digital LCD, &amp; START/STOP Controls
          </button>
        </div>
      `;
    }

    if (s === 7) {
      return `
        <h3>Step 7: Interactive Megger Lead Wiring</h3>
        <p style="margin:0 0 8px;font-size:0.88rem;color:#334155;">
          <strong>1.</strong> Lift the temporary earth clamp from <strong>${state.bushingId}</strong>.<br/>
          <strong>2.</strong> Click a terminal button on the <strong>Megger Console</strong> below (LINE, EARTH, or optional GUARD), then click its matching socket on the <strong>2D Transformer Diagram</strong>.
        </p>
        <div style="display:flex;flex-wrap:wrap;gap:8px;margin-bottom:10px;">
          <button type="button" class="btn btn-sm ${state.tempEarthLiftedForTest ? "btn-success" : "btn-orange"}" id="btn-lift-earth">
            ${state.tempEarthLiftedForTest ? "&#10003; Temp Earth Lifted for Test" : "Lift Temp Earth on " + state.bushingId}
          </button>
          <button type="button" class="btn btn-sm btn-outline" id="btn-clear-wiring">Clear Leads</button>
        </div>
        <div style="font-size:0.85rem;background:#f8fafc;border:1px solid #cbd5e1;border-radius:6px;padding:8px 10px;margin-bottom:10px;">
          <div><strong>LINE (+):</strong> ${state.connections.LINE ? `<span style="color:#15803d;">Connected to ${state.connections.LINE}</span>` : `<span style="color:#b91c1c;">Not connected</span>`}</div>
          <div><strong>EARTH (-):</strong> ${state.connections.EARTH ? `<span style="color:#15803d;">Connected to Tank Earth</span>` : `<span style="color:#b91c1c;">Not connected</span>`}</div>
          <div><strong>GUARD (Opt.):</strong> ${state.connections.GUARD ? `<span style="color:#2563eb;">Connected to Guard Collar</span>` : `<span style="color:#64748b;">Disconnected (Optional)</span>`}</div>
        </div>
        <button type="button" class="btn ${state.wiringVerified ? "btn-success" : "btn-primary"}" id="btn-verify-wiring">
          ${state.wiringVerified ? "&#10003; Wiring Verified" : "Verify Wiring Connections"}
        </button>
      `;
    }

    if (s === 8) {
      return `
        <h3>Step 8: Pre-Test Verification &amp; Settings</h3>
        <p style="margin:0 0 8px;font-size:0.88rem;color:#334155;">
          Confirm test conditions and equipment-appropriate settings before energizing DC output:
        </p>
        <div class="form-row">
          <div class="form-field">
            <label for="sim-temp-slider">Ambient Temp: <strong>${state.tempC} &deg;C</strong></label>
            <input type="range" id="sim-temp-slider" min="10" max="60" value="${state.tempC}" />
          </div>
          <div class="form-field">
            <label for="sim-rh-slider">Rel. Humidity: <strong>${state.humidityPct}%</strong></label>
            <input type="range" id="sim-rh-slider" min="20" max="95" value="${state.humidityPct}" />
          </div>
        </div>
        <div class="form-field" style="margin-bottom:10px;">
          <label for="sim-thresh-input">Configurable Assessment Criterion (M&Omega;) — <em>depends on OEM &amp; standard</em></label>
          <input type="number" id="sim-thresh-input" min="10" max="10000" step="10" value="${state.thresholdMOhm}" />
        </div>
        ${[
          ["isolated", "Transformer remains isolated & LOTO applied."],
          ["discharged", "Bushing was safely discharged prior to wiring."],
          ["leadsOk", "LINE & EARTH leads verified tight and clear of adjacent phases."],
          ["settingsOk", `Selected voltage matches ${EQUIPMENT_PROFILES[state.equipmentProfile].label} OEM guidance.`]
        ]
          .map(
            ([k, lbl]) => `
            <label class="checklist-item ${state.preTest[k] ? "completed" : ""}">
              <input type="checkbox" class="step8-chk" data-key="${k}" ${state.preTest[k] ? "checked" : ""} />
              <span>${lbl}</span>
            </label>`
          )
          .join("")}
      `;
    }

    if (s === 9) {
      return `
        <h3>Step 9: Run Insulation Resistance Test</h3>
        <p style="margin:0 0 8px;font-size:0.89rem;color:#334155;">
          Use the <strong>Digital Megger Console</strong> below to choose your test voltage and mode (Spot 60s, DAR, or PI), then press <strong>START TEST</strong>.
        </p>
        <div class="vl-callout" style="margin:6px 0;padding:9px 12px;font-size:0.84rem;">
          <strong>Test Progress:</strong> ${state.testRun.elapsedSec}s / ${state.testRun.targetSec}s
          (${Math.round((state.testRun.elapsedSec / state.testRun.targetSec) * 100)}%)<br/>
          <strong>Status:</strong> ${state.testRun.running ? "Testing in progress — wait for completion..." : state.testRun.completed ? "Completed! Advance to Step 10." : "Ready to start."}
        </div>
      `;
    }

    if (s === 10) {
      const tr = state.testRun;
      const dar = tr.r30 ? (tr.r60 / tr.r30).toFixed(2) : "--";
      const pi = tr.r600 && tr.r60 ? (tr.r600 / tr.r60).toFixed(2) : "--";
      const meets = tr.r60 >= state.thresholdMOhm;
      return `
        <h3>Step 10: Observation &amp; Result</h3>
        <div class="vl-callout ${meets ? "success" : "warning"}" style="margin:6px 0 10px;">
          <strong>Simulated Assessment:</strong> ${meets ? `Meets configured criterion (&ge; ${formatIR(state.thresholdMOhm)})` : `Below configured criterion (&lt; ${formatIR(state.thresholdMOhm)})`}
        </div>
        <table class="vl-table" style="font-size:0.83rem;">
          <tr><th>Metric</th><th>Simulated Value</th></tr>
          <tr><td>15s / 30s Reading</td><td>${formatIR(tr.r15)} / ${formatIR(tr.r30)}</td></tr>
          <tr><td>60s Reading (R<sub>60</sub>)</td><td><strong>${formatIR(tr.r60)}</strong></td></tr>
          ${tr.r600 ? `<tr><td>600s Reading (R<sub>600</sub>)</td><td><strong>${formatIR(tr.r600)}</strong></td></tr>` : ""}
          <tr><td>DAR (R<sub>60</sub> / R<sub>30</sub>)</td><td><strong>${dar}</strong></td></tr>
          ${tr.r600 ? `<tr><td>PI (R<sub>600</sub> / R<sub>60</sub>)</td><td><strong>${pi}</strong></td></tr>` : ""}
        </table>
        <p style="font-size:0.83rem;color:#475569;margin:6px 0 0;">
          <em>Note:</em> Simulated data only. Real acceptance criteria depend on OEM specs, temperature correction, and IEEE/IEC standards.
        </p>
      `;
    }

    if (s === 11) {
      const c = state.completion;
      return `
        <h3>Step 11: Safe Test Completion &amp; Discharge</h3>
        <p style="margin:0 0 8px;font-size:0.88rem;color:#334155;">
          Complete post-test safety actions in strict sequence:
        </p>
        <div style="display:flex;flex-direction:column;gap:7px;">
          <button type="button" class="btn ${c.discharged ? "btn-success" : "btn-danger"}" id="btn-discharge-bushing">
            ${c.discharged ? "&#10003; 1. Bushing Safely Discharged (0 V)" : c.discharging ? `Discharging (${c.dischargeProgress}%)...` : "1. Apply Discharge / Earthing Stick"}
          </button>
          <button type="button" class="btn ${c.removedLine ? "btn-success" : "btn-outline"}" data-rmlead="LINE">
            ${c.removedLine ? "&#10003; 2. LINE Lead Removed" : "2. Disconnect LINE Lead First"}
          </button>
          ${
            state.connections.GUARD
              ? `<button type="button" class="btn ${c.removedGuard ? "btn-success" : "btn-outline"}" data-rmlead="GUARD">
                   ${c.removedGuard ? "&#10003; 3. GUARD Lead Removed" : "3. Disconnect GUARD Lead"}
                 </button>`
              : ""
          }
          <button type="button" class="btn ${c.removedEarth ? "btn-success" : "btn-outline"}" data-rmlead="EARTH">
            ${c.removedEarth ? "&#10003; 4. EARTH Lead Removed Last" : "4. Disconnect EARTH Lead Last"}
          </button>
          <label class="checklist-item ${c.returnCleared ? "completed" : ""}">
            <input type="checkbox" id="chk-return-clear" ${c.returnCleared ? "checked" : ""} ${!c.removedEarth ? "disabled" : ""} />
            <span>5. Tools &amp; jumpers cleared — ready for return-to-service authorization.</span>
          </label>
        </div>
      `;
    }

    // Step 12
    const tr = state.testRun;
    const dar = tr.r30 ? (tr.r60 / tr.r30).toFixed(2) : "--";
    const pi = tr.r600 && tr.r60 ? (tr.r600 / tr.r60).toFixed(2) : "--";
    const mistakeCount = state.mistakes.length;
    return `
      <h3>Step 12: Final Assessment Summary</h3>
      <div class="vl-callout ${mistakeCount === 0 ? "success" : "warning"}" style="margin:6px 0 10px;">
        <strong>Performance Rating:</strong> ${mistakeCount === 0 ? "100% — Zero Safety or Wiring Mistakes!" : `${mistakeCount} procedural/safety mistake(s) encountered and corrected during run.`}
      </div>
      <ul style="margin:0 0 10px 18px;padding:0;font-size:0.86rem;">
        <li><strong>Bushing &amp; Condition:</strong> ${state.bushingId} (${CONDITIONS[state.condition].label})</li>
        <li><strong>Maintenance Status:</strong> Isolated, Inspected, Cleaned, Discharged &amp; Cleared</li>
        <li><strong>Test Results:</strong> R<sub>60</sub> = ${formatIR(tr.r60)} | DAR = ${dar}${tr.r600 ? ` | PI = ${pi}` : ""}</li>
      </ul>
      ${
        mistakeCount > 0
          ? `<div style="max-height:90px;overflow:auto;font-size:0.8rem;background:#fef2f2;border:1px solid #fecaca;border-radius:6px;padding:7px;margin-bottom:10px;">
               <strong>Mistake Log:</strong>
               ${state.mistakes.map((m) => `<div>&bull; Step ${m.step}: ${m.message}</div>`).join("")}
             </div>`
          : ""
      }
      <div style="display:flex;flex-wrap:wrap;gap:8px;">
        <button type="button" class="btn btn-primary btn-sm" id="btn-save-run">Save Run to Log</button>
        <button type="button" class="btn btn-orange btn-sm" id="btn-repeat-exp">Repeat Experiment</button>
      </div>
    `;
  }

  /* ==========================================================================
     Main Simulation Render & Event Binding
     ========================================================================== */
  function render() {
    if (!rootEl) return;

    const pct = Math.round(((state.currentStep - 1) / 11) * 100);
    const tr = state.testRun;
    const isStep9 = state.currentStep === 9;
    const isStep7 = state.currentStep === 7;
    const isStep6 = state.currentStep === 6;

    const fbClass = state.feedback.type === "info" ? "" : state.feedback.type;

    // Workbench tray adapts cleanly across steps
    const ppeItems = [
      ["gloves", "HV Insulated Gloves"],
      ["helmet", "Safety Helmet"],
      ["shield", "Arc Face Shield"],
      ["boots", "Dielectric Boots"]
    ];
    const maintTools = [
      ["soft_brush", "Soft Non-Metallic Brush"],
      ["wire_brush", "Metallic Wire Brush (Caution)"],
      ["cleaner_cloth", "Insulating Cleaner Cloth"],
      ["dry_cloth", "Dry Polishing Cloth"],
      ["torque_wrench", "Insulated Torque Wrench"]
    ];

    rootEl.innerHTML = `
      <div class="sim-wrapper">
        <!-- Mandatory Simulation Disclaimer -->
        <div class="vl-callout warning" style="margin:0;">
          <strong>Educational Simulation Notice:</strong> All resistance values, DAR/PI ratios, and test voltages are <strong>synthetic educational outputs</strong>.
          Real substation switching, isolation, and high-voltage Megger testing must only be performed by qualified, authorized personnel under approved procedures.
        </div>

        <!-- 12-Step Progress & Stepper -->
        <div class="sim-stepper-card">
          <div class="sim-step-top">
            <div class="sim-step-counter">
              <span class="sim-step-pill">STEP ${state.currentStep} OF 12</span>
              <span>${STEP_TITLES[state.currentStep - 1]}</span>
            </div>
            <div style="display:flex;gap:8px;flex-wrap:wrap;">
              <button type="button" class="btn btn-outline btn-sm" id="btn-toggle-hint">${state.showHint ? "Hide Hint" : "Show Hint"}</button>
              <button type="button" class="btn btn-outline btn-sm" id="btn-reset-lab">Reset Experiment</button>
            </div>
          </div>
          <div class="sim-progress-track"><div class="sim-progress-fill" style="width:${pct}%"></div></div>
          <div class="sim-step-strip">
            ${STEP_TITLES.map((title, idx) => {
              const num = idx + 1;
              const cls =
                num === state.currentStep
                  ? "active"
                  : num < state.currentStep || canAdvanceFrom(num)
                  ? "done"
                  : num <= state.highestStep
                  ? ""
                  : "locked";
              return `<button type="button" class="sim-step-chip ${cls}" data-step-jump="${num}">${title}</button>`;
            }).join("")}
          </div>
        </div>

        <!-- Dynamic Guidance / Error Banner -->
        <div class="sim-feedback-bar ${fbClass}" role="status" aria-live="polite">
          <div>
            <strong>${state.feedback.title}:</strong> ${state.feedback.text}
          </div>
          <span style="font-size:0.8rem;font-weight:700;white-space:nowrap;">Mistakes: ${state.mistakes.length}</span>
        </div>

        <!-- Main 2-Column Lab Bench -->
        <div class="sim-lab-grid">
          <!-- LEFT: 2D Substation Laboratory SVG + Workbench Tray -->
          <div class="lab-stage-card">
            <div class="lab-stage-toolbar">
              <strong>2D Substation Bay &amp; Transformer Laboratory (${state.bushingId} &bull; ${CONDITIONS[state.condition].label})</strong>
              <span style="font-size:0.8rem;color:#475569;">${state.tempC} &deg;C | ${state.humidityPct}% RH</span>
            </div>
            <div class="lab-svg-wrap">
              ${buildSubstationSVG()}
            </div>
            <div class="lab-workbench-tray">
              <p class="tray-title">Laboratory Workbench — PPE &amp; Maintenance Tools</p>
              <div class="tool-rack">
                ${ppeItems
                  .map(
                    ([k, lbl]) => `
                    <button type="button" class="tool-btn ${state.ppe[k] ? "done" : ""}" data-ppe="${k}" ${state.currentStep !== 2 ? "disabled" : ""}>
                      ${state.ppe[k] ? "&#10003;" : "&#9633;"} ${lbl}
                    </button>`
                  )
                  .join("")}
                ${maintTools
                  .map(
                    ([k, lbl]) => `
                    <button type="button" class="tool-btn ${state.activeTool === k ? "active" : ""}" data-tool="${k}" ${state.currentStep !== 5 ? "disabled" : ""}>
                      ${lbl}
                    </button>`
                  )
                  .join("")}
              </div>
            </div>
          </div>

          <!-- RIGHT: Active Step Controls + Digital Megger Console -->
          <div class="lab-control-column">
            <div class="step-panel-card">
              ${buildStepControlsHTML()}
              ${
                state.showHint
                  ? `<div class="step-hint-box"><strong>Contextual Hint:</strong> Follow the numbered checks in this panel. Safety interlocks prevent skipping isolation, visual inspection, wiring, or post-test discharge.</div>`
                  : ""
              }
              <div class="sim-nav-footer">
                <button type="button" class="btn btn-outline btn-sm" id="btn-prev-step" ${state.currentStep === 1 ? "disabled" : ""}>&larr; Previous</button>
                <button type="button" class="btn btn-orange btn-sm" id="btn-next-step" ${state.currentStep === 12 ? "disabled" : ""}>Next Step &rarr;</button>
              </div>
            </div>

            <!-- Interactive Digital Megger Instrument -->
            <div class="megger-console">
              <div class="megger-brand-row">
                <strong>DIGITAL INSULATION TESTER (MEGGER)</strong>
                <span class="megger-hv-led ${tr.running ? "live" : ""}">${tr.running ? "HV DC ACTIVE" : "0 V SAFE"}</span>
              </div>

              <div class="megger-lcd ${tr.running ? "testing" : ""}">
                <div class="megger-lcd-top">
                  <span>TEST: ${state.testVoltageV} V DC (${state.testMode})</span>
                  <span>TIMER: ${tr.elapsedSec}s / ${tr.targetSec}s</span>
                </div>
                <div class="megger-lcd-main">
                  <div class="megger-reading">${formatIR(tr.currentMOhm)}</div>
                  <div class="megger-substats">
                    <div>15s: ${formatIR(tr.r15)}</div>
                    <div>60s: ${formatIR(tr.r60)}</div>
                  </div>
                </div>
              </div>

              <div class="megger-terminals-row">
                <button type="button" class="megger-jack-btn ${state.selectedMeggerJack === "LINE" ? "selected" : state.connections.LINE ? "connected-ok" : ""}" data-jack="LINE" ${!isStep7 && !isStep6 ? "disabled" : ""}>
                  <span class="jack-dot line"></span>LINE (+)
                </button>
                <button type="button" class="megger-jack-btn ${state.selectedMeggerJack === "EARTH" ? "selected" : state.connections.EARTH ? "connected-ok" : ""}" data-jack="EARTH" ${!isStep7 && !isStep6 ? "disabled" : ""}>
                  <span class="jack-dot earth"></span>EARTH (-)
                </button>
                <button type="button" class="megger-jack-btn ${state.selectedMeggerJack === "GUARD" ? "selected" : state.connections.GUARD ? "connected-ok" : ""}" data-jack="GUARD" ${!isStep7 && !isStep6 ? "disabled" : ""}>
                  <span class="jack-dot guard"></span>GUARD
                </button>
              </div>

              <div class="megger-controls-row">
                <select id="megger-voltage-sel" class="megger-select" aria-label="Megger Test Voltage" ${tr.running ? "disabled" : ""}>
                  ${[500, 1000, 2500, 5000]
                    .map((v) => `<option value="${v}" ${Number(state.testVoltageV) === v ? "selected" : ""}>${v} V DC</option>`)
                    .join("")}
                </select>
                <select id="megger-mode-sel" class="megger-select" aria-label="Megger Test Mode" ${tr.running ? "disabled" : ""}>
                  <option value="SPOT" ${state.testMode === "SPOT" ? "selected" : ""}>Spot IR (60s)</option>
                  <option value="DAR" ${state.testMode === "DAR" ? "selected" : ""}>DAR (30s/60s)</option>
                  <option value="PI" ${state.testMode === "PI" ? "selected" : ""}>PI (60s/600s)</option>
                </select>
                <div style="display:flex;gap:6px;">
                  <button type="button" class="btn btn-success btn-sm" id="btn-megger-start" ${!isStep9 || tr.running ? "disabled" : ""}>START TEST</button>
                  <button type="button" class="btn btn-danger btn-sm" id="btn-megger-stop" ${!tr.running ? "disabled" : ""}>STOP</button>
                </div>
              </div>
            </div>
          </div>
        </div>

        <!-- Bottom Row: Live R(t) Chart + Session Results Log -->
        <div class="sim-bottom-grid">
          <div class="vl-card" style="margin:0;">
            <h3 class="vl-topic-head" style="margin-top:0;">Live Simulated Resistance vs. Time (R&ndash;t Curve)</h3>
            <div class="chart-svg-box">${buildRTChartSVG()}</div>
          </div>

          <div class="vl-card" style="margin:0;">
            <h3 class="vl-topic-head" style="margin-top:0;">Experiment Readings &amp; Session Results Log</h3>
            <div class="vl-table-wrap" style="margin:0;">
              <table class="vl-table" style="font-size:0.82rem;">
                <thead>
                  <tr>
                    <th>#</th>
                    <th>Bushing</th>
                    <th>Condition</th>
                    <th>Voltage</th>
                    <th>R<sub>60</sub></th>
                    <th>DAR / PI</th>
                    <th>Status</th>
                  </tr>
                </thead>
                <tbody>
                  ${
                    state.savedRuns.length
                      ? state.savedRuns
                          .map(
                            (r) => `
                        <tr>
                          <td>${r.id}</td>
                          <td>${r.bushing}</td>
                          <td>${r.condition}</td>
                          <td>${r.voltage}</td>
                          <td><strong>${r.r60}</strong></td>
                          <td>${r.dar} / ${r.pi}</td>
                          <td>${r.status}</td>
                        </tr>`
                          )
                          .join("")
                      : `<tr><td colspan="7" style="color:#64748b;text-align:center;">Complete Steps 1–12 and click "Save Run to Log" to compare multiple simulated conditions.</td></tr>`
                  }
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>
    `;

    bindEvents();
  }

  function bindEvents() {
    // Step navigation
    rootEl.querySelectorAll("[data-step-jump]").forEach((btn) => {
      btn.addEventListener("click", () => goToStep(Number(btn.dataset.stepJump)));
    });
    rootEl.querySelector("#btn-prev-step")?.addEventListener("click", () => goToStep(state.currentStep - 1));
    rootEl.querySelector("#btn-next-step")?.addEventListener("click", () => goToStep(state.currentStep + 1));
    rootEl.querySelector("#btn-toggle-hint")?.addEventListener("click", () => {
      state.showHint = !state.showHint;
      render();
    });
    rootEl.querySelector("#btn-reset-lab")?.addEventListener("click", resetSimulation);

    // Step 1 controls
    rootEl.querySelector("#sim-sel-bushing")?.addEventListener("change", (e) => {
      state.bushingId = e.target.value;
      if (state.bushingId.startsWith("LV")) {
        state.equipmentProfile = "11kv_lv";
        state.testVoltageV = 1000;
        state.thresholdMOhm = 100;
      } else {
        state.equipmentProfile = "132kv_oip";
        state.testVoltageV = 2500;
        state.thresholdMOhm = 1000;
      }
      render();
    });
    rootEl.querySelector("#sim-sel-profile")?.addEventListener("change", (e) => {
      state.equipmentProfile = e.target.value;
      const prof = EQUIPMENT_PROFILES[state.equipmentProfile];
      state.testVoltageV = prof.defaultVoltage;
      state.thresholdMOhm = prof.defaultThresholdMOhm;
      render();
    });
    rootEl.querySelector("#sim-sel-material")?.addEventListener("change", (e) => {
      state.bushingMaterial = e.target.value;
      render();
    });
    rootEl.querySelector("#sim-sel-condition")?.addEventListener("change", (e) => {
      state.condition = e.target.value;
      render();
    });
    rootEl.querySelector("#btn-step1-confirm")?.addEventListener("click", () => {
      state.step1Confirmed = true;
      setFeedback("success", "Lab Readiness Confirmed", "Equipment and simulated condition selected. Click 'Next Step' for Safety Precautions.");
      render();
    });

    // Step 2 PPE & Safety checks
    rootEl.querySelectorAll("[data-ppe]").forEach((btn) => {
      btn.addEventListener("click", () => {
        state.ppe[btn.dataset.ppe] = !state.ppe[btn.dataset.ppe];
        render();
      });
    });
    rootEl.querySelectorAll(".step2-chk").forEach((chk) => {
      chk.addEventListener("change", () => {
        state.safetyChecks[chk.dataset.key] = chk.checked;
        render();
      });
    });

    // Step 3 Isolation
    rootEl.querySelectorAll("[data-iso]").forEach((btn) => {
      btn.addEventListener("click", () => handleIsolationAction(btn.dataset.iso));
    });

    // Step 4 Visual Inspection
    rootEl.querySelectorAll("[data-zone-btn]").forEach((btn) => {
      btn.addEventListener("click", () => handleEquipmentClick(btn.dataset.zoneBtn));
    });
    rootEl.querySelector("#btn-save-zone")?.addEventListener("click", () => {
      const sel = state.selectedZone;
      const val = rootEl.querySelector("#sel-zone-finding")?.value;
      if (!val) {
        setFeedback("warning", "Select an Observation", "Choose the observation matching the inspected zone before recording.");
        render();
        return;
      }
      const expected = CONDITIONS[state.condition].visual[sel];
      const isMatch = val === expected;
      state.zoneFindings[sel] = val;
      state.inspectedZones[sel] = true;
      setFeedback(
        isMatch ? "success" : "warning",
        isMatch ? "Accurate Visual Diagnosis" : "Observation Recorded (Note Difference)",
        isMatch
          ? `Correctly identified '${val}' for ${sel}.`
          : `You logged '${val}', whereas the model symptom is '${expected}'. Keep this in mind during maintenance.`
      );
      render();
    });

    // Step 5 Maintenance tools
    rootEl.querySelectorAll("[data-tool]").forEach((btn) => {
      btn.addEventListener("click", () => {
        state.activeTool = btn.dataset.tool;
        setFeedback("info", "Tool Selected", `Selected '${btn.textContent.trim()}'. Click the bushing on the diagram or click 'Apply Selected Tool'.`);
        render();
      });
    });
    rootEl.querySelector("#btn-apply-tool")?.addEventListener("click", applyMaintenanceTool);

    // Step 6 Megger intro
    rootEl.querySelectorAll("[data-mintro]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const k = btn.dataset.mintro;
        state.meggerParts[k] = true;
        const notes = {
          line: "LINE (+ / Red): Supplies regulated negative/positive DC test potential to the isolated bushing conductor stud.",
          earth: "EARTH (- / Black): Connects to the solidly grounded transformer tank and mounting flange to complete the return path.",
          guard: "GUARD (Blue): Connects to a conductive collar around the shed to divert surface leakage current away from the measurement circuit.",
          controls: "Controls: Select equipment-appropriate DC test voltage, choose Spot/DAR/PI mode, press START TEST, and monitor the LCD readout."
        };
        setFeedback("success", "Megger Feature Reviewed", notes[k]);
        render();
      });
    });

    // Step 7 Wiring
    rootEl.querySelector("#btn-lift-earth")?.addEventListener("click", () => {
      state.tempEarthLiftedForTest = !state.tempEarthLiftedForTest;
      if (!state.tempEarthLiftedForTest) {
        state.wiringVerified = false;
      }
      setFeedback(
        "info",
        state.tempEarthLiftedForTest ? "Temporary Earth Lifted" : "Temporary Earth Restored",
        state.tempEarthLiftedForTest
          ? `Temporary earthing removed from ${state.bushingId}. Now click LINE, EARTH, and optional GUARD on the Megger and wire them to the transformer.`
          : "Temporary earth re-attached."
      );
      render();
    });
    rootEl.querySelector("#btn-clear-wiring")?.addEventListener("click", () => {
      state.connections = { LINE: null, EARTH: null, GUARD: null };
      state.selectedMeggerJack = null;
      state.wiringVerified = false;
      render();
    });
    rootEl.querySelector("#btn-verify-wiring")?.addEventListener("click", verifyWiring);

    // Megger Jacks (Step 6 & 7)
    rootEl.querySelectorAll("[data-jack]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const j = btn.dataset.jack;
        if (state.currentStep === 6) {
          state.meggerParts[j.toLowerCase()] = true;
          render();
          return;
        }
        if (state.currentStep === 7) {
          state.selectedMeggerJack = j;
          setFeedback("info", `${j} Terminal Selected`, `Now click the target terminal socket on the 2D transformer diagram to connect the ${j} lead.`);
          render();
        }
      });
    });

    // Step 8 Pre-Test checks & sliders
    rootEl.querySelector("#sim-temp-slider")?.addEventListener("input", (e) => {
      state.tempC = Number(e.target.value);
      render();
    });
    rootEl.querySelector("#sim-rh-slider")?.addEventListener("input", (e) => {
      state.humidityPct = Number(e.target.value);
      render();
    });
    rootEl.querySelector("#sim-thresh-input")?.addEventListener("change", (e) => {
      state.thresholdMOhm = Math.max(10, Number(e.target.value) || 500);
      render();
    });
    rootEl.querySelectorAll(".step8-chk").forEach((chk) => {
      chk.addEventListener("change", () => {
        state.preTest[chk.dataset.key] = chk.checked;
        render();
      });
    });

    // Megger Controls (Step 9)
    rootEl.querySelector("#megger-voltage-sel")?.addEventListener("change", (e) => {
      state.testVoltageV = Number(e.target.value);
      render();
    });
    rootEl.querySelector("#megger-mode-sel")?.addEventListener("change", (e) => {
      state.testMode = e.target.value;
      state.testRun.targetSec = state.testMode === "PI" ? 600 : 60;
      render();
    });
    rootEl.querySelector("#btn-megger-start")?.addEventListener("click", startMeggerTest);
    rootEl.querySelector("#btn-megger-stop")?.addEventListener("click", stopMeggerTest);

    // Step 11 Completion & Discharge
    rootEl.querySelector("#btn-discharge-bushing")?.addEventListener("click", startDischarge);
    rootEl.querySelectorAll("[data-rmlead]").forEach((btn) => {
      btn.addEventListener("click", () => removeLead(btn.dataset.rmlead));
    });
    rootEl.querySelector("#chk-return-clear")?.addEventListener("change", (e) => {
      state.completion.returnCleared = e.target.checked;
      render();
    });

    // Step 12 Save & Repeat
    rootEl.querySelector("#btn-save-run")?.addEventListener("click", saveCurrentRun);
    rootEl.querySelector("#btn-repeat-exp")?.addEventListener("click", resetSimulation);

    // SVG Interactive Clicks (Wiring nodes take priority in Step 7)
    rootEl.querySelectorAll(".svg-terminal-node").forEach((node) => {
      node.addEventListener("click", (e) => {
        if (state.currentStep === 7) {
          e.stopPropagation();
          handleTargetNodeClick(node.dataset.node);
        }
      });
    });
    rootEl.querySelectorAll("[data-equip]").forEach((el) => {
      el.addEventListener("click", () => handleEquipmentClick(el.dataset.equip));
    });
  }

  function resetSimulation() {
    clearInterval(testTimerId);
    clearInterval(dischargeTimerId);
    const prevRuns = state ? state.savedRuns : [];
    state = createInitialState();
    state.savedRuns = prevRuns;
    render();
  }

  global.VLabSimulation = {
    init: function (containerId) {
      rootEl = document.getElementById(containerId || "simulation-root");
      if (!rootEl) return;
      state = createInitialState();
      render();
    },
    reset: resetSimulation
  };
})(window);
