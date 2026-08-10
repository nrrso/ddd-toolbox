import { JsonObject, TLArrowShape, useEditor, useReadonly, useValue } from 'tldraw'
import { Button, Label, Popover, PopoverAnchor, PopoverContent, Textarea } from '@ddd-toolbox/ui'
import { cn } from '@ddd-toolbox/util'
import { MinusIcon, PlusIcon } from 'lucide-react'
import { getMessageMeta } from '../shapes/message-arrows'
import { setOrder } from '../shapes/message-numbering'
import { MESSAGE_TYPE_COLORS, MESSAGE_TYPE_LABELS, MESSAGE_TYPES, MessageType } from '../shapes/shapes-constants'

export function MessageMenu() {
  const editor = useEditor()
  const isReadonlyMode = useReadonly()

  const selectedArrow = useValue(
    'only selected arrow',
    () => {
      const shape = editor.getOnlySelectedShape()
      return shape?.type === 'arrow' ? (shape as TLArrowShape) : null
    },
    [editor],
  )

  const isEditingShape = useValue('is editing shape', () => editor.getEditingShapeId() !== null, [editor])

  const selectionBounds = useValue(
    'selection bounds',
    () => {
      const screenBounds = editor.getViewportScreenBounds()
      const rotatedScreenBounds = editor.getSelectionRotatedScreenBounds()
      if (!rotatedScreenBounds) return

      return {
        x: rotatedScreenBounds.x - screenBounds.x,
        y: rotatedScreenBounds.y - screenBounds.y,
        width: rotatedScreenBounds.width,
        height: rotatedScreenBounds.height,
      }
    },
    [editor],
  )

  const currentToolId = useValue('current tool id', () => editor.getCurrentToolId(), [editor])

  if (
    selectedArrow == null ||
    selectionBounds == null ||
    isReadonlyMode ||
    isEditingShape ||
    currentToolId !== 'select'
  ) {
    return null
  }

  const meta = getMessageMeta(selectedArrow)

  const updateMeta = (partialMeta: Partial<JsonObject>) => {
    editor.updateShape({ id: selectedArrow.id, type: selectedArrow.type, meta: partialMeta })
  }

  const changeOrder = (delta: number) => {
    setOrder(editor, selectedArrow, (meta.order ?? 0) + delta)
  }

  return (
    <Popover open={true}>
      <PopoverAnchor asChild={true}>
        <div
          className="invisible absolute"
          style={{
            top: 0,
            left: 0,
            transform: `translate(${selectionBounds.x}px, ${selectionBounds.y}px)`,
            width: selectionBounds.width,
            height: selectionBounds.height,
          }}
        ></div>
      </PopoverAnchor>

      <PopoverContent
        side="right"
        align="start"
        hasOpenAnimation={false}
        hasOutAnimation={false}
        onOpenAutoFocus={(event) => {
          event.preventDefault()
        }}
        onKeyDown={(event) => {
          event.stopPropagation() // keep tldraw keyboard shortcuts away while typing
        }}
        className="flex w-56 flex-col gap-3 p-3"
      >
        <div className="flex flex-col gap-1.5">
          <Label className="text-xs">Message type</Label>
          <div className="flex gap-1">
            {MESSAGE_TYPES.map((messageType: MessageType) => (
              <Button
                key={messageType}
                variant="ghost"
                size="sm"
                className={cn(
                  'h-7 flex-1 border-2 px-1 text-xs',
                  meta.messageType === messageType ? 'border-current' : 'border-transparent',
                )}
                style={{ color: MESSAGE_TYPE_COLORS[messageType] }}
                onClick={() => updateMeta({ messageType })}
              >
                {MESSAGE_TYPE_LABELS[messageType]}
              </Button>
            ))}
          </div>
        </div>

        <div className="flex items-center justify-between">
          <Label className="text-xs">Order</Label>
          <div className="flex items-center gap-1">
            <Button
              variant="outline"
              size="icon"
              className="size-6"
              disabled={meta.order == null || meta.order <= 1}
              onClick={() => changeOrder(-1)}
            >
              <MinusIcon className="size-3" />
            </Button>
            <span className="w-6 text-center text-sm tabular-nums">{meta.order ?? '–'}</span>
            <Button variant="outline" size="icon" className="size-6" onClick={() => changeOrder(1)}>
              <PlusIcon className="size-3" />
            </Button>
          </div>
        </div>

        <div className="flex flex-col gap-1.5">
          <Label htmlFor="message-payload" className="text-xs">
            Data (one field per line)
          </Label>
          <Textarea
            id="message-payload"
            className="min-h-16 font-mono text-xs"
            placeholder={'orderId\nitems'}
            value={meta.payload.join('\n')}
            onChange={(event) => {
              const payload = event.target.value.split('\n')
              updateMeta({ payload: payload.every((line) => line === '') ? [] : payload })
            }}
          />
        </div>

        {meta.payload.length > 0 && (
          <Button variant="outline" size="sm" onClick={() => updateMeta({ collapsed: !meta.collapsed })}>
            {meta.collapsed ? 'Show data on card' : 'Hide data on card'}
          </Button>
        )}
      </PopoverContent>
    </Popover>
  )
}
