# Quantum Learning — Project Guide

## Project Intent

An interactive web application for learning quantum computing fundamentals. The goal is
to make quantum concepts approachable through:

- **Animated visualizations** of qubit states on a 3D Bloch sphere
- **Hands-on gate simulation** — apply X, Y, Z, H, S, T gates and watch the state vector rotate
- **Step-by-step algorithm walkthroughs** with interactive simulations and circuit diagrams
- **Clear explanations** of core concepts without requiring a physics background

Target audience: software engineers, CS students, and curious learners with no prior
quantum computing experience.

---

## Tech Stack

| Layer          | Choice                              |
|----------------|-------------------------------------|
| Framework      | React 18 (JSX, no TypeScript)       |
| Bundler        | Vite 5                              |
| Routing        | React Router DOM v6                 |
| Styling        | Plain CSS with custom properties    |
| Visualizations | SVG (no external charting library)  |
| Fonts          | Space Grotesk + JetBrains Mono (Google Fonts) |

No heavy dependencies — all quantum simulation math is implemented directly in JS.

---

## Repository Structure

```
quantum-learning/
├── index.html
├── vite.config.js
├── package.json
├── .gitattributes          # enforces CRLF line endings for all text files
│
└── src/
    ├── main.jsx
    ├── App.jsx
    ├── styles.css
    │
    ├── components/         ← see src/components/CLAUDE.md
    │
    └── pages/
        ├── Home.jsx
        ├── Basics.jsx
        ├── Visualizer.jsx
        ├── Walkthroughs.jsx
        └── algorithms/     ← see src/pages/algorithms/CLAUDE.md
```

---

## Future Improvements

- [ ] Multi-qubit visualizer (two-qubit state on a 4D Bloch sphere approximation)
- [ ] Quantum Fourier Transform standalone walkthrough
- [ ] Deutsch–Jozsa algorithm
- [ ] VQE / QAOA walkthroughs
- [ ] Dark/light theme toggle
- [ ] Mobile-friendly collapsible navigation
- [ ] Keyboard navigation for step-by-step walkthroughs
- [ ] Export circuit diagrams as PNG/SVG
