import React, { useState, useCallback } from 'react'

// ── Complex number helpers ────────────────────────────────────────────────────
const cmul = ([r1, i1], [r2, i2]) => [r1 * r2 - i1 * i2, r1 * i2 + i1 * r2]
const cadd = ([r1, i1], [r2, i2]) => [r1 + r2, i1 + i2]
const cabs = ([r, i]) => Math.sqrt(r * r + i * i)
const carg = ([r, i]) => Math.atan2(i, r)

// ── Gate definitions ──────────────────────────────────────────────────────────
const S2 = 1 / Math.SQRT2
const GATES = {
  X:   [[[0,0],[1,0]],  [[1,0],[0,0]]],
  Y:   [[[0,0],[0,-1]], [[0,1],[0,0]]],
  Z:   [[[1,0],[0,0]],  [[0,0],[-1,0]]],
  H:   [[[S2,0],[S2,0]],[[S2,0],[-S2,0]]],
  S:   [[[1,0],[0,0]],  [[0,0],[0,1]]],
  T:   [[[1,0],[0,0]],  [[0,0],[S2,S2]]],
  'S†':[[[1,0],[0,0]],  [[0,0],[0,-1]]],
  'T†':[[[1,0],[0,0]],  [[0,0],[S2,-S2]]],
}

function applyGate(gate, alpha, beta) {
  const [[g00,g01],[g10,g11]] = gate
  return [
    cadd(cmul(g00, alpha), cmul(g01, beta)),
    cadd(cmul(g10, alpha), cmul(g11, beta)),
  ]
}

function stateFromAngles(theta, phi) {
  return [
    [Math.cos(theta / 2), 0],
    [Math.sin(theta / 2) * Math.cos(phi), Math.sin(theta / 2) * Math.sin(phi)],
  ]
}

function stateToAngles(alpha, beta) {
  const normA = cabs(alpha)
  const normB = cabs(beta)
  const total = Math.sqrt(normA * normA + normB * normB)
  const aN = [alpha[0] / total, alpha[1] / total]
  const bN = [beta[0] / total, beta[1] / total]
  const theta = 2 * Math.acos(Math.min(1, Math.max(-1, cabs(aN))))
  const phi = carg(bN) - carg(aN)
  return { theta, phi: ((phi % (2 * Math.PI)) + 2 * Math.PI) % (2 * Math.PI) }
}

// ── Bloch Sphere SVG ──────────────────────────────────────────────────────────
const CX = 130, CY = 130, R = 100

const project = (x, y, z) => ({
  px: CX + R * (0.5 * x - 0.5 * y),
  py: CY + R * (0.3 * x + 0.3 * y - z),
})

function sampleCircle(fn, n = 60) {
  return Array.from({ length: n + 1 }, (_, k) => fn((k / n) * 2 * Math.PI))
}

function polyPath(pts) {
  return pts.map((p, i) => `${i === 0 ? 'M' : 'L'}${p.px.toFixed(1)},${p.py.toFixed(1)}`).join(' ')
}

