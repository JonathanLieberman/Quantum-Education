import React, { useState, useMemo } from 'react'
import { Link } from 'react-router-dom'
import QuantumCircuit from '../../components/QuantumCircuit'
import { BlockMath, InlineMath } from '../../components/Math'

// ── Math helpers ──────────────────────────────────────────────────────────────
function gcd(a, b) { while (b) { [a, b] = [b, a % b] } return a }

function findPeriod(a, N) {
  const rows = []
  let x = 1
  for (let k = 0; k <= 30; k++) {
    rows.push({ k, val: x })
    if (k > 0 && x === 1) return { period: k, rows }
    x = (x * a) % N
  }
  return { period: null, rows }
}

const STEPS = [
  'The Factoring Problem',
  'Classical Preprocessing',
  'Quantum Period Finding',
  'Quantum Fourier Transform',
  'Extracting the Factors',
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

// ── Shor circuit schematic ─────────────────────────────────────────────────────
// Qubit labels: top register holds superposition of x; bottom holds f(x) = aˣ mod N
const shorQubits = ['|x₀⟩', '|x₁⟩', '|x₂⟩', '|x₃⟩', '|f₀⟩', '|f₁⟩', '|f₂⟩', '|f₃⟩']

const shorOps = [
  // ① Hadamard on top register → equal superposition of all 2ⁿ inputs
  { type: 'gate', label: 'H', subtitle: 'Hadamard', targets: [0], col: 0, color: '#a78bfa' },
  { type: 'gate', label: 'H', subtitle: 'Hadamard', targets: [1], col: 0, color: '#a78bfa' },
  { type: 'gate', label: 'H', subtitle: 'Hadamard', targets: [2], col: 0, color: '#a78bfa' },
  { type: 'gate', label: 'H', subtitle: 'Hadamard', targets: [3], col: 0, color: '#a78bfa' },
  // ② Controlled-Uₐ: computes f(x) = aˣ mod N in bottom register, entangling both
  { type: 'gate', label: 'Uₐ', subtitle: 'aˣ mod N', targets: [0, 1, 2, 3, 4, 5, 6, 7], col: 2, color: '#38bdf8' },
  // ③ Inverse QFT on top register → encodes period r in measurement probabilities
  { type: 'gate', label: 'QFT†', subtitle: 'Period est.', targets: [0, 1, 2, 3], col: 4, color: '#34d399' },
  // ④ Measure top register → classical post-processing extracts r, then factors
  { type: 'measure', targets: [0], col: 6 },
  { type: 'measure', targets: [1], col: 6 },
  { type: 'measure', targets: [2], col: 6 },
  { type: 'measure', targets: [3], col: 6 },
]

const shorColAnnotations = {
  0: '① Superposition',
  2: '② Modular Exponentiation',
  4: '③ Inverse QFT',
  6: '④ Measure',
}

const SHOR_LEGEND = [
  { color: '#a78bfa', label: 'H — Hadamard gate: creates equal superposition of all inputs' },
  { color: '#38bdf8', label: 'Uₐ — Controlled modular exponentiation: computes aˣ mod N, entangling both registers' },
  { color: '#34d399', label: 'QFT† — Inverse Quantum Fourier Transform: converts periodic amplitude pattern into a measurable period r' },
  { color: '#2a5480', label: 'M — Measurement: collapses top register; classical continued-fractions algorithm extracts r from result' },
]

// ── Step panels ───────────────────────────────────────────────────────────────
function Step0() {
  return (
    <div>
      <h2>The Factoring Problem</h2>
      <p>
        Given a large integer N, find its prime factors. For example, 15 = 3 × 5.
        This seems simple for small numbers, but becomes extremely hard as N grows.
      </p>
      <BlockMath math="N = p\times q,\;\text{where }p\text{ and }q\text{ are prime}" />
      <p>
        The security of <strong>RSA encryption</strong> (used to secure most internet
        traffic) relies entirely on this hardness. A 2048-bit RSA key requires
        factoring a number with ~617 decimal digits.
      </p>

      <h3 style={{ color: 'var(--primary)', marginTop: '1.25rem', marginBottom: '0.5rem' }}>
        Classical Hardness
      </h3>
      <p>
        The best known classical algorithm — the General Number Field Sieve — runs in:
      </p>
      <BlockMath math="O\!\left(\exp\!\left(c\cdot(\log N)^{1/3}\cdot(\log\!\log N)^{2/3}\right)\right)" />
      <p>
        For a 2048-bit number this would take longer than the age of the universe on
        any classical computer. <strong>Shor's algorithm</strong> (1994) does it in
        polynomial time on a quantum computer.
      </p>

      <BlockMath math="\text{Quantum: }O\!\left((\log N)^2\cdot(\log\!\log N)\cdot(\log\!\log\!\log N)\right)" />

      <StateTimeline stages={[
        { stage: '① System start', state: String.raw`|\psi\rangle=|0\rangle^{\otimes n}\otimes|0\rangle^{\otimes m}`, op: 'classical preprocessing', note: 'n-qubit top register (input) + m-qubit bottom register (output), both in ground state' },
        { stage: '② Goal', state: String.raw`\text{extract }p,q\text{ such that }N=p\times q`, note: 'achieved by finding the period r of f(x) = aˣ mod N, then using gcd' },
      ]} />
    </div>
  )
}

function Step1({ N, setN, a, setA, gcResult }) {
  return (
    <div>
      <h2>Classical Preprocessing</h2>
      <p>
        Before the quantum part, we do classical checks. Choose N to factor and a
        base a where 1 &lt; a &lt; N. Then check gcd(a, N):
      </p>

      <div className="card mt-2 mb-2" style={{ maxWidth: 480 }}>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
          <div>
            <label style={{ display: 'block', color: 'var(--text-muted)', fontSize: '0.85rem', marginBottom: 4 }}>
              N (number to factor)
            </label>
            <select
              value={N}
              onChange={e => setN(Number(e.target.value))}
              style={{
                width: '100%', padding: '8px 12px', background: 'var(--surface)',
                border: '1px solid var(--border)', borderRadius: 'var(--radius)',
                color: 'var(--text)', fontFamily: 'var(--font-mono)', fontSize: '0.9rem',
              }}
            >
              {[15, 21, 35, 51, 77].map(n => (
                <option key={n} value={n}>{n}</option>
              ))}
            </select>
          </div>
          <div>
            <label style={{ display: 'block', color: 'var(--text-muted)', fontSize: '0.85rem', marginBottom: 4 }}>
              a (base, coprime to N)
            </label>
            <select
              value={a}
              onChange={e => setA(Number(e.target.value))}
              style={{
                width: '100%', padding: '8px 12px', background: 'var(--surface)',
                border: '1px solid var(--border)', borderRadius: 'var(--radius)',
                color: 'var(--text)', fontFamily: 'var(--font-mono)', fontSize: '0.9rem',
              }}
            >
              {Array.from({ length: N - 2 }, (_, i) => i + 2)
                .filter(x => gcd(x, N) === 1 && x !== N - 1)
                .slice(0, 10)
                .map(x => <option key={x} value={x}>{x}</option>)}
            </select>
          </div>
        </div>
      </div>

      <div className="math-block">gcd({a}, {N}) = {gcResult}</div>

      {gcResult > 1 ? (
        <div className="info-box" style={{ borderColor: 'rgba(52,211,153,0.3)', background: 'rgba(52,211,153,0.08)' }}>
          <strong style={{ color: 'var(--accent)' }}>Lucky!</strong> gcd(a, N) = {gcResult} &gt; 1,
          so {gcResult} is already a factor of {N} — no quantum computation needed!
        </div>
      ) : (
        <div className="info-box">
          <strong>Good:</strong> gcd({a}, {N}) = 1, so a and N are coprime.
          We proceed to quantum period-finding.
        </div>
      )}

      <p style={{ color: 'var(--text-muted)', marginTop: '1rem' }}>
        <strong style={{ color: 'var(--text)' }}>Key insight:</strong> Factoring N reduces to
        finding the period r of the function f(x) = aˣ mod N. Once we have r, we can
        compute the factors using classical math.
      </p>

      <h3 style={{ color: 'var(--primary)', marginTop: '1.25rem', marginBottom: '0.5rem' }}>
        Choosing a Good Value for a
      </h3>
      <p style={{ color: 'var(--text-muted)', marginBottom: '0.75rem' }}>
        In the real algorithm a is picked <strong style={{ color: 'var(--text)' }}>uniformly at random</strong> from
        the coprime values {'{'}2 … N−2{'}'}. Not every a works — the algorithm may need to restart.
        The table below shows what can go wrong:
      </p>
      <div style={{ overflowX: 'auto', marginBottom: '0.75rem' }}>
        <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.83rem', minWidth: 420 }}>
          <thead>
            <tr>
              <th style={{ padding: '6px 12px', textAlign: 'left', color: 'var(--text-muted)', fontWeight: 600, fontSize: '0.78rem', borderBottom: '1px solid var(--border)' }}>Condition</th>
              <th style={{ padding: '6px 12px', textAlign: 'left', color: 'var(--text-muted)', fontWeight: 600, fontSize: '0.78rem', borderBottom: '1px solid var(--border)' }}>What happens</th>
              <th style={{ padding: '6px 12px', textAlign: 'left', color: 'var(--text-muted)', fontWeight: 600, fontSize: '0.78rem', borderBottom: '1px solid var(--border)' }}>How to detect</th>
            </tr>
          </thead>
          <tbody>
            {[
              {
                cond: 'gcd(a, N) > 1',
                what: 'Factor found immediately — no quantum step needed',
                how: 'gcd result above is > 1 (highlighted green)',
                good: true,
              },
              {
                cond: 'Period r is odd',
                what: 'a^(r/2) is not an integer exponent — cannot compute gcd step',
                how: 'Period table shows odd r; Step 5 flags this',
                good: false,
              },
              {
                cond: 'a^(r/2) ≡ −1 (mod N)',
                what: 'gcd(a^(r/2)±1, N) yields trivial factors (1 or N)',
                how: 'Step 5 factor extraction shows 1 or N as result',
                good: false,
              },
              {
                cond: 'a = N − 1',
                what: 'Period is always 2, but a^(r/2) = N−1 ≡ −1 — always fails above check',
                how: 'Excluded from selector; period table shows r = 2',
                good: false,
              },
            ].map(({ cond, what, how, good }) => (
              <tr key={cond}>
                <td style={{ padding: '7px 12px', borderBottom: '1px solid var(--border)', fontFamily: 'var(--font-mono)', fontSize: '0.8rem', color: good ? 'var(--accent)' : 'var(--text)' }}>{cond}</td>
                <td style={{ padding: '7px 12px', borderBottom: '1px solid var(--border)', color: 'var(--text-muted)' }}>{what}</td>
                <td style={{ padding: '7px 12px', borderBottom: '1px solid var(--border)', color: 'var(--text-dim)', fontSize: '0.8rem' }}>{how}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <div className="info-box">
        <strong>Success probability:</strong> For most composite N, at least half of all
        valid choices of a will yield an even period r with a^(r/2) ≢ −1 (mod N).
        This means the expected number of restarts is ≤ 2 — a constant overhead that
        does not affect the overall polynomial time complexity.
      </div>

      <StateTimeline stages={[
        { stage: '① Quantum state', state: String.raw`|0000\rangle_{\text{top}}\otimes|0000\rangle_{\text{bot}}`, op: 'H^⊗4 on top register', note: 'both registers initialized to |0⟩ before the circuit runs' },
        { stage: '② Next step', state: String.raw`\tfrac{1}{4}\sum_{x=0}^{15}|x\rangle\otimes|0000\rangle`, note: 'Hadamards create uniform superposition of all 16 inputs; bottom still |0⟩' },
      ]} />
    </div>
  )
}

function Step2({ a, N }) {
  const { period, rows } = useMemo(() => findPeriod(a, N), [a, N])
  const display = rows.slice(0, 20)

  return (
    <div>
      <h2>Quantum Period Finding</h2>
      <p>
        We need to find the smallest r such that:
      </p>
      <BlockMath math="a^r\equiv 1\pmod{N}" />
      <p>
        The quantum computer finds r in O((log N)²) operations, while classically this
        takes O(√N) or worse. Below is the sequence a^x mod N — the period is the first
        time it returns to 1:
      </p>

      <table className="period-table">
        <thead>
          <tr>
            <th>x</th>
            <th>{a}^x mod {N}</th>
            <th>Note</th>
          </tr>
        </thead>
        <tbody>
          {display.map(({ k, val }) => (
            <tr key={k} className={val === 1 && k > 0 ? 'period-row' : ''}>
              <td>{k}</td>
              <td>{val}</td>
              <td>{val === 1 && k > 0 ? `← period r = ${k}` : val === 1 && k === 0 ? '(start)' : ''}</td>
            </tr>
          ))}
        </tbody>
      </table>

      {period ? (
        <div className="info-box" style={{ marginTop: '1rem' }}>
          Found period <strong style={{ color: 'var(--accent)' }}>r = {period}</strong>.
          On a quantum computer, this is found using the Quantum Fourier Transform
          without explicitly computing every row.
        </div>
      ) : (
        <div className="info-box">
          Period not found in 20 steps — try a different value of a.
        </div>
      )}

      <StateTimeline stages={[
        { stage: '① Initial', state: String.raw`|0000\rangle\otimes|0000\rangle`, op: 'H^⊗4 on top register', note: 'both registers in ground state' },
        { stage: '② After H^⊗4', state: String.raw`\tfrac{1}{4}\sum_{x=0}^{15}|x\rangle\otimes|0000\rangle`, op: 'Uₐ (modular exponentiation)', note: 'uniform superposition of all 16 inputs; bottom untouched' },
        { stage: '③ After Uₐ', state: String.raw`\tfrac{1}{4}\sum_x|x\rangle\otimes|a^x\bmod N\rangle`, op: 'measure bottom register', note: 'entangled: each basis state |x⟩ is paired with f(x) = aˣ mod N' },
        { stage: '④ After measure', state: String.raw`\tfrac{1}{\sqrt{r}}\sum_{k=0}^{r-1}|kr+j_0\rangle`, note: 'bottom collapsed to |f(j₀)⟩; top holds periodic superposition with period r' },
      ]} />
    </div>
  )
}

// ── Mini circuits used in Step 3 ──────────────────────────────────────────────
// 3-qubit QFT (forward) — illustrates the H + controlled-Rk + SWAP decomposition
const qftMiniQubits = ['|q₀⟩', '|q₁⟩', '|q₂⟩']
const qftMiniOps = [
  { type: 'gate', label: 'H',  targets: [0], col: 0, color: '#a78bfa' },
  { type: 'gate', label: 'R₂', subtitle: '=S', targets: [0], col: 1, control: 1, color: '#38bdf8' },
  { type: 'gate', label: 'R₃', subtitle: '=T', targets: [0], col: 2, control: 2, color: '#38bdf8' },
  { type: 'gate', label: 'H',  targets: [1], col: 3, color: '#a78bfa' },
  { type: 'gate', label: 'R₂', subtitle: '=S', targets: [1], col: 4, control: 2, color: '#38bdf8' },
  { type: 'gate', label: 'H',  targets: [2], col: 5, color: '#a78bfa' },
  { type: 'swap', targets: [0, 2], col: 6, color: '#34d399' },
]
const qftMiniAnnotations = { 0: '① q₀ step', 3: '② q₁ step', 5: '③ q₂ step', 6: '④ reorder' }

// Uₐ decomposition — shows controlled modular multiplications via repeated squaring
const uaMiniQubits = ['|x₀⟩', '|x₁⟩', '|x₂⟩', '|x₃⟩', '|f⟩']
const uaMiniOps = [
  { type: 'gate', label: 'c-U', subtitle: '×a¹', targets: [4], col: 0, control: 0, color: '#fb923c' },
  { type: 'gate', label: 'c-U', subtitle: '×a²', targets: [4], col: 1, control: 1, color: '#fb923c' },
  { type: 'gate', label: 'c-U', subtitle: '×a⁴', targets: [4], col: 2, control: 2, color: '#fb923c' },
  { type: 'gate', label: 'c-U', subtitle: '×a⁸', targets: [4], col: 3, control: 3, color: '#fb923c' },
]
const uaMiniAnnotations = { 0: 'ctrl x₀', 1: 'ctrl x₁', 2: 'ctrl x₂', 3: 'ctrl x₃' }

function Step3() {
  const tdStyle = {
    padding: '7px 12px', borderBottom: '1px solid var(--border)',
    fontSize: '0.83rem', lineHeight: 1.4,
  }
  const thStyle = {
    padding: '6px 12px', textAlign: 'left', color: 'var(--text-muted)',
    fontWeight: 600, fontSize: '0.78rem', letterSpacing: '0.04em',
    borderBottom: '1px solid var(--border)',
  }

  return (
    <div>
      <h2>Quantum Fourier Transform</h2>
      <p>
        The Quantum Fourier Transform (QFT) is the quantum analogue of the discrete
        Fourier transform. It maps computational basis states to frequency-domain states:
      </p>
      <BlockMath math="\text{QFT}|j\rangle=\dfrac{1}{\sqrt{N}}\sum_k e^{2\pi ijk/N}|k\rangle" />
      <p>
        In Shor's algorithm, the <em>inverse</em> QFT (QFT†) is applied to the top
        register after modular exponentiation. It transforms the periodic amplitude
        pattern into sharp measurement peaks at multiples of 2ⁿ/r.
      </p>

      {/* ── Register type table ── */}
      <h3 style={{ color: 'var(--primary)', marginTop: '1.25rem', marginBottom: '0.5rem' }}>
        Circuit Registers: Qubits vs Classical Bits
      </h3>
      <div style={{ overflowX: 'auto', marginBottom: '1.25rem' }}>
        <table style={{ width: '100%', borderCollapse: 'collapse', minWidth: 500 }}>
          <thead>
            <tr>
              <th style={thStyle}>Register</th>
              <th style={thStyle}>Wires</th>
              <th style={thStyle}>Type</th>
              <th style={thStyle}>Role</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td style={tdStyle}><span style={{ color: 'var(--secondary)', fontFamily: 'var(--font-mono)' }}>Top (input)</span></td>
              <td style={{ ...tdStyle, fontFamily: 'var(--font-mono)', fontSize: '0.8rem' }}>|x₀⟩ – |x₃⟩</td>
              <td style={tdStyle}>
                <span style={{ background: 'rgba(167,139,250,0.15)', color: '#a78bfa', borderRadius: 4, padding: '2px 7px', fontSize: '0.78rem', fontWeight: 600 }}>
                  quantum
                </span>
              </td>
              <td style={{ ...tdStyle, color: 'var(--text-muted)' }}>
                Holds superposition of all 2ⁿ inputs simultaneously.
                H gates prepare |0…0⟩ → (|0⟩+|1⟩)⊗n / √2ⁿ.
              </td>
            </tr>
            <tr>
              <td style={tdStyle}><span style={{ color: 'var(--primary)', fontFamily: 'var(--font-mono)' }}>Bottom (output)</span></td>
              <td style={{ ...tdStyle, fontFamily: 'var(--font-mono)', fontSize: '0.8rem' }}>|f₀⟩ – |f₃⟩</td>
              <td style={tdStyle}>
                <span style={{ background: 'rgba(56,189,248,0.15)', color: '#38bdf8', borderRadius: 4, padding: '2px 7px', fontSize: '0.78rem', fontWeight: 600 }}>
                  quantum
                </span>
              </td>
              <td style={{ ...tdStyle, color: 'var(--text-muted)' }}>
                Stores f(x) = aˣ mod N, entangled with the top register
                via Uₐ. Measuring it collapses top into a periodic state.
              </td>
            </tr>
            <tr>
              <td style={tdStyle}><span style={{ color: 'var(--accent)', fontFamily: 'var(--font-mono)' }}>After M gates</span></td>
              <td style={{ ...tdStyle, fontFamily: 'var(--font-mono)', fontSize: '0.8rem' }}>x₀ – x₃</td>
              <td style={tdStyle}>
                <span style={{ background: 'rgba(52,211,153,0.15)', color: '#34d399', borderRadius: 4, padding: '2px 7px', fontSize: '0.78rem', fontWeight: 600 }}>
                  classical
                </span>
              </td>
              <td style={{ ...tdStyle, color: 'var(--text-muted)' }}>
                Collapsed classical bits fed into the continued-fractions
                algorithm to extract the period r.
              </td>
            </tr>
          </tbody>
        </table>
      </div>

      {/* ── Full circuit schematic ── */}
      <h3 style={{ color: 'var(--primary)', marginTop: '1rem', marginBottom: '0.5rem' }}>
        Full Circuit Schematic
      </h3>
      <div className="circuit-wrap">
        <QuantumCircuit
          qubits={shorQubits}
          ops={shorOps}
          colAnnotations={shorColAnnotations}
          colWidth={100}
          rowHeight={48}
        />
      </div>

      {/* Legend */}
      <div style={{ marginTop: '0.75rem', display: 'flex', flexDirection: 'column', gap: '6px' }}>
        {SHOR_LEGEND.map(({ color, label }) => (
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

      {/* ── QFT† decomposition ── */}
      <h3 style={{ color: 'var(--primary)', marginTop: '1.5rem', marginBottom: '0.5rem' }}>
        Inside QFT†: Gate Decomposition
      </h3>
      <p style={{ color: 'var(--text-muted)', marginBottom: '0.75rem' }}>
        The n-qubit QFT applies three operations to each qubit in sequence (shown for 3 qubits):
      </p>
      <ol style={{ color: 'var(--text-muted)', paddingLeft: '1.25rem', marginBottom: '0.75rem', lineHeight: 1.8 }}>
        <li>
          <strong style={{ color: 'var(--text)' }}>Hadamard (H):</strong> Creates superposition
          on the current qubit — maps |0⟩→(|0⟩+|1⟩)/√2 and |1⟩→(|0⟩−|1⟩)/√2.
        </li>
        <li>
          <strong style={{ color: 'var(--text)' }}>Controlled-Rk phase gates:</strong> Each Rk
          applies a conditional phase e^(2πi/2^k), controlled by a lower qubit.
          R₂ is the <strong style={{ color: '#38bdf8' }}>S gate</strong> (π/2 phase);
          R₃ is the <strong style={{ color: '#38bdf8' }}>T gate</strong> (π/4 phase) —
          both available in the Bloch Sphere Visualizer.
        </li>
        <li>
          <strong style={{ color: 'var(--text)' }}>SWAP gates:</strong> Reverse the qubit
          order so the output matches the standard frequency ordering.
        </li>
      </ol>

      <div style={{ marginBottom: '0.5rem', fontSize: '0.83rem', color: 'var(--text-muted)' }}>
        3-qubit QFT circuit (QFT† just reverses this with R₂†=S†, R₃†=T†):
      </div>
      <div className="circuit-wrap">
        <QuantumCircuit
          qubits={qftMiniQubits}
          ops={qftMiniOps}
          colAnnotations={qftMiniAnnotations}
          colWidth={82}
          rowHeight={52}
        />
      </div>

      {/* Rk ↔ S/T reference */}
      <div style={{
        marginTop: '0.75rem', display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(160px, 1fr))',
        gap: '0.5rem',
      }}>
        {[
          { gate: 'R₂', eq: 'S gate', phase: 'e^(iπ/2)', deg: '90°', color: '#38bdf8' },
          { gate: 'R₃', eq: 'T gate', phase: 'e^(iπ/4)', deg: '45°', color: '#38bdf8' },
          { gate: 'R₄', eq: '(not standard)', phase: 'e^(iπ/8)', deg: '22.5°', color: '#64748b' },
        ].map(({ gate, eq, phase, deg, color }) => (
          <div key={gate} style={{
            background: 'var(--surface)', border: '1px solid var(--border)',
            borderRadius: 6, padding: '8px 12px', fontSize: '0.8rem',
          }}>
            <span style={{ color, fontFamily: 'var(--font-mono)', fontWeight: 700 }}>{gate}</span>
            <span style={{ color: 'var(--text-muted)' }}> = {eq}</span>
            <div style={{ color: 'var(--text-dim)', marginTop: 3, fontFamily: 'var(--font-mono)', fontSize: '0.75rem' }}>
              {phase} &nbsp; ({deg})
            </div>
          </div>
        ))}
      </div>

      {/* ── Uₐ decomposition ── */}
      <h3 style={{ color: 'var(--primary)', marginTop: '1.5rem', marginBottom: '0.5rem' }}>
        Inside Uₐ: Modular Exponentiation
      </h3>
      <p style={{ color: 'var(--text-muted)', marginBottom: '0.75rem' }}>
        Uₐ computes f(x) = aˣ mod N using <strong style={{ color: 'var(--text)' }}>quantum repeated squaring</strong>.
        Writing x in binary (x = x₀ + 2x₁ + 4x₂ + 8x₃) gives:
      </p>
      <BlockMath math="a^x = a^{x_0\cdot 1}\cdot a^{x_1\cdot 2}\cdot a^{x_2\cdot 4}\cdot a^{x_3\cdot 8}\pmod{N}" />
      <p style={{ color: 'var(--text-muted)', marginBottom: '0.75rem' }}>
        Each factor is applied as a <strong style={{ color: '#fb923c' }}>controlled modular multiplication</strong>:
        if qubit xₖ = |1⟩, multiply the bottom register by a^(2^k) mod N; otherwise do nothing.
        This produces a quantum superposition of all values aˣ mod N simultaneously.
      </p>
      <div style={{ marginBottom: '0.5rem', fontSize: '0.83rem', color: 'var(--text-muted)' }}>
        Uₐ decomposed into 4 controlled multiplications (|f⟩ is the bottom register, simplified):
      </div>
      <div className="circuit-wrap">
        <QuantumCircuit
          qubits={uaMiniQubits}
          ops={uaMiniOps}
          colAnnotations={uaMiniAnnotations}
          colWidth={88}
          rowHeight={50}
        />
      </div>
      <div className="info-box" style={{ marginTop: '0.75rem', fontSize: '0.85rem' }}>
        <strong>Gate depth:</strong> Each c-U gate is itself a quantum adder circuit built from
        <strong style={{ color: 'var(--primary)' }}> CCX (Toffoli)</strong> and CNOT gates —
        3 qubits in, flips the target only when both controls are |1⟩.
        Uₐ is the most gate-intensive part of Shor's algorithm and the main reason it requires
        error-corrected qubits to run at scale.
      </div>

      <div className="info-box mt-2">
        <strong>Why inverse QFT?</strong> After the Uₐ step the top register holds a
        superposition whose amplitudes repeat with period r. The QFT† converts that periodic
        structure into sharp peaks at integer multiples of 2ⁿ/r — the
        continued-fractions algorithm then recovers r from a single measurement.
      </div>

      <StateTimeline stages={[
        { stage: '① Superposition', state: String.raw`\tfrac{1}{4}\sum_{x=0}^{15}|x\rangle\otimes|0\rangle`, op: 'Uₐ', note: 'circuit checkpoint ①: top in equal superposition, bottom ready' },
        { stage: '② After Uₐ', state: String.raw`\tfrac{1}{4}\sum_x|x\rangle\otimes|a^x\bmod N\rangle`, op: 'QFT† on top register', note: 'checkpoint ②: entangled state; periodic structure encoded in amplitudes' },
        { stage: '③ After QFT†', state: String.raw`\text{peaks at }|y\rangle\text{ where }y\approx k\cdot 2^n/r`, op: 'measure top register', note: 'checkpoint ③: periodic pattern → frequency spikes; one QFT output dominates' },
        { stage: '④ Measured', state: String.raw`y\;\text{(classical integer)}`, note: 'classical bits; continued-fractions on y/2ⁿ ≈ m/r reveals period r' },
      ]} />
    </div>
  )
}

function Step4({ a, N }) {
  const { period } = useMemo(() => findPeriod(a, N), [a, N])

  const factors = useMemo(() => {
    if (!period || period % 2 !== 0) return null
    const half = period / 2
    const c1 = Math.round(Math.pow(a, half)) % N
    const f1 = gcd(c1 + 1, N)
    const f2 = gcd(c1 - 1, N)
    return { c1, f1, f2, half }
  }, [a, N, period])

  return (
    <div>
      <h2>Extracting the Factors</h2>
      <p>
        Once we have the period r, we use classical math to extract the prime factors.
        If r is even and a^(r/2) ≢ −1 (mod N), then:
      </p>
      <BlockMath math="\begin{aligned}\text{factor}_1&=\gcd(a^{r/2}+1,\;N)\\\text{factor}_2&=\gcd(a^{r/2}-1,\;N)\end{aligned}" />

      {period ? (
        <div style={{ marginTop: '1rem' }}>
          <div className="math-block">
            r = {period}{period % 2 === 0 ? ' (even ✓)' : ' (odd — restart with different a)'}
          </div>
          {factors ? (
            <>
              <div className="math-block">
                {a}^({period}/2) mod {N} = {factors.c1}{'\n'}
                gcd({factors.c1} + 1, {N}) = gcd({factors.c1 + 1}, {N}) = <strong>{factors.f1}</strong>{'\n'}
                gcd({factors.c1} − 1, {N}) = gcd({factors.c1 - 1 < 0 ? factors.c1 - 1 + N : factors.c1 - 1}, {N}) = <strong>{factors.f2}</strong>
              </div>
              {factors.f1 > 1 && factors.f1 < N && factors.f2 > 1 && factors.f2 < N ? (
                <div className="card mt-2" style={{
                  background: 'rgba(52,211,153,0.08)',
                  border: '1px solid rgba(52,211,153,0.3)',
                  fontSize: '1.1rem',
                }}>
                  <span style={{ color: 'var(--accent)', fontWeight: 700 }}>
                    Success! &nbsp; {N} = {factors.f1} × {factors.f2}
                  </span>
                </div>
              ) : (
                <div className="info-box">
                  Factor extraction failed — try a different value of a.
                  (This happens roughly 50% of the time; just restart.)
                </div>
              )}
            </>
          ) : (
            <div className="info-box">
              r = {period} is odd — need to restart with a different random base a.
            </div>
          )}
        </div>
      ) : (
        <div className="info-box">
          Period not found — go back and try different values.
        </div>
      )}

      <div style={{ color: 'var(--text-muted)', marginTop: '1.5rem', fontSize: '0.9rem' }}>
        <strong style={{ color: 'var(--text)' }}>Why this works:</strong> Since a^r ≡ 1 (mod N),
        we have (a^(r/2))² ≡ 1 (mod N), so (a^(r/2) − 1)(a^(r/2) + 1) ≡ 0 (mod N).
        This means N shares a factor with one of (a^(r/2) ± 1) — and gcd extracts it.
      </div>

      <StateTimeline stages={[
        { stage: '① Measured y', state: String.raw`y\;\text{(classical integer)}`, op: 'continued-fractions on y/2ⁿ', note: 'output of QFT† measurement; y ≈ m·2ⁿ/r for some integer m' },
        { stage: '② Period r', state: String.raw`r\;\bigl(\text{smallest: }a^r\equiv 1\pmod{N}\bigr)`, op: 'gcd(a^(r/2) ± 1, N)', note: 'recovered from y/2ⁿ ≈ m/r; must be even and a^(r/2) ≢ −1 mod N' },
        { stage: '③ Factors', state: String.raw`p=\gcd(a^{r/2}+1,\;N),\quad q=\gcd(a^{r/2}-1,\;N)`, note: 'classical result; N = p × q' },
      ]} />
    </div>
  )
}

// ── Main Shor page ─────────────────────────────────────────────────────────────
export default function Shor() {
  const [step, setStep] = useState(0)
  const [N, setN]       = useState(15)
  const [a, setA]       = useState(7)
  const gcResult        = gcd(a, N)

  const stepComponents = [
    <Step0 key={0} />,
    <Step1 key={1} N={N} setN={setN} a={a} setA={setA} gcResult={gcResult} />,
    <Step2 key={2} a={a} N={N} />,
    <Step3 key={3} />,
    <Step4 key={4} a={a} N={N} />,
  ]

  return (
    <div className="page">
      <div style={{ marginBottom: '1.5rem' }}>
        <Link to="/walkthroughs" style={{ color: 'var(--text-muted)', fontSize: '0.85rem' }}>
          ← Walkthroughs
        </Link>
        <h1 className="page-title" style={{ marginTop: '0.5rem' }}>Shor's Algorithm</h1>
        <div className="flex items-center gap-1">
          <span className="badge badge-blue">Factoring</span>
          <span className="text-muted text-sm">Peter Shor, 1994</span>
        </div>
      </div>

      <div className="walkthrough">
        {/* Step sidebar */}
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
            <div style={{ fontSize: '0.8rem', color: 'var(--text-dim)', marginBottom: '0.5rem' }}>
              CURRENT PARAMETERS
            </div>
            <div className="font-mono text-sm" style={{ color: 'var(--primary)' }}>N = {N}</div>
            <div className="font-mono text-sm" style={{ color: 'var(--primary)' }}>a = {a}</div>
          </div>
        </aside>

        {/* Step content */}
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
