# src/components

Shared React components used across the application. Both components render pure SVG
and have no external library dependencies.

---

## QubitVisualizer

Interactive 3D Bloch sphere visualizer with gate controls and probability bars.

### Props

| Prop | Type | Default | Description |
|------|------|---------|-------------|
| _(none)_ | — | — | Self-contained; all state is internal |

### Qubit State Representation

State is stored as **(θ, φ)** Bloch sphere angles rather than raw complex amplitudes.
When a gate is applied:

1. Convert **(θ, φ) → complex state vector (α, β)**
2. Multiply by the 2×2 gate matrix using complex arithmetic helpers (`cmul`, `cadd`)
3. Convert **(α, β) → (θ', φ')** and re-render

This avoids floating-point accumulation errors from repeated rotation compositions.

### Bloch Sphere Projection

Uses an **oblique cavalier projection** — no Three.js — keeping the bundle tiny:

```
screen_x = cx + R × (0.5·x − 0.5·y)
screen_y = cy + R × (0.3·x + 0.3·y − z)
```

Front and back halves of each great circle are drawn separately with different stroke
opacity to provide depth cues without a z-buffer.

### Supported Gates

| Gate | Action |
|------|--------|
| X    | Pauli-X — bit flip (NOT) |
| Y    | Pauli-Y — bit+phase flip |
| Z    | Pauli-Z — phase flip |
| H    | Hadamard — superposition |
| S    | Phase gate — π/2 rotation around Z |
| T    | π/8 gate — π/4 rotation around Z |
| S†   | Inverse S |
| T†   | Inverse T |

Measurement collapses the state to |0⟩ or |1⟩ based on the Born-rule probability
`P(|0⟩) = cos²(θ/2)`.

---

## QuantumCircuit

Generic SVG quantum circuit diagram renderer. Accepts a declarative description of
qubits and operations; produces a scalable, annotatable circuit schematic.

### Props

| Prop | Type | Default | Description |
|------|------|---------|-------------|
| `qubits` | `string[]` | `['q₀']` | Labels for each horizontal wire, top to bottom |
| `ops` | `Op[]` | `[]` | List of gate/operation objects (see below) |
| `colAnnotations` | `object` | `{}` | `{ [col]: string }` — phase labels above the circuit |
| `colWidth` | `number` | `90` | Horizontal spacing between columns (px) |
| `rowHeight` | `number` | `54` | Vertical spacing between qubit wires (px) |

### Op Object Shape

```js
{
  type:     'gate' | 'cnot' | 'swap' | 'measure' | 'barrier',
  label?:   string,    // primary text in gate box
  subtitle?: string,   // secondary label (smaller text, below primary)
  targets:  number[],  // qubit indices (0-based)
  control?: number,    // control qubit index for controlled gates
  col:      number,    // column position (0-based)
  color?:   string,    // stroke/text color override
}
```

### Op Types

| Type | Rendering |
|------|-----------|
| `gate` | Rounded rectangle spanning `targets`; optional control dot + line |
| `cnot` | Solid control dot + ⊕ target symbol |
| `swap` | ✕ symbols on each target qubit with connecting vertical line |
| `measure` | Meter arc with needle; `M` label |
| `barrier` | Dashed vertical line spanning all qubits |

**Control placement:** when `control` is above the gate box the connecting line attaches
to the top edge; when below, it attaches to the bottom edge. This avoids the line
passing through the gate rectangle.
