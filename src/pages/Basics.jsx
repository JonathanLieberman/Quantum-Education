import React, { useState } from 'react'
import { Link } from 'react-router-dom'
import { BlockMath } from '../components/Math'

const TABS = ['Qubits', 'Superposition', 'Entanglement', 'Interference', 'Gates', 'Measurement']

function QubitsTab() {
  return (
    <div className="prose">
      <h3>What is a Qubit?</h3>
      <p>
        Classical computers operate on <strong>bits</strong> — binary digits that are
        always either 0 or 1. A <strong>qubit</strong> (quantum bit) is the analogous
        unit in quantum computing, but it can exist as a superposition of both states simultaneously.
      </p>
      <p>The state of a qubit is written using Dirac (bra-ket) notation:</p>
      <BlockMath math="|\psi\rangle=\alpha|0\rangle+\beta|1\rangle" />
      <p>
        Here α and β are complex numbers called <strong>probability amplitudes</strong>.
        The probabilities of measuring 0 or 1 are |α|² and |β|² respectively, and they
        must sum to 1:
      </p>
      <BlockMath math="|\alpha|^2+|\beta|^2=1\quad\text{(normalization)}" />

      <h3>Physical Realizations</h3>
      <p>Qubits can be built many ways, each with different trade-offs:</p>
      <ul>
        <li><strong>Superconducting qubits</strong> — used by IBM, Google, Rigetti; fast but noisy</li>
        <li><strong>Trapped ions</strong> — used by IonQ, Quantinuum; very high fidelity</li>
        <li><strong>Photonic qubits</strong> — encode information in photon polarization</li>
        <li><strong>Spin qubits</strong> — electron/nuclear spin in semiconductor devices</li>
        <li><strong>Topological qubits</strong> — Microsoft's approach, theoretically more noise-robust</li>
      </ul>

      <h3>The Bloch Sphere</h3>
      <p>
        Because |α|² + |β|² = 1, the qubit state can be parameterized by two angles
        θ and φ on the surface of a unit sphere called the <strong>Bloch sphere</strong>:
      </p>
      <BlockMath math="|\psi\rangle=\cos\tfrac{\theta}{2}|0\rangle+e^{i\varphi}\sin\tfrac{\theta}{2}|1\rangle" />
      <p>
        The north pole represents |0⟩ (θ = 0), the south pole represents |1⟩ (θ = π),
        and points on the equator are equal superpositions. Quantum gates correspond to
        rotations on this sphere.
      </p>
      <div className="info-box">
        <strong>Try it:</strong> Open the{' '}
        <Link to="/visualizer">Bloch Sphere Visualizer</Link> to rotate the state
        vector and apply quantum gates interactively.
      </div>
    </div>
  )
}

function SuperpositionTab() {
  return (
    <div className="prose">
      <h3>What is Superposition?</h3>
      <p>
        Superposition is the quantum mechanical principle that a system can exist in
        multiple states simultaneously — until it is measured. A qubit in superposition
        is neither 0 nor 1; it is a weighted combination of both.
      </p>

      <h3>The Equal Superposition State</h3>
      <p>
        The most common superposition is the <strong>plus state</strong> |+⟩, an
        equal superposition of |0⟩ and |1⟩:
      </p>
      <BlockMath math="|{+}\rangle=\tfrac{1}{\sqrt{2}}|0\rangle+\tfrac{1}{\sqrt{2}}|1\rangle" />
      <p>
        When measured, this gives 0 or 1 with equal probability — like a fair coin flip.
        The Hadamard gate H creates this state from |0⟩.
      </p>

      <h3>Why Superposition Matters</h3>
      <p>
        Superposition enables quantum parallelism. A register of n qubits can represent
        2ⁿ states simultaneously. With just 3 qubits you can hold 8 values at once:
      </p>
      <BlockMath math="|\psi\rangle=\tfrac{1}{\sqrt{8}}\bigl(|000\rangle+|001\rangle+\cdots+|111\rangle\bigr)" />
      <p>
        With 300 qubits in uniform superposition, you simultaneously represent more
        states than there are atoms in the observable universe. Quantum algorithms
        exploit this by computing on all states in parallel, then using interference
        to extract the useful answer.
      </p>

      <h3>Measurement and Collapse</h3>
      <p>
        Measurement is irreversible: it forces the qubit to choose, collapsing to |0⟩
        with probability |α|² or |1⟩ with probability |β|². The superposition is
        destroyed. This is why quantum circuits must be carefully designed — you delay
        measurement until interference has steered the probability toward the correct answer.
      </p>

      <div className="info-box">
        <strong>Schrödinger's Cat:</strong> The famous thought experiment is an analogy —
        a cat in a sealed box is both alive and dead until you open it. The qubit
        "opens the box" the moment it is measured.
      </div>
    </div>
  )
}

