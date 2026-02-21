import React from 'react'
import { Link } from 'react-router-dom'

const algorithms = [
  {
    key: 'shor',
    name: "Shor's Algorithm",
    year: 1994,
    author: 'Peter Shor',
    badge: 'Factoring',
    badgeClass: 'badge-blue',
    complexity: 'O((log N)³)',
    classicalComplexity: 'O(e^((log N)^(1/3)))',
    icon: '📐',
    desc: `Shor's algorithm can factor an integer N in polynomial time on a quantum computer.
           This threatens RSA encryption and other public-key cryptosystems whose security
           relies on the classical difficulty of factoring large numbers.`,
    highlights: [
      'Reduces factoring to period-finding',
      'Uses the Quantum Fourier Transform',
      'Exponential speedup over classical algorithms',
      'Profound implications for cryptography',
    ],
    link: '/walkthroughs/shor',
    steps: 5,
  },
  {
    key: 'grover',
    name: "Grover's Algorithm",
    year: 1996,
    author: 'Lov Grover',
    badge: 'Search',
    badgeClass: 'badge-green',
    complexity: 'O(√N)',
    classicalComplexity: 'O(N)',
    icon: '🔍',
    desc: `Grover's algorithm searches an unsorted database of N items in O(√N) time,
           a quadratic speedup over classical brute-force. It uses amplitude amplification
           to boost the probability of measuring the target state.`,
    highlights: [
      'Quadratic speedup for unstructured search',
      'Uses oracle and diffusion operators',
      'Provably optimal for quantum black-box search',
      'Generalizes to many optimization problems',
    ],
    link: '/walkthroughs/grover',
    steps: 4,
  },
]

export default function Walkthroughs() {
  return (
    <div className="page">
      <h1 className="page-title">Algorithm Walkthroughs</h1>
      <p className="page-subtitle">
        Step-by-step interactive guides to landmark quantum algorithms — with circuit
        diagrams, interactive simulations, and plain-language explanations.
      </p>

      <div className="card-grid card-grid-2">
        {algorithms.map(algo => (
          <div className={`card algo-card ${algo.key}`} key={algo.key}>
            <div className="flex items-center gap-2 mb-2">
              <span style={{ fontSize: '2rem' }}>{algo.icon}</span>
              <span className={`badge ${algo.badgeClass}`}>{algo.badge}</span>
            </div>

            <h2 style={{ fontSize: '1.4rem', marginBottom: '0.25rem' }}>{algo.name}</h2>
            <div className="text-muted text-sm mb-2">
              {algo.author}, {algo.year} · {algo.steps} steps
            </div>

            <p className="text-muted text-sm mb-2" style={{ lineHeight: 1.65 }}>{algo.desc}</p>

            <div className="algo-complexity">
              Quantum: {algo.complexity} &nbsp;·&nbsp; Classical: {algo.classicalComplexity}
            </div>

            <ul style={{ listStyle: 'none', padding: 0, margin: '0.75rem 0 1.25rem' }}>
              {algo.highlights.map(h => (
                <li key={h} className="text-sm text-muted" style={{ padding: '3px 0', display: 'flex', gap: '8px' }}>
                  <span style={{ color: 'var(--accent)' }}>✓</span> {h}
                </li>
              ))}
            </ul>

            <Link to={algo.link} className="btn btn-primary btn-sm">
              Start Walkthrough →
            </Link>
          </div>
        ))}
      </div>

      <div className="info-box mt-4">
        <strong>More algorithms coming soon:</strong> Quantum Fourier Transform (standalone),
        Variational Quantum Eigensolver (VQE), Quantum Approximate Optimization (QAOA),
        HHL linear systems solver, and the Deutsch–Jozsa algorithm.
      </div>
    </div>
  )
}
