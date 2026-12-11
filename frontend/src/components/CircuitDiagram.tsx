import { useId } from 'react'
import type { DiagramContent } from '../lib/types'
import { ReadAloud } from './ReadAloud'

interface CircuitDiagramProps {
  conceptId: string
  diagram: DiagramContent
  showReadAloud?: boolean
}

export function CircuitDiagram({
  conceptId,
  diagram,
  showReadAloud = false,
}: CircuitDiagramProps) {
  const markerId = `arrow-${useId().replace(/[^a-zA-Z0-9_-]/g, '')}`
  const isParallel = conceptId === 'simple_circuits'

  return (
    <figure className="rounded-2xl border border-line bg-surface p-5">
      <h3 className="text-lg font-bold text-ink">{diagram.title}</h3>
      <div className="mt-4 overflow-x-auto rounded-xl border border-line bg-paper p-4">
        <svg
          viewBox="0 0 380 215"
          role="presentation"
          aria-hidden="true"
          focusable="false"
          className="mx-auto h-auto w-full min-w-[320px] max-w-md text-ink"
        >
          <defs>
            <marker
              id={markerId}
              markerWidth="10"
              markerHeight="8"
              refX="9"
              refY="4"
              orient="auto"
            >
              <path d="M0 0 L10 4 L0 8 z" fill="currentColor" />
            </marker>
          </defs>

          <g
            stroke="currentColor"
            strokeWidth="3"
            fill="none"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            {/* Battery on the left: long positive plate above short negative plate. */}
            <path d="M70 45 V115" />
            <path d="M48 115 H92" />
            <path d="M58 130 H82" />
            <path d="M70 130 V175" />
            <text x="44" y="112" fontSize="14" fill="currentColor" stroke="none" textAnchor="end">
              +
            </text>
            <text x="44" y="136" fontSize="16" fill="currentColor" stroke="none" textAnchor="end">
              −
            </text>

            {isParallel ? (
              <>
                <path d="M70 45 H300" />
                <path d="M70 175 H300" />
                <path d="M190 45 V85" />
                <circle cx="190" cy="103" r="18" />
                <path d="M181 94 L199 112 M199 94 L181 112" />
                <path d="M190 121 V175" />
                <path d="M280 45 V85" />
                <circle cx="280" cy="103" r="18" />
                <path d="M271 94 L289 112 M289 94 L271 112" />
                <path d="M280 121 V175" />
                <path
                  d="M218 45 H250"
                  markerEnd={`url(#${markerId})`}
                />
                <path d="M184 143 L196 143 L190 154 z" fill="currentColor" stroke="none" />
                <path d="M274 143 L286 143 L280 154 z" fill="currentColor" stroke="none" />
                <circle cx="190" cy="45" r="4" fill="currentColor" stroke="none" />
                <circle cx="280" cy="45" r="4" fill="currentColor" stroke="none" />
                <circle cx="190" cy="175" r="4" fill="currentColor" stroke="none" />
                <circle cx="280" cy="175" r="4" fill="currentColor" stroke="none" />
                <text x="150" y="107" fontSize="13" fill="currentColor" stroke="none" textAnchor="end">
                  lamp 1
                </text>
                <text x="304" y="107" fontSize="13" fill="currentColor" stroke="none">
                  lamp 2
                </text>
                <text x="252" y="34" fontSize="12" fill="currentColor" stroke="none" textAnchor="middle">
                  conventional current
                </text>
              </>
            ) : (
              <>
                <path d="M70 45 H140" />
                <path d="M140 45 H175" />
                <path d="M175 45 H310" />
                <path d="M310 45 V75" />
                <circle cx="310" cy="95" r="20" />
                <path d="M299 84 L321 106 M321 84 L299 106" />
                <path d="M310 115 V175" />
                <path d="M310 175 H70" />
                <path
                  d="M225 45 H255"
                  markerEnd={`url(#${markerId})`}
                />
                <circle cx="140" cy="45" r="4" fill="currentColor" stroke="none" />
                <text x="157" y="26" fontSize="13" fill="currentColor" stroke="none" textAnchor="middle">
                  switch (closed)
                </text>
                <text x="188" y="66" fontSize="12" fill="currentColor" stroke="none">
                  conventional current
                </text>
                <text x="310" y="143" fontSize="13" fill="currentColor" stroke="none" textAnchor="middle">
                  lamp
                </text>
              </>
            )}

            <text x="70" y="203" fontSize="13" fill="currentColor" stroke="none" textAnchor="middle">
              battery
            </text>
          </g>
        </svg>
      </div>
      <figcaption className="mt-4">
        <p className="text-sm font-bold tracking-wide text-brand">
          What this diagram shows
        </p>
        <p className="mt-2 text-ink-soft">{diagram.description}</p>
        {showReadAloud ? (
          <div className="mt-4">
            <ReadAloud
              text={`${diagram.title}. ${diagram.description}`}
              label="Read the diagram description aloud"
            />
          </div>
        ) : null}
      </figcaption>
    </figure>
  )
}