function EntanglementTab() {
  return (
    <div className="prose">
      <h3>What is Entanglement?</h3>
      <p>
        Quantum entanglement occurs when two or more qubits are correlated such that
        the state of each cannot be described independently. Measuring one qubit
        instantly determines the outcome of measuring the other — no matter the distance.
      </p>
      <p>
        Einstein called this "spooky action at a distance," but it is now one of the
        most experimentally confirmed phenomena in physics. Entanglement does not allow
        faster-than-light communication, but it is a uniquely powerful quantum resource.
      </p>

      <h3>Bell States</h3>
      <p>The four <strong>Bell states</strong> are the maximally entangled two-qubit states:</p>
      <BlockMath math="|\Phi^+\rangle=\tfrac{1}{\sqrt{2}}(|00\rangle+|11\rangle)" />
      <BlockMath math="|\Phi^-\rangle=\tfrac{1}{\sqrt{2}}(|00\rangle-|11\rangle)" />
      <BlockMath math="|\Psi^+\rangle=\tfrac{1}{\sqrt{2}}(|01\rangle+|10\rangle)" />
      <BlockMath math="|\Psi^-\rangle=\tfrac{1}{\sqrt{2}}(|01\rangle-|10\rangle)" />
      <p>
        In |Φ⁺⟩: if you measure the first qubit and get 0, the second is guaranteed 0.
        If you get 1, the second is also 1 — with perfect correlation.
      </p>

      <h3>Creating Entanglement</h3>
      <p>A Bell state is created with just a Hadamard gate followed by a CNOT:</p>
      <ol>
        <li>Start: |00⟩</li>
        <li>Apply H to qubit 1: (1/√2)(|0⟩ + |1⟩)|0⟩ = (1/√2)(|00⟩ + |10⟩)</li>
        <li>Apply CNOT (control=1, target=2): (1/√2)(|00⟩ + |11⟩) = |Φ⁺⟩</li>
      </ol>

      <h3>Applications</h3>
      <ul>
        <li><strong>Quantum teleportation</strong> — transfer a qubit state using entanglement + 2 classical bits</li>
        <li><strong>Superdense coding</strong> — send 2 classical bits using 1 qubit + a shared entangled pair</li>
        <li><strong>Quantum key distribution (QKD)</strong> — provably secure communication</li>
        <li><strong>Quantum error correction</strong> — entanglement spreads information redundantly across qubits</li>
      </ul>
    </div>
  )
}

function InterferenceTab() {
  return (
    <div className="prose">
      <h3>Quantum Interference</h3>
      <p>
        Interference is a wave phenomenon: when two waves overlap, their amplitudes
        add (constructive interference) or cancel (destructive interference). Since
        quantum mechanics treats particles as probability waves, the same effect applies
        to quantum states.
      </p>

      <h3>How Quantum Algorithms Use Interference</h3>
      <p>Interference is the core mechanism that makes quantum algorithms useful:</p>
      <ol>
        <li>Create a superposition across all possible inputs.</li>
        <li>Apply the problem logic so "wrong" answers acquire negative amplitude.</li>
        <li>Use interference to <strong>amplify</strong> correct answers and <strong>cancel</strong> wrong ones.</li>
        <li>Measure — the correct answer appears with high probability.</li>
      </ol>

      <h3>Deutsch's Algorithm: A Simple Example</h3>
      <p>
        Deutsch's algorithm decides whether f:{'{0,1}'}→{'{0,1}'} is constant or
        balanced in a single query — classically you need 2. The circuit:
      </p>
      <BlockMath math="|0\rangle|1\rangle\;\xrightarrow{H\otimes H}\;U_f\;\xrightarrow{H\otimes I}\;\text{measure}" />
      <p>
        If f is constant, the final state interferes constructively into |0⟩. If
        balanced, destructive interference gives |1⟩. One query determines the answer.
      </p>

      <h3>Interference in Grover's Algorithm</h3>
      <p>
        Grover's algorithm is perhaps the clearest demonstration of controlled
        interference. The <em>diffusion operator</em> inverts all amplitudes about
        their mean. Combined with the oracle (which negates the target amplitude),
        repeated application amplifies the target and suppresses all others.
      </p>

      <div className="info-box">
        <strong>Key insight:</strong> Quantum computing power comes not just from
        parallelism — holding many states simultaneously — but from <em>controlled
        interference</em> that steers probability toward correct answers.
      </div>
    </div>
  )
}

