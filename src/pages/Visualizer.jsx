import React from 'react'
import QubitVisualizer from '../components/QubitVisualizer'

export default function Visualizer() {
  return (
    <div className="page-wide">
      <h1 className="page-title">Bloch Sphere Visualizer</h1>
      <p className="page-subtitle">
        Interact with a single qubit on the Bloch sphere. Drag the sliders to set
        the state angles θ and φ, or apply quantum gates to rotate the state vector.
      </p>

      <div className="card" style={{ marginBottom: '1.5rem' }}>
        <QubitVisualizer />
      </div>

      <div className="card-grid card-grid-3">
        <div className="card">
          <div style={{ color: 'var(--primary)', fontWeight: 600, marginBottom: '0.5rem' }}>
            Reading the Sphere
          </div>
          <p className="text-sm text-muted">
            The north pole (top) is |0⟩ and the south pole (bottom) is |1⟩.
            Points on the equator are equal superpositions.
            The X axis runs right, Y runs diagonally, and Z is vertical.
          </p>
        </div>
        <div className="card">
          <div style={{ color: 'var(--secondary)', fontWeight: 600, marginBottom: '0.5rem' }}>
            Gate Rotations
          </div>
          <p className="text-sm text-muted">
            Every single-qubit gate is a rotation on the Bloch sphere.
            X rotates by π around the x-axis; Z rotates around the z-axis;
            H rotates to the equator.
          </p>
        </div>
        <div className="card">
          <div style={{ color: 'var(--accent)', fontWeight: 600, marginBottom: '0.5rem' }}>
            Try This
          </div>
          <p className="text-sm text-muted">
            Start from |0⟩ (Reset), apply H to get |+⟩, then apply T twice
            (= S) then H again — this traces out common quantum circuit patterns.
          </p>
        </div>
      </div>

      <div className="info-box mt-3">
        <strong>Note on global phase:</strong> The Bloch sphere cannot represent
        the global phase of a qubit state — |ψ⟩ and e^(iφ)|ψ⟩ are the same point
        on the sphere and are physically indistinguishable. Only relative phase
        (between |0⟩ and |1⟩ components) is observable.
      </div>
    </div>
  )
}
