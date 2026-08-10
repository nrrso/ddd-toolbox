import { Editor, TLArrowShape } from 'tldraw'
import { getMessageMeta } from './message-arrows'
import { getMessageCardLayout } from './message-card-layout'
import { MESSAGE_CARD_PAYLOAD_ROW_HEIGHT, MESSAGE_TYPE_COLORS } from './shapes-constants'

/**
 * SVG twin of MessageCard, used for PNG/SVG exports. The message name itself is
 * not drawn here — the native arrow label exports it exactly over the card
 * header. Payload data is always laid out expanded: an export cannot be
 * uncollapsed afterwards.
 */
export function MessageCardSvg({
  editor,
  shape,
  isDarkMode,
}: {
  editor: Editor
  shape: TLArrowShape
  isDarkMode: boolean
}) {
  const layout = getMessageCardLayout(editor, shape, undefined, true)
  if (layout == null) return null

  const meta = getMessageMeta(shape)
  const color = MESSAGE_TYPE_COLORS[meta.messageType]
  const background = isDarkMode ? '#17171c' : '#ffffff'
  const mutedForeground = isDarkMode ? '#9ca3af' : '#6b7280'

  const circleRadius = 12
  const circleCenterX = layout.x + 4 + circleRadius
  const circleCenterY = layout.y + (layout.headerHeight - 4) / 2 + 2

  return (
    <g transform={`scale(${shape.props.scale})`}>
      <rect
        x={layout.x}
        y={layout.y}
        width={layout.width}
        height={layout.height}
        rx={6}
        fill={background}
        stroke={color}
        strokeWidth={2}
      />
      <circle cx={circleCenterX} cy={circleCenterY} r={circleRadius} fill={color} />
      <text
        x={circleCenterX}
        y={circleCenterY}
        textAnchor="middle"
        dominantBaseline="central"
        fontFamily="Inter, sans-serif"
        fontSize={14}
        fontWeight={600}
        fill="#ffffff"
      >
        {meta.order ?? '·'}
      </text>
      {layout.isExpanded && (
        <>
          <line
            x1={layout.x}
            y1={layout.y + layout.headerHeight}
            x2={layout.x + layout.width}
            y2={layout.y + layout.headerHeight}
            stroke={color}
            strokeWidth={1}
          />
          {meta.payload.map((field, index) => (
            <text
              key={index}
              x={layout.x + 8}
              y={layout.y + layout.headerHeight + 4 + index * MESSAGE_CARD_PAYLOAD_ROW_HEIGHT + 11}
              dominantBaseline="central"
              fontFamily="ui-monospace, monospace"
              fontSize={12}
              fill={mutedForeground}
            >
              {field}
            </text>
          ))}
        </>
      )}
    </g>
  )
}