function BlochSphere({ theta, phi }) {
  const bx = Math.sin(theta) * Math.cos(phi)
  const by = Math.sin(theta) * Math.sin(phi)
  const bz = Math.cos(theta)

  const tip    = project(bx, by, bz)
  const center = project(0, 0, 0)

  const aX  = project(1.2, 0, 0)
  const aY  = project(0, 1.2, 0)
  const aZ  = project(0, 0, 1.25)
  const aZn = project(0, 0, -1.2)

  const eq  = sampleCircle(t => project(Math.cos(t), Math.sin(t), 0))
  const xz  = sampleCircle(t => project(Math.cos(t), 0, Math.sin(t)))
  const yz  = sampleCircle(t => project(0, Math.cos(t), Math.sin(t)))

  const dx = tip.px - center.px, dy = tip.py - center.py
  const len = Math.sqrt(dx*dx + dy*dy) || 1
  const nx = dx / len * 9, ny = dy / len * 9

  return (
    <svg width="260" height="260" viewBox="0 0 260 260" style={{ maxWidth: '260px' }}>
      <defs>
        <radialGradient id="sg" cx="38%" cy="35%" r="62%">
          <stop offset="0%"   stopColor="#1a3a5c" />
          <stop offset="100%" stopColor="#071220" />
        </radialGradient>
        <marker id="ah" markerWidth="8" markerHeight="8" refX="4" refY="2" orient="auto">
          <path d="M0,0 L0,4 L7,2z" fill="#38bdf8" />
        </marker>
        <marker id="ax" markerWidth="6" markerHeight="6" refX="3" refY="1.5" orient="auto">
          <path d="M0,0 L0,3 L5,1.5z" fill="#2a5480" />
        </marker>
      </defs>

      {/* Sphere */}
      <circle cx={CX} cy={CY} r={R} fill="url(#sg)" stroke="#1e3a5f" strokeWidth="1.5" />

      {/* Back great circles (dashed) */}
      <path d={polyPath(eq.slice(0, 31))}  fill="none" stroke="#1e3a5f" strokeWidth="1" strokeDasharray="3,4" />
      <path d={polyPath(xz.slice(0, 31))}  fill="none" stroke="#1e3a5f" strokeWidth="1" strokeDasharray="3,4" />
      <path d={polyPath(yz.slice(0, 31))}  fill="none" stroke="#1e3a5f" strokeWidth="1" strokeDasharray="3,4" />

      {/* Front great circles */}
      <path d={polyPath(eq.slice(30))} fill="none" stroke="#2a5480" strokeWidth="1.2" />
      <path d={polyPath(xz.slice(30))} fill="none" stroke="#2a5480" strokeWidth="1.2" />
      <path d={polyPath(yz.slice(30))} fill="none" stroke="#2a5480" strokeWidth="1.2" />

      {/* Axes */}
      <line x1={CX} y1={CY} x2={aX.px}  y2={aX.py}  stroke="#2a5480" strokeWidth="1.2" markerEnd="url(#ax)" />
      <line x1={CX} y1={CY} x2={aY.px}  y2={aY.py}  stroke="#2a5480" strokeWidth="1.2" markerEnd="url(#ax)" />
      <line x1={CX} y1={CY} x2={aZn.px} y2={aZn.py} stroke="#2a5480" strokeWidth="1.2" />
      <line x1={CX} y1={CY} x2={aZ.px}  y2={aZ.py}  stroke="#2a5480" strokeWidth="1.5" markerEnd="url(#ax)" />

      {/* Labels */}
      <text x={aX.px+5}   y={aX.py+4}   fontSize="11" fill="#475569" fontFamily="monospace">x</text>
      <text x={aY.px-14}  y={aY.py+4}   fontSize="11" fill="#475569" fontFamily="monospace">y</text>
      <text x={aZ.px-4}   y={aZ.py-7}   fontSize="12" fill="#64748b" fontFamily="monospace">|0⟩</text>
      <text x={aZn.px-4}  y={aZn.py+15} fontSize="12" fill="#64748b" fontFamily="monospace">|1⟩</text>

      {/* Projection dashes */}
      {Math.abs(bz) < 0.998 && (() => {
        const shadow = project(bx, by, 0)
        return (
          <>
            <line x1={tip.px} y1={tip.py} x2={shadow.px} y2={shadow.py}
              stroke="#38bdf8" strokeWidth="0.7" strokeDasharray="3,3" opacity="0.35" />
            <line x1={shadow.px} y1={shadow.py} x2={center.px} y2={center.py}
              stroke="#38bdf8" strokeWidth="0.7" strokeDasharray="3,3" opacity="0.35" />
            <circle cx={shadow.px} cy={shadow.py} r="2" fill="#38bdf8" opacity="0.3" />
          </>
        )
      })()}

      {/* State vector */}
      <line
        x1={center.px} y1={center.py}
        x2={tip.px - nx * 0.5} y2={tip.py - ny * 0.5}
        stroke="#38bdf8" strokeWidth="2.5" markerEnd="url(#ah)"
      />
      <circle cx={tip.px} cy={tip.py} r="5.5" fill="#38bdf8" opacity="0.2" />
      <circle cx={tip.px} cy={tip.py} r="3"   fill="#38bdf8" />
      <circle cx={center.px} cy={center.py} r="2" fill="#2a5480" />
    </svg>
  )
}

