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

No heavy dependencies — all quantum simulation math is implemented directly in JS
using complex number arithmetic.

---

## Repository Structure

```
quantum-learning/
├── index.html                  # Entry HTML — loads fonts, sets meta tags
├── vite.config.js              # Vite + React plugin config
├── package.json
├── CLAUDE.md                   # This file
│
└── src/
    ├── main.jsx                # App entry point — mounts BrowserRouter
    ├── App.jsx                 # Root layout: sticky header, nav, routes, footer
    ├── styles.css              # Global design system (CSS custom properties)
    │
    ├── pages/
    │   ├── Home.jsx            # Landing page — hero, concept cards, feature links
    │   ├── Basics.jsx          # Tabbed fundamentals (Qubits, Superposition,
    │   │                       #   Entanglement, Interference, Gates, Measurement)
    │   ├── Visualizer.jsx      # Dedicated Bloch sphere visualizer page
    │   ├── Walkthroughs.jsx    # Algorithm index — cards linking to walkthroughs
    │   └── algorithms/
    │       ├── Shor.jsx        # Shor's algorithm — 5-step interactive walkthrough
    │       └── Grover.jsx      # Grover's algorithm — 4-step walkthrough with
    │                           #   live amplitude animation
    │
    └── components/
        ├── QubitVisualizer.jsx # 3D Bloch sphere (SVG oblique projection) +
        │                       #   gate buttons + probability bars
        └── QuantumCircuit.jsx  # Generic SVG quantum circuit renderer
```

---

## Common Commands

```bash
# Install dependencies
npm install

# Start development server (http://localhost:5173)
npm run dev

# Production build → dist/
npm run build

# Preview production build locally
npm run preview
```

---

## Key Design Decisions

### Qubit Simulation
`QubitVisualizer` stores state as (θ, φ) Bloch sphere angles. When a gate is applied:
1. Convert (θ, φ) → complex state vector (α, β)
2. Multiply by the 2×2 gate matrix using complex arithmetic
3. Convert back to (θ', φ') for rendering

This avoids floating-point accumulation errors from repeated rotation compositions.

### Bloch Sphere Projection
Uses an oblique cavalier projection — not Three.js — keeping the bundle tiny:
```
screen_x = cx + R × (0.5·x − 0.5·y)
screen_y = cy + R × (0.3·x + 0.3·y − z)
```
Front/back great circle halves are drawn with different stroke opacity for depth cues.

### Grover Simulation
Simulates amplitude arrays directly using the two-operator decomposition:
- **Oracle**: `amp[target] *= -1`
- **Diffusion**: `amp[i] = 2·mean − amp[i]` (inversion about the mean)

### Shor Walkthrough
Uses pure JS `BigInt` modular arithmetic for classical period-finding demonstration.
The quantum part (QFT) is explained conceptually with a schematic circuit diagram.

### Styling
Single flat CSS file using custom properties (`--primary`, `--card`, etc.).
No CSS modules, no Tailwind — simple and easy to read/modify.

---

## Adding New Algorithms

1. Create `src/pages/algorithms/MyAlgo.jsx`
2. Add a route in `src/App.jsx`: `<Route path="/walkthroughs/my-algo" element={<MyAlgo />} />`
3. Add a card to `src/pages/Walkthroughs.jsx`
4. Use the `QuantumCircuit` component for circuit diagrams and the step-nav
   pattern from `Shor.jsx` or `Grover.jsx` for the walkthrough layout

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
