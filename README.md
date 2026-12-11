# Substation Transformer Bushing Maintenance and Insulation Resistance Testing (Megger)

An interactive **Virtual Labs** web experiment for Electrical Engineering students to study substation power transformer bushing construction, preventive maintenance, safety isolation workflows, and three-terminal Insulation Resistance (Megger) testing.

> **IMPORTANT SIMULATION & ELECTRICAL SAFETY DISCLAIMER**
> This Virtual Laboratory is an **educational software simulation only**. All insulation resistance values, DAR/PI ratios, fault behaviors, and test voltages are **synthetic illustrative outputs** generated for academic learning. Completing this interactive website does **not** make live electrical equipment safe or certify personnel for field work. Real substation switching, isolation, maintenance, and high-voltage testing must **only** be performed by qualified, authorized electrical professionals following approved utility switching procedures, equipment-specific OEM manuals, and applicable standards (IEEE / IEC / OSHA).

---

## Aim

To study the construction and maintenance of substation transformer bushings and perform insulation resistance testing using a Megger to assess insulation condition.

## Objectives

1. Understand the construction and classification of Porcelain, Oil-Impregnated Paper (OIP), and Resin-Impregnated Paper (RIP) bushings.
2. Practice the mandatory substation isolation workflow (Circuit Breaker -> Isolator -> LOTO -> Voltage Absence Verification -> Temporary Earthing).
3. Perform interactive visual inspection across bushing zones (weather sheds, mounting flange, oil sight glass, terminal clamp, and earthing strap).
4. Execute safe non-abrasive cleaning and hardware maintenance while avoiding damaging tools (such as metallic wire brushes).
5. Manually wire a three-terminal digital Megger (`LINE`, `EARTH`, `GUARD`) with realistic short-circuit and polarity error detection.
6. Run simulated Spot IR, DAR ($R_{60}/R_{30}$), and PI ($R_{600}/R_{60}$) tests under configurable ambient temperature, humidity, and four selectable insulation conditions (`Healthy`, `Moisture-Affected`, `Contaminated`, `Aged / Deteriorated`).
7. Follow safe post-test capacitive discharging and reverse lead disconnection (`LINE` -> `GUARD` -> `EARTH`).

---

## Theory Overview

- **Transformer Bushings:** Provide insulated passage and mechanical support for HV and LV conductors exiting a grounded steel tank. Condenser bushings embed concentric aluminum grading foils to equalize radial and axial electric field stress.
- **Common Defects:** Porcelain/glaze cracks, surface pollution (dust/salt), moisture ingress, thermal aging, flange oil leaks, and loose terminal clamps.
- **Megger Principle:** Applies a steady DC test voltage $V_{\text{DC}}$ across the bushing dielectric and measures apparent resistance $R(t) = \frac{V_{\text{DC}}}{I_c(t) + I_a(t) + I_l}$ as capacitive charging ($I_c$) and dielectric absorption ($I_a$) currents decay relative to steady leakage ($I_l$).
- **Environmental & Diagnostic Factors:** Temperature (negative coefficient), humidity, moisture, and surface contamination strongly influence readings. Acceptance criteria are **not universal**—they depend on equipment OEM specifications, bushing type, temperature correction, and IEEE/IEC standards.

---

## Software Requirements

- Any modern web browser (Google Chrome, Microsoft Edge, Mozilla Firefox, Safari).
- **Zero external runtime dependencies** (pure HTML5, CSS3, ES6 JavaScript, and custom inline/file SVGs — works offline and via `file://` or HTTP).
- Optional: Python 3 or VS Code Live Server for serving over HTTP.

---

## Project Folder Structure

```text
substation transformer/
│
├── index.html                  # Main Virtual Labs workspace (all 8 sections)
├── README.md                   # Project documentation & safety disclaimer
│
├── css/
│   └── style.css               # Virtual Labs white/blue/orange responsive theme
│
├── js/
│   ├── main.js                 # Navigation, hamburger sidebar, breadcrumbs, feedback
│   ├── simulation.js           # 12-step 2D Substation Lab, Megger & R-t SVG engine
│   ├── procedure.js            # 12-step sequential procedure data & checklist
│   ├── pretest.js              # 12-question Pretest MCQ engine
│   └── posttest.js             # 15-question Posttest MCQ engine
│
├── experiments/
│   ├── aim.html                # Standalone Aim page
│   ├── theory.html             # Standalone Theory page
│   ├── procedure.html          # Standalone Procedure page
│   ├── pretest.html            # Standalone Pretest page
│   └── posttest.html           # Standalone Posttest page
│
└── assets/
    ├── images/
    │   └── vlabs-logo.svg      # Virtual Labs emblem SVG
    └── icons/
        └── favicon.svg         # Browser tab icon
```

---

## Instructions to Run Locally

1. **Direct Browser Open:** Double-click `index.html` to open it in any modern browser.
2. **Local HTTP Server (Recommended):**
   ```powershell
   python -m http.server 8000
   ```
   Then open `http://localhost:8000` in your browser.

---

## Simulation Features

- **12-Step Interlocked Educational Workflow:** Prevents skipping PPE, isolation switching order, visual inspection, cleaning, wiring verification, or post-test discharging.
- **Interactive 2D SVG Substation Bay:** Live visual states for Circuit Breaker, Isolator blade, LOTO lock, temporary earthing stick, bushing defect overlays, cleaning progression, and discharge animation.
- **Point-to-Point Lead Wiring:** Students manually select Megger jacks (`LINE`, `EARTH`, `GUARD`) and connect them to transformer terminals with red/green visual feedback and error explanations.
- **Digital Megger Console & Live R–t Plotter:** Supports Spot IR (60 s), DAR (30 s / 60 s), and accelerated PI (60 s / 600 s) with live SVG plotting and session log table.

---

## Learning Outcomes

Upon completing Aim, Theory, Pretest, Procedure, Simulation, and Posttest, learners will be able to explain bushing construction, execute safe transformer isolation and post-test discharge sequences, diagnose common bushing defects, wire a Megger accurately, and interpret IR, DAR, and PI trends qualitatively.

---

## References

1. IEEE Std C57.19.00 — *IEEE Standard General Requirements and Test Procedure for Power Apparatus Bushings*.
2. IEEE Std 43 — *IEEE Recommended Practice for Testing Insulation Resistance of Electric Machinery*.
3. IEC 60137 — *Insulated Bushings for Alternating Voltages Above 1000 V*.
4. C. L. Wadhwa, *High Voltage Engineering*, New Age International Publishers.
5. M. S. Naidu & V. Kamaraju, *High Voltage Engineering*, McGraw Hill Education.
6. Virtual Labs Portal Reference: https://fm-iitk.vlabs.ac.in/List%20of%20experiments.html
