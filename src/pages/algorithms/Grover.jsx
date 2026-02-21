import React, { useState, useEffect, useRef, useCallback } from 'react'
import { Link } from 'react-router-dom'
import QuantumCircuit from '../../components/QuantumCircuit'
import { BlockMath, InlineMath } from '../../components/Math'

// ── Grover simulation ─────────────────────────────────────────────────────────
function initAmplitudes(N) {
  return Array(N).fill(1 / Math.sqrt(N))
}

function applyOracle(amps, target) {
  return amps.map((a, i) => (i === target ? -a : a))
}

function applyDiffusion(amps) {
  const mean = amps.reduce((s, a) => s + a, 0) / amps.length
  return amps.map(a => 2 * mean - a)
}

function groverStep(amps, target) {
  return applyDiffusion(applyOracle(amps, target))
}

function optimalIterations(N) {
  return Math.floor((Math.PI / 4) * Math.sqrt(N))
}

// ── Circuit schematic ─────────────────────────────────────────────────────────
// Qubit labels show the n-qubit input register (n = log₂ N)
const groverQubits = ['|q₀⟩', '|q₁⟩', '|q₂⟩', '|q₃⟩']

const GROVER_LEGEND = [
  { color: '#a78bfa', label: 'H — Hadamard gate: creates uniform superposition |s⟩ = (1/√N) Σ|x⟩ over all N basis states' },
  { color: '#fb923c', label: 'Uω — Oracle: marks the target state ω by flipping its amplitude sign (phase kickback)' },
  { color: '#38bdf8', label: 'D — Diffusion operator: inverts all amplitudes about their mean, amplifying the marked state' },
  { color: '#2a5480', label: 'M — Measurement: after k* ≈ π√N/4 iterations the target has near-unit probability' },
]

function groverOps(n, k) {
  // n = number of qubits (log₂ N), k = number of Grover iterations
  const qRange = Array.from({ length: n }, (_, i) => i)
  const ops = [
    // ① Hadamard on all qubits → |s⟩
    ...qRange.map(i => ({
      type: 'gate', label: 'H', subtitle: 'Hadamard',
      targets: [i], col: 0, color: '#a78bfa',
    })),
  ]

  // ② k Grover iterations (show up to 3 explicitly, then a "×more" block)
  const shown = Math.min(k, 3)
  for (let i = 0; i < shown; i++) {
    const col = 2 + i * 2
    ops.push({
      type: 'gate', label: 'Uω', subtitle: 'Oracle',
      targets: qRange, col, color: '#fb923c',
    })
    ops.push({
      type: 'gate', label: 'D', subtitle: 'Diffusion',
      targets: qRange, col: col + 1, color: '#38bdf8',
    })
  }

  // If more iterations remain, show a collapsed "×more" block
  if (k > 3) {
    const extraCol = 2 + shown * 2
    ops.push({
      type: 'gate',
      label: `×${k - shown}`,
      subtitle: 'more iters',
      targets: qRange,
      col: extraCol,
      color: '#475569',
    })
  }

  // ③ Measure all qubits
  const finalCol = 2 + shown * 2 + (k > 3 ? 1 : 0) + 1
  qRange.forEach(i => ops.push({ type: 'measure', targets: [i], col: finalCol }))

  return ops
}

function groverColAnnotations(k) {
  const shown = Math.min(k, 3)
  const ann = { 0: '① Superposition' }
  for (let i = 0; i < shown; i++) {
    const col = 2 + i * 2
    if (i === 0) {
      ann[col]     = '② Oracle (marks ω)'
      ann[col + 1] = '③ Diffusion (amplify)'
    }
  }
  if (k > 3) {
    ann[2 + shown * 2] = `… ${k - shown} more iterations`
  }
  const finalCol = 2 + shown * 2 + (k > 3 ? 1 : 0) + 1
  ann[finalCol] = '④ Measure'
  return ann
}

