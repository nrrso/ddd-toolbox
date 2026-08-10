import { Editor, getArrowInfo, TLArrowShape } from 'tldraw'
import { cn } from '@ddd-toolbox/util'
import { getRelationshipMeta } from './relationships'

export interface BadgeChip {
  label: string
  emphasized: boolean
}

export interface BadgeGroup {
  x: number
  y: number
  chips: BadgeChip[]
}

/**
 * Computes where the notation chips sit along the line (in shape space).
 * Shared by the on-canvas HTML overlay and the SVG export so both render
 * exactly the same notation.
 */
export function getRelationshipBadgeGroups(editor: Editor, shape: TLArrowShape): BadgeGroup[] | null {
  const info = getArrowInfo(editor, shape)
  if (!info?.isValid) return null

  const meta = getRelationshipMeta(shape)
  if (meta.kind === 'unspecified') return null

  const start = info.start.point
  const end = info.end.point
  const middle =
    'middle' in info && info.middle != null
      ? { x: info.middle.x, y: info.middle.y }
      : { x: (start.x + end.x) / 2, y: (start.y + end.y) / 2 }

  if (meta.kind === 'partnership' || meta.kind === 'shared-kernel' || meta.kind === 'separate-ways') {
    const label = meta.kind === 'partnership' ? 'Partnership' : meta.kind === 'shared-kernel' ? 'Shared Kernel' : '✕'
    return [{ x: middle.x, y: middle.y, chips: [{ label, emphasized: meta.kind === 'separate-ways' }] }]
  }

  // upstream-downstream: badge groups sit near each line end, pushed inward so
  // they clear the context boxes; the clamp keeps them apart on short lines.
  const upstreamPoint = meta.upstreamEnd === 'start' ? start : end
  const downstreamPoint = meta.upstreamEnd === 'start' ? end : start

  const deltaX = downstreamPoint.x - upstreamPoint.x
  const deltaY = downstreamPoint.y - upstreamPoint.y
  const length = Math.hypot(deltaX, deltaY) || 1
  const unit = { x: deltaX / length, y: deltaY / length }
  const inset = Math.min(Math.max(length * 0.22, 24), 70)

  const upstreamChips: BadgeChip[] = [{ label: 'U', emphasized: true }]
  if (meta.customerSupplier) upstreamChips.push({ label: 'S', emphasized: false })
  if (meta.ohs) upstreamChips.push({ label: 'OHS', emphasized: false })
  if (meta.pl) upstreamChips.push({ label: 'PL', emphasized: false })

  const downstreamChips: BadgeChip[] = [{ label: 'D', emphasized: true }]
  if (meta.customerSupplier) downstreamChips.push({ label: 'C', emphasized: false })
  if (meta.downstreamPattern === 'acl') downstreamChips.push({ label: 'ACL', emphasized: false })
  if (meta.downstreamPattern === 'cf') downstreamChips.push({ label: 'CF', emphasized: false })

  return [
    { x: upstreamPoint.x + unit.x * inset, y: upstreamPoint.y + unit.y * inset, chips: upstreamChips },
    { x: downstreamPoint.x - unit.x * inset, y: downstreamPoint.y - unit.y * inset, chips: downstreamChips },
  ]
}

/**
 * Paints the context-map notation (U/D role letters, pattern badges, kind labels)
 * on top of the arrow line. Everything derives from the relationship meta —
 * there is no separate state to keep in sync.
 */
export function RelationshipDecorations({ editor, shape }: { editor: Editor; shape: TLArrowShape }) {
  const groups = getRelationshipBadgeGroups(editor, shape)
  if (groups == null) return null

  return (
    <>
      {groups.map((group, index) => (
        <div
          key={index}
          className="pointer-events-none absolute flex -translate-x-1/2 -translate-y-1/2 gap-0.5"
          style={{ left: group.x, top: group.y }}
        >
          {group.chips.map((chip) => (
            <span
              key={chip.label}
              className={cn(
                'rounded border px-1 py-px text-[11px] leading-4 font-semibold whitespace-nowrap',
                chip.emphasized ? 'bg-foreground text-background border-foreground' : 'bg-background text-foreground',
              )}
            >
              {chip.label}
            </span>
          ))}
        </div>
      ))}
    </>
  )
}

const CHIP_HEIGHT = 18
const CHIP_FONT_SIZE = 11
const CHIP_PADDING_X = 5
const CHIP_GAP = 2

/** SVG twin of RelationshipDecorations, used for PNG/SVG exports. */
export function RelationshipDecorationsSvg({
  editor,
  shape,
  isDarkMode,
}: {
  editor: Editor
  shape: TLArrowShape
  isDarkMode: boolean
}) {
  const groups = getRelationshipBadgeGroups(editor, shape)
  if (groups == null) return null

  const background = isDarkMode ? '#17171c' : '#ffffff'
  const foreground = isDarkMode ? '#f9fafb' : '#18181b'
  const border = isDarkMode ? '#52525b' : '#d4d4d8'

  return (
    <g fontFamily="Inter, sans-serif" fontSize={CHIP_FONT_SIZE} fontWeight={600}>
      {groups.map((group, groupIndex) => {
        const widths = group.chips.map(chipWidth)
        const totalWidth = widths.reduce((sum, width) => sum + width, 0) + CHIP_GAP * (group.chips.length - 1)
        let chipX = group.x - totalWidth / 2
        return (
          <g key={groupIndex}>
            {group.chips.map((chip, chipIndex) => {
              const width = widths[chipIndex]
              const x = chipX
              chipX += width + CHIP_GAP
              return (
                <g key={chip.label}>
                  <rect
                    x={x}
                    y={group.y - CHIP_HEIGHT / 2}
                    width={width}
                    height={CHIP_HEIGHT}
                    rx={4}
                    fill={chip.emphasized ? foreground : background}
                    stroke={chip.emphasized ? foreground : border}
                    strokeWidth={1}
                  />
                  <text
                    x={x + width / 2}
                    y={group.y}
                    textAnchor="middle"
                    dominantBaseline="central"
                    fill={chip.emphasized ? background : foreground}
                  >
                    {chip.label}
                  </text>
                </g>
              )
            })}
          </g>
        )
      })}
    </g>
  )
}

function chipWidth(chip: BadgeChip): number {
  return CHIP_PADDING_X * 2 + chip.label.length * (CHIP_FONT_SIZE * 0.62)
}