const gates = [
  { name: 'X (NOT)', matrix: String.raw`\begin{pmatrix}0&1\\1&0\end{pmatrix}`, desc: 'Bit flip gate. Rotates the Bloch vector by π around the X axis.', effect: '|0⟩→|1⟩, |1⟩→|0⟩' },
  { name: 'Y', matrix: String.raw`\begin{pmatrix}0&-i\\i&0\end{pmatrix}`, desc: 'Rotates the Bloch vector by π around the Y axis. Combines bit flip and phase flip.', effect: '|0⟩→i|1⟩, |1⟩→−i|0⟩' },
  { name: 'Z (Phase)', matrix: String.raw`\begin{pmatrix}1&0\\0&-1\end{pmatrix}`, desc: 'Phase flip gate. Leaves |0⟩ unchanged, flips the sign of |1⟩. Rotation by π around Z.', effect: '|0⟩→|0⟩, |1⟩→−|1⟩' },
  { name: 'H (Hadamard)', matrix: String.raw`\dfrac{1}{\sqrt{2}}\begin{pmatrix}1&1\\1&-1\end{pmatrix}`, desc: 'Creates equal superposition from |0⟩. The most-used gate in quantum algorithms.', effect: '|0⟩→|+⟩, |1⟩→|−⟩' },
  { name: 'S (Phase)', matrix: String.raw`\begin{pmatrix}1&0\\0&i\end{pmatrix}`, desc: 'Applies a π/2 phase rotation to |1⟩. S = √Z. Used frequently with the T gate.', effect: '|0⟩→|0⟩, |1⟩→i|1⟩' },
  { name: 'T', matrix: String.raw`\begin{pmatrix}1&0\\0&e^{i\pi/4}\end{pmatrix}`, desc: "Applies a π/4 phase rotation. T = √S = Z^(1/4). Used in Shor's and many other algorithms.", effect: '|0⟩→|0⟩, |1⟩→e^(iπ/4)|1⟩' },
  { name: 'CNOT', matrix: String.raw`\text{2-qubit gate}`, desc: 'Controlled-NOT: flips the target qubit when the control qubit is |1⟩. Fundamental for creating entanglement.', effect: '|00⟩→|00⟩, |10⟩→|11⟩, |11⟩→|10⟩' },
  { name: 'Toffoli (CCX)', matrix: String.raw`\text{3-qubit gate}`, desc: 'Flips the target when both controls are |1⟩. Universal for classical reversible computation.', effect: '|110⟩→|111⟩, |111⟩→|110⟩' },
]

