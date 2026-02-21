import React, { useState, useMemo } from 'react'
import { Link } from 'react-router-dom'
import QuantumCircuit from '../../components/QuantumCircuit'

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
      <div className="math-block">N = p × q, where p and q are prime</div>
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
      <div className="math-block">O(exp( c·(log N)^(1/3) · (log log N)^(2/3) ))</div>
      <p>
        For a 2048-bit number this would take longer than the age of the universe on
        any classical computer. <strong>Shor's algorithm</strong> (1994) does it in
        polynomial time on a quantum computer.
      </p>

      <div className="math-block">Quantum: O((log N)² · (log log N) · (log log log N))</div>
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
      <div className="math-block">a^r ≡ 1 (mod N)</div>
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
    </div>
  )
}

function Step3() {
  return (
    <div>
      <h2>Quantum Fourier Transform</h2>
      <p>
        The Quantum Fourier Transform (QFT) is the quantum analogue of the discrete
        Fourier transform. It maps computational basis states to frequency-domain states:
      </p>
      <div className="math-block">QFT|j⟩ = (1/√N) Σ_k e^(2πijk/N) |k⟩</div>
      <p>
        In Shor's algorithm, the QFT is applied to the first register after the
        modular exponentiation step. It transforms the periodic pattern of amplitudes
        into a measurement outcome that reveals the period r.
      </p>

      <h3 style={{ color: 'var(--primary)', marginTop: '1rem', marginBottom: '0.5rem' }}>Circuit Schematic</h3>
      <p style={{ color: 'var(--text-muted)', marginBottom: '1rem' }}>
        The full Shor circuit for factoring N uses two quantum registers.
        The top register (reg1) stores the superposition of all inputs x;
        the bottom register (reg2) computes f(x) = aˣ mod N.
      </p>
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
      <div style={{ marginTop: '1rem', display: 'flex', flexDirection: 'column', gap: '6px' }}>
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

      <div className="info-box mt-2">
        <strong>Why inverse QFT?</strong> After measuring the bottom register (f(x)),
        the top register collapses into a superposition with amplitudes that are periodic
        in r. The QFT† converts that periodic structure into sharp peaks at multiples of
        2ⁿ/r — the continued-fractions algorithm then recovers r exactly.
      </div>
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
      <div className="math-block">
        factor₁ = gcd(a^(r/2) + 1, N){'\n'}
        factor₂ = gcd(a^(r/2) − 1, N)
      </div>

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