const STEPS = [
  'The Search Problem',
  'Superposition & Oracle',
  'Diffusion Operator',
  'Amplitude Amplification',
]

// ── State timeline component ───────────────────────────────────────────────────
const TL_ROW = {
  display: 'grid', gridTemplateColumns: '130px 1fr', gap: '0.75rem',
  padding: '8px 12px', background: 'rgba(255,255,255,0.02)',
  borderLeft: '2px solid var(--border)',
}
const TL_ROW_FINAL = { ...TL_ROW, borderLeft: '2px solid #34d399' }
const TL_LABEL  = { fontSize: '0.78rem', color: 'var(--text-dim)', paddingTop: 2 }
const TL_STATE  = { fontFamily: 'var(--font-mono)', fontSize: '0.82rem', color: 'var(--text)' }
const TL_NOTE   = { fontSize: '0.73rem', color: 'var(--text-dim)', marginTop: 2 }
const TL_ARROW  = { paddingLeft: '142px', color: 'var(--text-dim)', fontSize: '0.83rem', lineHeight: '16px', padding: '2px 0 2px 142px' }

function StateTimeline({ stages }) {
  return (
    <div style={{ margin: '1.25rem 0 0', overflowX: 'auto' }}>
      <div style={{ fontSize: '0.7rem', fontWeight: 700, letterSpacing: '0.1em', color: 'var(--text-dim)', marginBottom: '0.5rem' }}>
        STATE EVOLUTION
      </div>
      <div style={{ display: 'flex', flexDirection: 'column', minWidth: 360 }}>
        {stages.map((s, i) => (
          <React.Fragment key={i}>
            <div style={i === stages.length - 1 ? TL_ROW_FINAL : TL_ROW}>
              <span style={TL_LABEL}>{s.stage}</span>
              <div>
                <span style={{ ...TL_STATE, fontFamily: 'inherit' }}>
                  {typeof s.state === 'string' ? <InlineMath math={s.state} /> : s.state}
                </span>
                {s.note && <div style={TL_NOTE}>{s.note}</div>}
              </div>
            </div>
            {i < stages.length - 1 && (
              <div style={TL_ARROW}>↓{s.op ? ` ${s.op}` : ''}</div>
            )}
          </React.Fragment>
        ))}
      </div>
    </div>
  )
}

// ── Step panels ───────────────────────────────────────────────────────────────
function Step0() {
  return (
    <div>
      <h2>The Search Problem</h2>
      <p>
        Imagine an unsorted database of N items. You want to find the one item
        that satisfies a given condition — a needle in a haystack.
      </p>
      <BlockMath math="\text{Database size: } N \text{ items, 1 target}" />
      <p>
        <strong>Classically,</strong> there is no better strategy than checking
        items one by one. On average you check N/2 items; in the worst case, N.
        This is O(N) — linear time.
      </p>
      <BlockMath math="\text{Classical: } O(N) \text{ queries}" />
      <p>
        <strong>Grover's algorithm</strong> (Lov Grover, 1996) achieves this in
        O(√N) quantum queries — a quadratic speedup. This is provably optimal
        for any quantum algorithm on an unstructured database.
      </p>
      <BlockMath math="\text{Quantum (Grover): } O(\sqrt{N}) \text{ queries}" />

      <h3 style={{ color: 'var(--primary)', marginTop: '1rem', marginBottom: '0.5rem' }}>Practical Impact</h3>
      <p>
        For N = 10⁶ items, classical search needs ~500,000 steps on average.
        Grover needs only ~785 steps (π/4 × √10⁶ ≈ 785). For N = 10¹²,
        the difference is one million vs ~785,000.
      </p>
      <p>
        Grover's algorithm also has security implications: it halves the effective
        key length of symmetric encryption (e.g., AES-128 → 64-bit security),
        which is why post-quantum cryptography standards use 256-bit keys.
      </p>

      <StateTimeline stages={[
        { stage: '① Before circuit', state: String.raw`|\psi\rangle = |0\rangle^{\otimes n}`, note: 'n qubits all in ground state; database of N = 2ⁿ items' },
        { stage: '② Goal', state: String.raw`\text{find }|\omega\rangle\text{ with }P(\omega)\to 1`, op: 'Grover iterations', note: 'want to reach this in O(√N) steps, not O(N)' },
      ]} />
    </div>
  )
}

