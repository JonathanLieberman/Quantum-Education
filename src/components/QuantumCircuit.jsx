import React from 'react'

/**
 * QuantumCircuit — renders a schematic quantum circuit as SVG.
 *
 * Props:
 *   qubits: string[]         — labels for each qubit line (top to bottom)
 *   ops: Array<{
 *     type: 'gate'|'cnot'|'measure'|'barrier',
 *     label?: string,        — text shown in gate box
 *     targets: number[],     — qubit indices (0-based)
 *     control?: number,      — control qubit index (for cnot-like gates)
 *     col: number,           — column position (0-based)
 *     color?: string,        — fill color override
 *   }>
 *   colWidth?: number        — horizontal spacing between columns (default 70)
 *   rowHeight?: number       — vertical spacing between qubit lines (default 50)
 */
export default function QuantumCircuit({
  qubits = ['q₀'],
  ops = [],
  colWidth = 80,
  rowHeight = 54,
}) {
  const LABEL_W  = 48
  const PAD_H    = 24
  const PAD_V    = 24
  const GATE_W   = 44
  const GATE_H   = 28

  const maxCol   = ops.reduce((m, o) => Math.max(m, o.col), 0)
  const cols     = maxCol + 2                // +1 for measure/end
  const svgW     = LABEL_W + PAD_H + cols * colWidth + PAD_H
  const svgH     = PAD_V * 2 + qubits.length * rowHeight

  const qY = (i) => PAD_V + i * rowHeight + rowHeight / 2

  const colX = (col) => LABEL_W + PAD_H + col * colWidth + colWidth / 2

  return (
    <svg
      width={svgW}
      height={svgH}
      viewBox={`0 0 ${svgW} ${svgH}`}
      style={{ fontFamily: 'JetBrains Mono, monospace', fontSize: '12px' }}
    >
      {/* Qubit wire lines */}
      {qubits.map((label, i) => (
        <g key={i}>
          {/* Label */}
          <text
            x={LABEL_W - 6}
            y={qY(i) + 4}
            textAnchor="end"
            fill="#94a3b8"
            fontSize="12"
          >
            {label}
          </text>
          {/* Wire */}
          <line
            x1={LABEL_W}
            y1={qY(i)}
            x2={svgW - PAD_H}
            y2={qY(i)}
            stroke="#1e3a5f"
            strokeWidth="1.5"
          />
        </g>
      ))}

      {/* Operations */}
      {ops.map((op, idx) => {
        const cx = colX(op.col)

        if (op.type === 'barrier') {
          const y0 = qY(0) - GATE_H / 2
          const y1 = qY(qubits.length - 1) + GATE_H / 2
          return (
            <line key={idx} x1={cx} y1={y0} x2={cx} y2={y1}
              stroke="#2a5480" strokeWidth="1" strokeDasharray="4,3" />
          )
        }

        if (op.type === 'measure') {
          return op.targets.map(ti => {
            const cy = qY(ti)
            const x0 = cx - GATE_W / 2
            return (
              <g key={`${idx}-${ti}`}>
                <rect x={x0} y={cy - GATE_H / 2} width={GATE_W} height={GATE_H}
                  fill="#0d1729" stroke="#2a5480" strokeWidth="1.5" rx="4" />
                {/* Meter symbol */}
                <path
                  d={`M ${x0 + 8} ${cy + 8} Q ${cx} ${cy - 10} ${x0 + GATE_W - 8} ${cy + 8}`}
                  fill="none" stroke="#38bdf8" strokeWidth="1.3"
                />
                <line x1={cx} y1={cy + 8} x2={cx + 6} y2={cy - 4}
                  stroke="#38bdf8" strokeWidth="1.3" />
              </g>
            )
          })
        }

        if (op.type === 'cnot') {
          const ctrlY   = qY(op.control ?? 0)
          const targetY = qY(op.targets[0])
          return (
            <g key={idx}>
              {/* Vertical connection line */}
              <line x1={cx} y1={ctrlY} x2={cx} y2={targetY}
                stroke="#38bdf8" strokeWidth="1.5" />
              {/* Control dot */}
              <circle cx={cx} cy={ctrlY} r="5" fill="#38bdf8" />
              {/* Target circle (⊕) */}
              <circle cx={cx} cy={targetY} r="11" fill="#0d1729" stroke="#38bdf8" strokeWidth="1.5" />
              <line x1={cx - 11} y1={targetY} x2={cx + 11} y2={targetY} stroke="#38bdf8" strokeWidth="1.2" />
              <line x1={cx} y1={targetY - 11} x2={cx} y2={targetY + 11} stroke="#38bdf8" strokeWidth="1.2" />
            </g>
          )
        }

        // Standard gate box
        const spanTop    = Math.min(...op.targets)
        const spanBottom = Math.max(...op.targets)
        const boxY       = qY(spanTop)
        const boxH       = spanBottom === spanTop
          ? GATE_H
          : qY(spanBottom) - qY(spanTop) + GATE_H

        const fill    = op.color ?? '#111e36'
        const stroke  = op.color ? op.color : '#38bdf8'
        const midY    = (qY(spanTop) + qY(spanBottom)) / 2

        return (
          <g key={idx}>
            {op.control !== undefined && (
              <>
                <line x1={cx} y1={qY(op.control)} x2={cx} y2={boxY}
                  stroke="#38bdf8" strokeWidth="1.5" />
                <circle cx={cx} cy={qY(op.control)} r="5" fill="#38bdf8" />
              </>
            )}
            <rect
              x={cx - GATE_W / 2}
              y={boxY - GATE_H / 2}
              width={GATE_W}
              height={boxH}
              fill={fill}
              stroke={stroke}
              strokeWidth="1.5"
              rx="5"
            />
            <text
              x={cx}
              y={midY + 4}
              textAnchor="middle"
              fill={stroke}
              fontSize="11"
              fontWeight="600"
            >
              {op.label ?? '?'}
            </text>
          </g>
        )
      })}
    </svg>
  )
}
