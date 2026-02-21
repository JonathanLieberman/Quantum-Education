import React from 'react'

/**
 * QuantumCircuit — renders a schematic quantum circuit as SVG.
 *
 * Props:
 *   qubits: string[]           — labels for each qubit line (top to bottom)
 *   ops: Array<{
 *     type: 'gate'|'cnot'|'swap'|'measure'|'barrier',
 *     label?: string,          — primary text in gate box
 *     subtitle?: string,       — secondary label (small text below primary)
 *     targets: number[],       — qubit indices (0-based)
 *     control?: number,        — control qubit index for controlled gates
 *     col: number,             — column position (0-based)
 *     color?: string,          — stroke/text color override
 *   }>
 *   colAnnotations?: object    — { [col]: string } phase labels above the circuit
 *   colWidth?: number          — px spacing between columns (default 90)
 *   rowHeight?: number         — px spacing between qubit lines (default 54)
 */
export default function QuantumCircuit({
  qubits = ['q₀'],
  ops = [],
  colAnnotations = {},
  colWidth = 90,
  rowHeight = 54,
}) {
  const LABEL_W = 56
  const PAD_H   = 20
  const PAD_V   = 20
  const GATE_W  = 58
  const GATE_H  = 30

  const hasAnnotations = Object.keys(colAnnotations).length > 0
  const HEADER_H = hasAnnotations ? 32 : 0

  const maxCol = ops.reduce((m, o) => Math.max(m, o.col), 0)
  const cols   = maxCol + 2
  const svgW   = LABEL_W + PAD_H + cols * colWidth + PAD_H
  const svgH   = PAD_V * 2 + HEADER_H + qubits.length * rowHeight

  const qY   = (i) => PAD_V + HEADER_H + i * rowHeight + rowHeight / 2
  const colX = (col) => LABEL_W + PAD_H + col * colWidth + colWidth / 2

  return (
    <svg
      width={svgW}
      height={svgH}
      viewBox={`0 0 ${svgW} ${svgH}`}
      style={{ fontFamily: 'JetBrains Mono, monospace', fontSize: '12px', display: 'block' }}
    >
      {/* ── Column phase annotations ──────────────────────────────────────── */}
      {hasAnnotations && Object.entries(colAnnotations).map(([col, text]) => {
        const cx = colX(Number(col))
        return (
          <g key={`ann-${col}`}>
            <line x1={cx} y1={PAD_V + 2} x2={cx} y2={PAD_V + HEADER_H - 4}
              stroke="#2a5480" strokeWidth="1" strokeDasharray="2,2" />
            <text x={cx} y={PAD_V + 14} textAnchor="middle"
              fill="#64748b" fontSize="9.5" fontWeight="500"
              fontFamily="Space Grotesk, Inter, sans-serif">
              {text}
            </text>
          </g>
        )
      })}

      {/* ── Qubit wire lines ──────────────────────────────────────────────── */}
      {qubits.map((label, i) => (
        <g key={`wire-${i}`}>
          <text x={LABEL_W - 8} y={qY(i) + 4} textAnchor="end" fill="#94a3b8" fontSize="11">
            {label}
          </text>
          <line x1={LABEL_W} y1={qY(i)} x2={svgW - PAD_H} y2={qY(i)}
            stroke="#1e3a5f" strokeWidth="1.5" />
        </g>
      ))}

      {/* ── Operations ───────────────────────────────────────────────────── */}
      {ops.map((op, idx) => {
        const cx = colX(op.col)

        /* ── Barrier ── */
        if (op.type === 'barrier') {
          const y0 = qY(0) - GATE_H / 2
          const y1 = qY(qubits.length - 1) + GATE_H / 2
          return <line key={idx} x1={cx} y1={y0} x2={cx} y2={y1}
            stroke="#2a5480" strokeWidth="1" strokeDasharray="4,3" />
        }

        /* ── Measurement ── */
        if (op.type === 'measure') {
          return op.targets.map(ti => {
            const cy = qY(ti)
            const x0 = cx - GATE_W / 2
            return (
              <g key={`${idx}-${ti}`}>
                <rect x={x0} y={cy - GATE_H / 2} width={GATE_W} height={GATE_H}
                  fill="#0d1729" stroke="#2a5480" strokeWidth="1.5" rx="5" />
                <path d={`M ${x0 + 10} ${cy + 9} Q ${cx} ${cy - 10} ${x0 + GATE_W - 10} ${cy + 9}`}
                  fill="none" stroke="#38bdf8" strokeWidth="1.4" />
                <line x1={cx} y1={cy + 9} x2={cx + 7} y2={cy - 4}
                  stroke="#38bdf8" strokeWidth="1.4" />
                <text x={x0 + 6} y={cy - 8} fontSize="8" fill="#475569">M</text>
              </g>
            )
          })
        }

        /* ── CNOT ── */
        if (op.type === 'cnot') {
          const ctrlY   = qY(op.control ?? 0)
          const targetY = qY(op.targets[0])
          return (
            <g key={idx}>
              <line x1={cx} y1={ctrlY} x2={cx} y2={targetY}
                stroke="#38bdf8" strokeWidth="1.5" />
              <circle cx={cx} cy={ctrlY} r="5" fill="#38bdf8" />
              <circle cx={cx} cy={targetY} r="12" fill="#0d1729" stroke="#38bdf8" strokeWidth="1.5" />
              <line x1={cx - 12} y1={targetY} x2={cx + 12} y2={targetY}
                stroke="#38bdf8" strokeWidth="1.2" />
              <line x1={cx} y1={targetY - 12} x2={cx} y2={targetY + 12}
                stroke="#38bdf8" strokeWidth="1.2" />
            </g>
          )
        }

        /* ── SWAP ── */
        if (op.type === 'swap') {
          const [qa, qb] = op.targets
          const ya = qY(qa), yb = qY(qb)
          const s = 8
          const col = op.color ?? '#34d399'
          return (
            <g key={idx}>
              <line x1={cx} y1={ya} x2={cx} y2={yb} stroke={col} strokeWidth="1.5" />
              {/* X mark on qa */}
              <line x1={cx - s} y1={ya - s} x2={cx + s} y2={ya + s} stroke={col} strokeWidth="2.2" />
              <line x1={cx + s} y1={ya - s} x2={cx - s} y2={ya + s} stroke={col} strokeWidth="2.2" />
              {/* X mark on qb */}
              <line x1={cx - s} y1={yb - s} x2={cx + s} y2={yb + s} stroke={col} strokeWidth="2.2" />
              <line x1={cx + s} y1={yb - s} x2={cx - s} y2={yb + s} stroke={col} strokeWidth="2.2" />
            </g>
          )
        }

        /* ── Standard gate box ── */
        const spanTop    = Math.min(...op.targets)
        const spanBottom = Math.max(...op.targets)
        const boxTopY    = qY(spanTop)    - GATE_H / 2
        const boxBotY    = qY(spanBottom) + GATE_H / 2
        const boxH       = boxBotY - boxTopY
        const midY       = (qY(spanTop) + qY(spanBottom)) / 2
        const stroke     = op.color ?? '#38bdf8'

        // Subtitle: inside for tall box (multi-qubit), just below for single-qubit
        const subY = boxH > GATE_H + 6 ? midY + 16 : qY(spanBottom) + GATE_H / 2 + 12

        return (
          <g key={idx}>
            {/* Control dot + line — connect to correct edge of gate box */}
            {op.control !== undefined && (() => {
              const ctrlY = qY(op.control)
              // Connect to top edge if control is above gate, bottom edge if below
              const connectY = ctrlY < boxTopY ? boxTopY : boxBotY
              return (
                <>
                  <line x1={cx} y1={ctrlY} x2={cx} y2={connectY}
                    stroke={stroke} strokeWidth="1.5" />
                  <circle cx={cx} cy={ctrlY} r="5" fill={stroke} />
                </>
              )
            })()}

            {/* Gate rectangle */}
            <rect x={cx - GATE_W / 2} y={boxTopY} width={GATE_W} height={boxH}
              fill="#0d1729" stroke={stroke} strokeWidth="1.8" rx="6" />

            {/* Primary label */}
            {op.label && (
              <text x={cx} y={midY + (op.subtitle ? -3 : 4)}
                textAnchor="middle" fill={stroke} fontSize="12" fontWeight="700">
                {op.label}
              </text>
            )}

            {/* Subtitle */}
            {op.subtitle && (
              <text x={cx} y={subY} textAnchor="middle"
                fill={stroke} fontSize="8.5" opacity="0.8"
                fontFamily="Space Grotesk, Inter, sans-serif">
                {op.subtitle}
              </text>
            )}
          </g>
        )
      })}
    </svg>
  )
}