function Step1() {
  return (
    <div>
      <h2>Superposition &amp; Oracle</h2>
      <p>
        The algorithm begins by putting all N = 2ⁿ basis states into an equal
        superposition using a Hadamard gate on each qubit:
      </p>
      <BlockMath math="|s\rangle = H^{\otimes n}|0\rangle^{\otimes n} = \dfrac{1}{\sqrt{N}}\sum_x |x\rangle" />
      <p>
        Each basis state |x⟩ starts with equal amplitude 1/√N, so the
        probability of measuring any state is 1/N.
      </p>

      <h3 style={{ color: 'var(--primary)', marginTop: '1rem', marginBottom: '0.5rem' }}>The Oracle Uω</h3>
      <p>
        The oracle is a black-box operation that "marks" the target state ω by
        flipping its amplitude sign:
      </p>
      <BlockMath math="\begin{aligned}U_\omega|x\rangle &= -|x\rangle \quad \text{if } x=\omega \\[3pt] U_\omega|x\rangle &= +|x\rangle \quad \text{if } x\neq\omega\end{aligned}" />
      <p>
        This phase kickback is not directly observable — the probability of
        measuring the target is still 1/N after one oracle call. The magic
        happens when the diffusion operator amplifies this subtle mark.
      </p>
      <div className="info-box">
        <strong>The oracle encodes the problem.</strong> To search a database,
        the oracle checks "is this item the target?" In practice, it's a
        quantum circuit that computes this check reversibly.
      </div>

      <StateTimeline stages={[
        { stage: '① Initial', state: String.raw`|0\rangle^{\otimes n}`, op: 'H^⊗n', note: 'all qubits in ground state' },
        { stage: '② After H^⊗n', state: String.raw`|s\rangle = \tfrac{1}{\sqrt{N}}\sum_{x=0}^{N-1}|x\rangle`, op: 'Uω', note: 'uniform superposition; P(x) = 1/N for every basis state' },
        { stage: '③ After Uω', state: String.raw`\tfrac{1}{\sqrt{N}}\!\left[-|\omega\rangle + \textstyle\sum_{x\neq\omega}|x\rangle\right]`, note: 'target amplitude negated; probabilities still all 1/N — mark is invisible without diffusion' },
      ]} />
    </div>
  )
}

