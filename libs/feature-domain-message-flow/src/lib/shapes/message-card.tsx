import { Editor, TLArrowShape } from 'tldraw'
import { ChevronDownIcon, ChevronUpIcon } from 'lucide-react'
import { toPlainText } from '@ddd-toolbox/shared-canvas'
import { getMessageMeta } from './message-arrows'
import { getMessageCardLayout } from './message-card-layout'
import { MESSAGE_TYPE_COLORS, MESSAGE_TYPE_LABELS } from './shapes-constants'

export function MessageCard({ editor, shape }: { editor: Editor; shape: TLArrowShape }) {
  const layout = getMessageCardLayout(editor, shape)
  if (layout == null) return null

  const meta = getMessageMeta(shape)
  const color = MESSAGE_TYPE_COLORS[meta.messageType]
  const hasPayload = meta.payload.length > 0
  const name = toPlainText(editor, shape.props.richText)

  const toggleCollapsed = () => {
    editor.updateShape({ id: shape.id, type: shape.type, meta: { collapsed: !meta.collapsed } })
  }

  return (
    <div
      className="bg-background pointer-events-none absolute rounded-md border-2"
      style={{
        transform: `translate(${layout.x}px, ${layout.y}px)`,
        width: layout.width,
        height: layout.height,
        borderColor: color,
      }}
      title={MESSAGE_TYPE_LABELS[meta.messageType]}
    >
      <div className="relative flex items-center justify-between px-1" style={{ height: layout.headerHeight - 4 }}>
        <span
          className="z-10 flex size-6 shrink-0 items-center justify-center rounded-full text-sm font-semibold text-white"
          style={{ backgroundColor: color }}
        >
          {meta.order ?? '·'}
        </span>
        <span
          className="text-foreground absolute inset-x-7 flex items-center justify-center text-center"
          style={{
            fontFamily: 'var(--tl-font-draw)',
            fontSize: 18 * shape.props.scale,
            lineHeight: 1.35,
            top: 0,
            bottom: 0,
          }}
        >
          {name}
        </span>
        {hasPayload && (
          <button
            className="text-muted-foreground hover:text-foreground pointer-events-auto flex size-5 shrink-0 cursor-pointer items-center justify-center"
            onPointerDown={(event) => event.stopPropagation()}
            onClick={(event) => {
              event.stopPropagation()
              toggleCollapsed()
            }}
          >
            {meta.collapsed ? <ChevronDownIcon className="size-4" /> : <ChevronUpIcon className="size-4" />}
          </button>
        )}
      </div>
      {layout.isExpanded && (
        <div className="border-t px-2 pt-1" style={{ borderColor: color }}>
          {meta.payload.map((field, index) => (
            <div key={index} className="text-muted-foreground truncate font-mono text-xs leading-[22px]">
              {field}
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