function GatesTab() {
  const [selected, setSelected] = useState(0)
  const g = gates[selected]
  return (
    <div>
      <p style={{ color: 'var(--text-muted)', marginBottom: '1.5rem', maxWidth: 640 }}>
        Quantum gates are represented by unitary matrices and act as reversible
        operations on qubits. Single-qubit gates correspond to rotations on the
        Bloch sphere. Click a gate to see details.
      </p>

      <div style={{ display: 'grid', gridTemplateColumns: '200px 1fr', gap: '1.5rem', alignItems: 'start' }}>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
          {gates.map((gate, i) => (
            <button
              key={gate.name}
              className="gate-btn"
              onClick={() => setSelected(i)}
              style={i === selected ? {
                borderColor: 'var(--primary)', color: 'var(--primary)',
                background: 'rgba(56,189,248,0.1)',
              } : {}}
            >
              {gate.name}
            </button>
          ))}
        </div>

        <div className="card" style={{ minHeight: '220px' }}>
          <h3 style={{ color: 'var(--primary)', marginBottom: '0.75rem', fontSize: '1.1rem' }}>
            {g.name}
          </h3>
          <p className="text-muted text-sm" style={{ marginBottom: '1rem' }}>{g.desc}</p>
          <div style={{ fontSize: '0.78rem', color: 'var(--text-dim)', marginBottom: 2 }}>Matrix</div>
          <BlockMath math={g.matrix} />
          <div style={{ fontSize: '0.78rem', color: 'var(--text-dim)', marginTop: '0.5rem', marginBottom: 2 }}>Action</div>
          <div className="math-block" style={{ fontFamily: 'var(--font-mono)', fontSize: '0.85rem', color: 'var(--primary)' }}>{g.effect}</div>
        </div>
      </div>

      <div className="info-box mt-3">
        <strong>Universal gate sets:</strong> Any quantum computation can be expressed
        using just {'{H, T, CNOT}'}. This is analogous to NAND being universal for classical logic.
      </div>
    </div>
  )
}

function MeasurementTab() {
  return (
    <div className="prose">
      <h3>Quantum Measurement</h3>
      <p>
        Measurement is how we extract information from a quantum system. When we measure
        a qubit in state |ψ⟩ = α|0⟩ + β|1⟩:
      </p>
      <ul>
        <li>We get outcome 0 with probability |α|²</li>
        <li>We get outcome 1 with probability |β|²</li>
        <li>The state collapses to the measured outcome (irreversibly)</li>
      </ul>

      <h3>The Born Rule</h3>
      <p>
        The probability of any measurement outcome is the squared magnitude of the
        corresponding amplitude — the <strong>Born rule</strong>:
      </p>
      <BlockMath math="P(\text{outcome}\;x) = |\langle x|\psi\rangle|^2" />

      <h3>Measurement Bases</h3>
      <p>Measurement need not be in the computational (Z) basis:</p>
      <ul>
        <li><strong>Z-basis (computational):</strong> measures |0⟩ or |1⟩</li>
        <li><strong>X-basis:</strong> measures |+⟩ or |−⟩ — apply H before measuring</li>
        <li><strong>Y-basis:</strong> measures |i⟩ or |−i⟩ — apply HS† before measuring</li>
      </ul>

      <h3>No-Cloning Theorem</h3>
      <p>
        You cannot copy an arbitrary unknown quantum state. This fundamental limit
        prevents eavesdropping without detection in quantum key distribution and
        makes quantum error correction more complex than classical error correction.
      </p>

      <h3>Deferred Measurement Principle</h3>
      <p>
        Any mid-circuit measurement can be deferred to the end without changing
        the final output probabilities — provided measurement results are used only
        classically. This simplifies circuit analysis considerably.
      </p>

      <div className="info-box">
        <strong>Quantum vs Classical:</strong> Classical information can be copied
        freely and measured without disturbance. Quantum information is fundamentally
        different — measurement is destructive, and copying is impossible.
      </div>
    </div>
  )
}

const tabComponents = [
  QubitsTab, SuperpositionTab, EntanglementTab, InterferenceTab, GatesTab, MeasurementTab,
]

export default function Basics() {
  const [activeTab, setActiveTab] = useState(0)
  const ActiveComponent = tabComponents[activeTab]

  return (
    <div className="page">
      <h1 className="page-title">Quantum Computing Basics</h1>
      <p className="page-subtitle">
        The foundational concepts every quantum programmer needs to know — from qubits
        and superposition to measurement and quantum gates.
      </p>

      <div className="tabs">
        {TABS.map((tab, i) => (
          <button
            key={tab}
            className={'tab-btn' + (i === activeTab ? ' active' : '')}
            onClick={() => setActiveTab(i)}
          >
            {tab}
          </button>
        ))}
      </div>

      <ActiveComponent />
    </div>
  )
}