// ── Main QubitVisualizer export ───────────────────────────────────────────────
export default function QubitVisualizer() {
  const [theta, setTheta] = useState(Math.PI / 3)
  const [phi,   setPhi]   = useState(Math.PI / 4)
  const [history, setHistory] = useState([])
  const [measured, setMeasured] = useState(null)

  const [alpha, beta] = stateFromAngles(theta, phi)
  const prob0 = alpha[0] ** 2 + alpha[1] ** 2
  const prob1 = beta[0]  ** 2 + beta[1]  ** 2

  const fmtAmp = ([r, im]) => {
    if (Math.abs(im) < 0.001) return r.toFixed(3)
    const sign = im < 0 ? '−' : '+'
    return `${r.toFixed(3)} ${sign} ${Math.abs(im).toFixed(3)}i`
  }

  const applyNamedGate = useCallback((name) => {
    setMeasured(null)
    const [a, b] = stateFromAngles(theta, phi)
    const [na, nb] = applyGate(GATES[name], a, b)
    const { theta: nt, phi: np } = stateToAngles(na, nb)
    setTheta(nt)
    setPhi(np)
    setHistory(prev => [...prev.slice(-11), name])
  }, [theta, phi])

  const measure = () => {
    const result = Math.random() < prob0 ? 0 : 1
    setMeasured(result)
    setTheta(result === 0 ? 0 : Math.PI)
    setPhi(0)
    setHistory(prev => [...prev.slice(-11), 'M'])
  }

  const reset = () => { setTheta(0); setPhi(0); setHistory([]); setMeasured(null) }

  return (
    <div className="visualizer-layout">
      {/* Bloch sphere */}
      <div className="bloch-svg-wrap">
        <BlochSphere theta={theta} phi={phi} />
      </div>

      {/* Controls */}
      <div className="viz-controls">
        {/* Angle sliders */}
        <div>
          <div className="section-title" style={{ fontSize: '0.9rem', marginBottom: '0.75rem' }}>State Angles</div>
          <div className="slider-group">
            <label>θ (theta) <span>{theta.toFixed(3)} rad ({((theta / Math.PI) * 180).toFixed(1)}°)</span></label>
            <input type="range" min="0" max={Math.PI} step="0.01" value={theta}
              onChange={e => { setTheta(Number(e.target.value)); setMeasured(null) }} />
          </div>
          <div className="slider-group" style={{ marginTop: '0.75rem' }}>
            <label>φ (phi) <span>{phi.toFixed(3)} rad ({((phi / Math.PI) * 180).toFixed(1)}°)</span></label>
            <input type="range" min="0" max={2 * Math.PI} step="0.01" value={phi}
              onChange={e => { setPhi(Number(e.target.value)); setMeasured(null) }} />
          </div>
        </div>

        {/* State readout */}
        <div className="state-display">
          <div className="label">QUANTUM STATE |ψ⟩</div>
          <div className="state-eq">
            |ψ⟩ = ({fmtAmp(alpha)})|0⟩ + ({fmtAmp(beta)})|1⟩
          </div>
          <div className="prob-bars">
            <div className="prob-row">
              <span className="prob-label">|0⟩</span>
              <div className="prob-bar-track">
                <div className="prob-bar-fill zero" style={{ width: `${prob0 * 100}%` }} />
              </div>
              <span className="prob-value">{(prob0 * 100).toFixed(1)}%</span>
            </div>
            <div className="prob-row">
              <span className="prob-label">|1⟩</span>
              <div className="prob-bar-track">
                <div className="prob-bar-fill one" style={{ width: `${prob1 * 100}%` }} />
              </div>
              <span className="prob-value">{(prob1 * 100).toFixed(1)}%</span>
            </div>
          </div>
          {measured !== null && (
            <div style={{ marginTop: '0.5rem', color: 'var(--accent)', fontSize: '0.85rem', fontWeight: 600 }}>
              ✓ Measured |{measured}⟩ — state collapsed
            </div>
          )}
        </div>

        {/* Gate buttons */}
        <div>
          <div className="section-title" style={{ fontSize: '0.9rem', marginBottom: '0.5rem' }}>Apply Quantum Gate</div>
          <div className="gate-grid">
            {Object.keys(GATES).map(name => (
              <button key={name} className="gate-btn" onClick={() => applyNamedGate(name)} title={name + ' gate'}>
                {name}
              </button>
            ))}
            <button className="gate-btn" onClick={measure}
              style={{ borderColor: 'var(--accent)', color: 'var(--accent)', gridColumn: 'span 2' }}>
              Measure ⟳
            </button>
          </div>
        </div>

        {/* History */}
        <div>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '0.5rem' }}>
            <div className="section-title" style={{ fontSize: '0.9rem', marginBottom: 0 }}>Gate History</div>
            <button onClick={reset} style={{
              background: 'none', border: '1px solid var(--border)', color: 'var(--text-muted)',
              borderRadius: 'var(--radius)', padding: '3px 10px', fontSize: '0.75rem', cursor: 'pointer',
            }}>
              Reset |0⟩
            </button>
          </div>
          <div className="gate-history">
            {history.length === 0
              ? <span style={{ fontSize: '0.78rem', color: 'var(--text-dim)' }}>No gates applied yet</span>
              : history.map((g, i) => <span key={i} className="gate-chip">{g}</span>)
            }
          </div>
        </div>
      </div>
    </div>
  )
}
