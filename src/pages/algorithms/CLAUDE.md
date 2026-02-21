# src/pages/algorithms

Interactive step-by-step walkthroughs for quantum algorithms. Each walkthrough is a
self-contained page with a sidebar step navigator, a content panel, and embedded
circuit diagrams.

---

## Walkthrough Layout Pattern

Every algorithm page follows the same two-column structure:

```
┌──────────────────┬──────────────────────────────────────┐
│  Step sidebar    │  Active step content                 │
│  (.step-nav)     │  (.step-panel.card)                  │
│                  │                                       │
│  1. Step one  ✓  │  <h2>Step Title</h2>                 │
│  2. Step two  ←  │  explanatory prose + math-block      │
│  3. Step three   │  interactive controls / circuit      │
│                  │                                       │
│  PARAMETERS      │  [ ← Previous ]  [ Next → ]          │
│  N = 15          │                                       │
│  a = 7           │                                       │
└──────────────────┴──────────────────────────────────────┘
```

Key CSS classes: `.walkthrough` (grid), `.step-nav`, `.step-list`, `.step-item`,
`.step-content`, `.step-panel`, `.math-block`, `.info-box`, `.circuit-wrap`.

### State Management

- `step` (integer) — controlled by Previous / Next buttons and sidebar clicks
- Algorithm parameters (e.g. N, a, target ω) — lifted to the top-level page component
  and passed into step sub-components as props
- Each step is a separate function component; avoid putting expensive `useMemo` calls
  inside components that don't need them

---

## Adding a New Algorithm

1. Create `src/pages/algorithms/MyAlgo.jsx`
2. Add a route in `src/App.jsx`:
   ```jsx
   <Route path="/walkthroughs/my-algo" element={<MyAlgo />} />
   ```
3. Add a card to `src/pages/Walkthroughs.jsx` (copy an existing `.algo-card`)
4. Use `QuantumCircuit` for circuit diagrams — see `src/components/CLAUDE.md` for the
   prop API
5. Follow the step-nav pattern from `Shor.jsx` or `Grover.jsx`

---

## Shor's Algorithm (`Shor.jsx`)

**5 steps:** The Factoring Problem → Classical Preprocessing → Quantum Period Finding
→ Quantum Fourier Transform → Extracting the Factors

### Classical Simulation

- `gcd(a, b)` — Euclidean algorithm
- `findPeriod(a, N)` — computes the sequence `aˣ mod N` until it returns to 1;
  returns `{ period, rows }` for the interactive table

### Circuit Diagrams

Step 3 (QFT) contains three layered circuits:

| Circuit | Purpose |
|---------|---------|
| Full Shor schematic | 8-qubit overview of the complete algorithm |
| 3-qubit QFT | Shows H + controlled-Rk + SWAP decomposition |
| Uₐ decomposition | Shows 4 controlled multiplications via repeated squaring |

### Key Concepts Covered

- Register types: top register is quantum (superposition), bottom is quantum
  (entangled via Uₐ), output after M gates is classical
- QFT† gate breakdown: R₂ = S gate (π/2), R₃ = T gate (π/4)
- Uₐ: each c-U is a controlled modular multiplication built from CCX (Toffoli) + CNOT

---

## Grover's Algorithm (`Grover.jsx`)

**4 steps:** The Search Problem → Superposition & Oracle → Diffusion Operator
→ Amplitude Amplification

### Simulation

Amplitudes are simulated as a plain `Float64Array` of size N:

- **Oracle:** `amp[target] *= -1` (flip the marked state's amplitude sign)
- **Diffusion:** `amp[i] = 2·mean − amp[i]` (inversion about the mean)
- **Optimal iterations:** `k* = ⌊π/4 · √N⌋`

### Live Animation

Uses `setInterval` to step through Grover iterations automatically. Controls:
play/pause, single-step, reset. N (search space size) and target ω are configurable
via dropdowns; changing either resets the simulation.

### Circuit Diagram

`groverOps(n, k)` builds the ops array dynamically: shows up to 3 explicit
Oracle+Diffusion cycle pairs, then collapses remaining cycles into a single
`×more` label gate.
