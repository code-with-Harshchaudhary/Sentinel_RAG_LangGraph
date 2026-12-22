import { useId, useState } from 'react'
import { cn } from '@/lib/utils'

type KnowledgeGraphPreviewProps = {
  active?: boolean
  className?: string
  label?: string
}

const spokes = [
  { id: 'architecture', label: 'Architecture', color: '#c6aff2', x: 69, y: 20, width: 110 },
  { id: 'specification', label: 'Specification', color: '#a1df9d', x: 291, y: 20, width: 110 },
  { id: 'api', label: 'API', color: '#ffd19b', x: 48, y: 64, width: 66 },
  { id: 'dataset', label: 'Dataset', color: '#93d9b5', x: 312, y: 64, width: 82 },
  { id: 'research', label: 'Research', color: '#9bd7ff', x: 69, y: 108, width: 90 },
  { id: 'onboarding', label: 'Onboarding', color: '#e6df91', x: 291, y: 108, width: 110 },
] as const

/** Illustrative dashboard preview only. Actual graph data and editing remain in GraphViewer. */
export default function KnowledgeGraphPreview({
  active = false,
  className,
  label = 'Illustrative knowledge graph preview'
}: KnowledgeGraphPreviewProps) {
  const gradientId = useId()
  const [selected, setSelected] = useState('product')
  const [hovered, setHovered] = useState<string | null>(null)
  const focused = hovered ?? selected

  return (
    <svg
      viewBox="0 0 360 128"
      preserveAspectRatio="xMidYMid meet"
      role="group"
      aria-label={label}
      className={cn('sentinel-hub-preview', active && 'is-active', className)}
      onMouseLeave={() => setHovered(null)}
    >
      <defs>
        <linearGradient id={gradientId} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#ffc0a0" />
          <stop offset="100%" stopColor="#d98264" />
        </linearGradient>
      </defs>
      <g aria-hidden="true">
        {spokes.map(node => {
          const dx = 180 - node.x
          const dy = 64 - node.y
          const edge = Math.min((node.width / 2) / Math.abs(dx), 12 / Math.abs(dy))
          return (
            <line
              key={node.id}
              className={cn('sentinel-hub-link', (focused === node.id || focused === 'product') && 'is-related')}
              x1="180" y1="64" x2={node.x + dx * edge} y2={node.y + dy * edge}
            />
          )
        })}
      </g>
      {spokes.map(node => (
        <g
          key={node.id}
          role="button"
          tabIndex={0}
          aria-label={node.label}
          aria-pressed={selected === node.id}
          className={cn('sentinel-hub-leaf', focused === node.id && 'is-focused')}
          onMouseEnter={() => setHovered(node.id)}
          onFocus={() => setHovered(node.id)}
          onBlur={() => setHovered(null)}
          onClick={() => setSelected(node.id)}
          onKeyDown={event => {
            if (event.key === 'Enter' || event.key === ' ') {
              event.preventDefault()
              setSelected(node.id)
            }
          }}
        >
          <rect x={node.x - node.width / 2} y={node.y - 12} width={node.width} height="24" rx="12" />
          <circle cx={node.x - node.width / 2 + 11} cy={node.y} r="4" fill={node.color} />
          <text x={node.x - node.width / 2 + 22} y={node.y + 3.7}>{node.label}</text>
        </g>
      ))}
      <g
        role="button"
        tabIndex={0}
        aria-label="Product"
        aria-pressed={selected === 'product'}
        className={cn('sentinel-hub-center', focused === 'product' && 'is-focused')}
        onMouseEnter={() => setHovered('product')}
        onFocus={() => setHovered('product')}
        onBlur={() => setHovered(null)}
        onClick={() => setSelected('product')}
        onKeyDown={event => {
          if (event.key === 'Enter' || event.key === ' ') {
            event.preventDefault()
            setSelected('product')
          }
        }}
      >
        <circle cx="180" cy="64" r="29" fill={`url(#${gradientId})`} />
        <text x="180" y="68" textAnchor="middle">Product</text>
      </g>
    </svg>
  )
}