function Step2() {
  return (
    <div>
      <h2>Diffusion Operator</h2>
      <p>
        After the oracle marks the target, the <strong>Grover diffusion operator</strong> D
        amplifies the target's amplitude by inverting all amplitudes about their mean:
      </p>
      <BlockMath math="D = 2|s\rangle\langle s| - I" />
      <p>
        This is an "inversion about the average" operation. If the mean amplitude
        is μ, each amplitude aₓ becomes 2μ − aₓ. Because the oracle made the
        target amplitude negative, it is now far below the mean, so after
        inversion it is boosted above all others.
      </p>

      <h3 style={{ color: 'var(--primary)', marginTop: '1rem', marginBottom: '0.5rem' }}>
        Circuit Implementation of D
      </h3>
      <p>
        The diffusion operator can be implemented as:
      </p>
      <BlockMath math="D = H^{\otimes n}\cdot(2|0\rangle\langle 0|-I)\cdot H^{\otimes n}" />
      <p>This decomposes into:</p>
      <ol style={{ color: 'var(--text-muted)', paddingLeft: '1.25rem' }}>
        <li style={{ marginBottom: '0.35rem' }}>Apply H to all qubits</li>
        <li style={{ marginBottom: '0.35rem' }}>Apply phase flip to |0⟩ (using multi-controlled-Z)</li>
        <li style={{ marginBottom: '0.35rem' }}>Apply H to all qubits again</li>
      </ol>

      <h3 style={{ color: 'var(--primary)', marginTop: '1rem', marginBottom: '0.5rem' }}>
        One Grover Iteration = Oracle + Diffusion
      </h3>
      <p>
        Each iteration G = D · Uω rotates the state vector by 2θ where
        sin(θ) = 1/√N. After k iterations:
      </p>
      <BlockMath math="\text{amplitude}(\omega)\approx\sin\!\big((2k+1)\cdot\theta\big)" />
      <p>
        After the optimal number of iterations k* ≈ π√N/4, the target
        amplitude is close to 1 and measurement gives the answer with high probability.
      </p>

      <StateTimeline stages={[
        { stage: '③ Before D', state: String.raw`\tfrac{1}{\sqrt{N}}\!\left[-|\omega\rangle + \textstyle\sum_{x\neq\omega}|x\rangle\right]`, op: 'D (invert about mean)', note: 'mean μ ≈ (N−2)/(N√N); target is below mean by ≈ 2/√N' },
        { stage: '④ After 1 G step', state: String.raw`a_\omega\approx\tfrac{3N-4}{N\sqrt{N}},\quad a_{x\neq\omega}\approx\tfrac{N-4}{N\sqrt{N}}`, op: 'repeat G = D·Uω', note: 'target boosted ~3× relative to others; for N=4, P(ω) = 1 after just one step' },
        { stage: '⑤ After k* steps', state: String.raw`a_\omega\approx\sin\!\big((2k^*+1)\theta\big)\approx 1`, note: 'state rotated into |ω⟩; measure to find the target with near-certainty' },
      ]} />
    </div>
  )
}

