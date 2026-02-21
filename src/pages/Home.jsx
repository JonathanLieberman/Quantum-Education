import React from 'react'
import { Link } from 'react-router-dom'

const concepts = [
  {
    icon: '⚡',
    name: 'Qubits',
    desc: 'The fundamental unit of quantum information — unlike classical bits, qubits can exist in a superposition of |0⟩ and |1⟩ simultaneously.',
    color: 'var(--primary)',
  },
  {
    icon: '🌊',
    name: 'Superposition',
    desc: 'A qubit can be in multiple states at once. Only upon measurement does it "collapse" to a definite 0 or 1.',
    color: 'var(--secondary)',
  },
  {
    icon: '🔗',
    name: 'Entanglement',
    desc: 'Two qubits can be correlated so that measuring one instantly determines the state of the other — regardless of distance.',
    color: 'var(--accent)',
  },
  {
    icon: '〰',
    name: 'Interference',
    desc: 'Quantum algorithms use constructive and destructive interference to amplify correct answers and cancel wrong ones.',
    color: 'var(--warn)',
  },
]

const features = [
  {
    icon: '🔮',
    title: 'Bloch Sphere Visualizer',
    desc: 'Interact with a 3D Bloch sphere. Apply quantum gates (X, Y, Z, H, S, T) and watch the state vector rotate in real time.',
    link: '/visualizer',
    label: 'Open Visualizer',
  },
  {
    icon: '📐',
    title: "Shor's Algorithm",
    desc: 'Walk through the quantum algorithm that can factor large integers exponentially faster than any classical method.',
    link: '/walkthroughs/shor',
    label: 'Start Walkthrough',
  },
  {
    icon: '🔍',
    title: "Grover's Algorithm",
    desc: 'See how amplitude amplification gives a quadratic speedup for searching an unsorted database of N items.',
    link: '/walkthroughs/grover',
    label: 'Start Walkthrough',
  },
]

export default function Home() {
  return (
    <>
      <section className="hero">
        <div className="hero-inner">
          <div className="hero-eyebrow">✦ Interactive Quantum Computing</div>
          <h1 className="hero-title">Explore the Quantum World</h1>
          <p className="hero-subtitle">
            Learn quantum computing through interactive visualizations, animated
            algorithm walkthroughs, and hands-on qubit simulation — no physics
            degree required.
          </p>
          <div className="hero-actions">
            <Link to="/basics" className="btn btn-primary btn-lg">Start Learning</Link>
            <Link to="/visualizer" className="btn btn-outline btn-lg">Open Visualizer</Link>
          </div>
        </div>
      </section>

      <section className="page" style={{ paddingTop: '2rem' }}>
        <h2 className="section-title">Core Concepts</h2>
        <p className="text-muted mb-3">
          Four ideas underpin all of quantum computing. Master these and the algorithms will follow.
        </p>
        <div className="card-grid card-grid-4">
          {concepts.map(c => (
            <div className="card" key={c.name}>
              <span className="concept-icon" style={{ color: c.color }}>{c.icon}</span>
              <div className="concept-name">{c.name}</div>
              <div className="concept-desc">{c.desc}</div>
            </div>
          ))}
        </div>

        <h2 className="section-title mt-4">Interactive Learning Tools</h2>
        <div className="card-grid card-grid-3">
          {features.map(f => (
            <div className="card" key={f.title} style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
              <span style={{ fontSize: '2rem' }}>{f.icon}</span>
              <div style={{ fontWeight: 600, fontSize: '1.05rem' }}>{f.title}</div>
              <p className="concept-desc" style={{ flex: 1 }}>{f.desc}</p>
              <Link to={f.link} className="btn btn-outline btn-sm" style={{ alignSelf: 'flex-start' }}>
                {f.label} →
              </Link>
            </div>
          ))}
        </div>

        <div className="card mt-4" style={{
          background: 'linear-gradient(135deg, rgba(56,189,248,0.08) 0%, rgba(167,139,250,0.08) 100%)',
          border: '1px solid rgba(56,189,248,0.2)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          flexWrap: 'wrap',
          gap: '1rem',
        }}>
          <div>
            <div style={{ fontWeight: 700, fontSize: '1.15rem', marginBottom: '0.25rem' }}>
              New to quantum computing?
            </div>
            <div className="text-muted text-sm">Start with the Basics to build the foundation you need.</div>
          </div>
          <Link to="/basics" className="btn btn-primary">Begin with Basics →</Link>
        </div>
      </section>
    </>
  )
}