function Step3({ N, target, setN, setTarget }) {
  const [amps, setAmps] = useState(() => initAmplitudes(N))
  const [iter, setIter]  = useState(0)
  const [running, setRunning] = useState(false)
  const animRef = useRef(null)
  const optIter = optimalIterations(N)

  // Reset when N or target changes
  useEffect(() => {
    setAmps(initAmplitudes(N))
    setIter(0)
    setRunning(false)
    if (animRef.current) clearInterval(animRef.current)
  }, [N, target])

  const step = useCallback(() => {
    setAmps(prev => groverStep(prev, target))
    setIter(prev => prev + 1)
  }, [target])

  const reset = () => {
    setAmps(initAmplitudes(N))
    setIter(0)
    setRunning(false)
    if (animRef.current) clearInterval(animRef.current)
  }

  useEffect(() => {
    if (running) {
      animRef.current = setInterval(() => {
        setAmps(prev => {
          const next = groverStep(prev, target)
          return next
        })
        setIter(prev => {
          const next = prev + 1
          if (next >= optIter * 2) {
            setRunning(false)
            clearInterval(animRef.current)
          }
          return next
        })
      }, 600)
    } else {
      clearInterval(animRef.current)
    }
    return () => clearInterval(animRef.current)
  }, [running, target, optIter])

  const probTarget = amps[target] ** 2
  const maxAmp     = Math.max(...amps.map(Math.abs))
  const CHART_H    = 160

  // Only display first 16 for readability
  const displayN = Math.min(N, 16)
  const displayAmps = amps.slice(0, displayN)

  return (
    <div>
      <h2>Amplitude Amplification</h2>
      <p>
        Watch how Grover iterations concentrate probability on the target state.
        Each iteration boosts the target amplitude while suppressing all others.
      </p>

      {/* Config */}
      <div style={{ display: 'flex', gap: '1rem', flexWrap: 'wrap', marginBottom: '1rem' }}>
        <div>
          <label style={{ display: 'block', fontSize: '0.8rem', color: 'var(--text-muted)', marginBottom: 3 }}>
            Database size N
          </label>
          <select value={N} onChange={e => { setN(Number(e.target.value)) }}
            style={{ padding: '6px 12px', background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: 'var(--radius)', color: 'var(--text)', fontFamily: 'var(--font-mono)' }}>
            {[4, 8, 16, 32, 64].map(n => <option key={n} value={n}>{n}</option>)}
          </select>
        </div>
        <div>
          <label style={{ display: 'block', fontSize: '0.8rem', color: 'var(--text-muted)', marginBottom: 3 }}>
            Target index ω
          </label>
          <select value={target} onChange={e => setTarget(Number(e.target.value))}
            style={{ padding: '6px 12px', background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: 'var(--radius)', color: 'var(--text)', fontFamily: 'var(--font-mono)' }}>
            {Array.from({ length: Math.min(N, 16) }, (_, i) => (
              <option key={i} value={i}>{i}</option>
            ))}
          </select>
        </div>
      </div>

      {/* Amplitude chart */}
      <div className="amplitude-chart">
        <div style={{ fontSize: '0.82rem', color: 'var(--text-muted)' }}>
          Amplitude |ψ⟩ — iteration {iter} of ~{optIter} optimal
          {N > 16 && <span style={{ marginLeft: 8, color: 'var(--text-dim)' }}>(showing first 16 of {N})</span>}
        </div>

        <div className="amp-bars">
          {displayAmps.map((a, i) => {
            const h = Math.abs(a) / (maxAmp || 1) * CHART_H
            const isTarget = i === target
            return (
              <div key={i} className="amp-bar-wrap">
                <div
                  className={'amp-bar ' + (isTarget ? 'target-bar' : 'normal-bar')}
                  style={{ height: `${h}px` }}
                />
                <span className="amp-label">{i === target ? `ω=${i}` : i}</span>
              </div>
            )
          })}
        </div>

        <div className="stats-row">
          <div className="stat">
            <span className="stat-label">Iteration</span>
            <span className="stat-value">{iter} / {optIter}</span>
          </div>
          <div className="stat">
            <span className="stat-label">P(target)</span>
            <span className={'stat-value' + (probTarget > 0.9 ? ' green' : '')}>
              {(probTarget * 100).toFixed(1)}%
            </span>
          </div>
          <div className="stat">
            <span className="stat-label">Amplitude ω</span>
            <span className="stat-value">{amps[target].toFixed(4)}</span>
          </div>
          <div className="stat">
            <span className="stat-label">Optimal k*</span>
            <span className="stat-value">⌊π√{N}/4⌋ = {optIter}</span>
          </div>
        </div>
      </div>

      <div className="btn-group mt-2">
        <button className="btn btn-primary btn-sm" onClick={step} disabled={running}>
          Step +1
        </button>
        <button className="btn btn-outline btn-sm" onClick={() => setRunning(r => !r)}>
          {running ? 'Pause' : 'Auto-run'}
        </button>
        <button className="btn btn-sm" onClick={reset}
          style={{ background: 'none', border: '1px solid var(--border)', color: 'var(--text-muted)' }}>
          Reset
        </button>
      </div>

      <div style={{ marginTop: '0.75rem', padding: '8px 12px', background: 'rgba(255,255,255,0.02)', borderLeft: '2px solid var(--border)', fontSize: '0.82rem', color: 'var(--text-muted)' }}>
        <strong style={{ color: 'var(--text)' }}>Reading the chart:</strong>{' '}
        bar height = amplitude αₓ; bar² = P(x) = probability of measuring state x.
        The orange bar grows as each Grover step rotates the state vector toward |ω⟩.
        After k* iterations: P(ω) = sin²((2k*+1)θ) ≈ 1, where sin(θ) = 1/√N.
      </div>

      <h3 style={{ color: 'var(--primary)', marginTop: '1.5rem', marginBottom: '0.5rem' }}>
        Circuit for n = log₂({N}) = {Math.log2(N)} qubits, k* = {optIter} iterations
      </h3>
      <p style={{ color: 'var(--text-muted)', fontSize: '0.85rem', marginBottom: '0.75rem' }}>
        Each Grover iteration = one Oracle (Uω) + one Diffusion (D). After k* ≈ π√N/4
        iterations the target state's amplitude is near 1.
      </p>
      <div className="circuit-wrap">
        <QuantumCircuit
          qubits={groverQubits.slice(0, Math.log2(N))}
          ops={groverOps(Math.log2(N), optIter)}
          colAnnotations={groverColAnnotations(optIter)}
          colWidth={95}
          rowHeight={52}
        />
      </div>

      {/* Legend */}
      <div style={{ marginTop: '1rem', display: 'flex', flexDirection: 'column', gap: '6px' }}>
        {GROVER_LEGEND.map(({ color, label }) => (
          <div key={label} style={{ display: 'flex', alignItems: 'flex-start', gap: '10px', fontSize: '0.82rem' }}>
            <span style={{
              display: 'inline-block', width: 14, height: 14, borderRadius: 3,
              background: color, flexShrink: 0, marginTop: 1,
              border: `1.5px solid ${color}`, opacity: 0.85,
            }} />
            <span style={{ color: 'var(--text-muted)', lineHeight: 1.4 }}>{label}</span>
          </div>
        ))}
      </div>
    </div>
  )
}

// ── Main Grover page ───────────────────────────────────────────────────────────
export default function Grover() {
  const [step,   setStep]   = useState(0)
  const [N,      setN]      = useState(16)
  const [target, setTarget] = useState(5)

  const stepComponents = [
    <Step0 key={0} />,
    <Step1 key={1} />,
    <Step2 key={2} />,
    <Step3 key={3} N={N} target={target} setN={setN} setTarget={setTarget} />,
  ]

  return (
    <div className="page">
      <div style={{ marginBottom: '1.5rem' }}>
        <Link to="/walkthroughs" style={{ color: 'var(--text-muted)', fontSize: '0.85rem' }}>
          ← Walkthroughs
        </Link>
        <h1 className="page-title" style={{ marginTop: '0.5rem' }}>Grover's Algorithm</h1>
        <div className="flex items-center gap-1">
          <span className="badge badge-green">Search</span>
          <span className="text-muted text-sm">Lov Grover, 1996</span>
        </div>
      </div>

      <div className="walkthrough">
        <aside className="step-nav card">
          <div style={{ fontSize: '0.8rem', color: 'var(--text-dim)', marginBottom: '0.75rem', fontWeight: 600 }}>
            STEPS
          </div>
          <ul className="step-list">
            {STEPS.map((label, i) => (
              <li key={i}
                className={'step-item' + (i === step ? ' active' : '') + (i < step ? ' done' : '')}
                onClick={() => setStep(i)}
              >
                <span className="step-num">{i < step ? '✓' : i + 1}</span>
                <span className="step-label">{label}</span>
              </li>
            ))}
          </ul>

          <div style={{ marginTop: '1.5rem', paddingTop: '1rem', borderTop: '1px solid var(--border)' }}>
            <div style={{ fontSize: '0.8rem', color: 'var(--text-dim)', marginBottom: '0.5rem' }}>SIMULATION</div>
            <div className="font-mono text-sm" style={{ color: 'var(--primary)' }}>N = {N}</div>
            <div className="font-mono text-sm" style={{ color: 'var(--primary)' }}>target ω = {target}</div>
            <div className="font-mono text-sm" style={{ color: 'var(--accent)' }}>
              k* = {optimalIterations(N)} iters
            </div>
          </div>
        </aside>

        <div className="step-content">
          <div className="step-panel card">
            {stepComponents[step]}
          </div>

          <div className="btn-group mt-2">
            <button className="btn btn-outline btn-sm" onClick={() => setStep(s => Math.max(0, s - 1))} disabled={step === 0}>
              ← Previous
            </button>
            <button className="btn btn-primary btn-sm" onClick={() => setStep(s => Math.min(STEPS.length - 1, s + 1))} disabled={step === STEPS.length - 1}>
              Next →
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}
