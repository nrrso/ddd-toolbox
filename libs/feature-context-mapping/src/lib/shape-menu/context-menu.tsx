import { useEditor, useReadonly, useValue } from 'tldraw'
import { Button, Input, Label, Popover, PopoverAnchor, PopoverContent } from '@ddd-toolbox/ui'
import { cn } from '@ddd-toolbox/util'
import { MoveUpRightIcon, Trash2Icon } from 'lucide-react'
import { BoundedContextShapeUtil, TLBoundedContextShape } from '../shapes/bounded-context-shape-util'
import { ClickedRelationshipToolUtil } from '../tools/clicked-relationship-tool-util'

export function ContextMenu() {
  const editor = useEditor()
  const isReadonlyMode = useReadonly()

  const selectedContext = useValue(
    'only selected context',
    () => {
      const shape = editor.getOnlySelectedShape()
      return shape?.type === BoundedContextShapeUtil.type ? (shape as TLBoundedContextShape) : null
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
    selectedContext == null ||
    selectionBounds == null ||
    isReadonlyMode ||
    isEditingShape ||
    currentToolId !== 'select'
  ) {
    return null
  }

  const updateProps = (props: Partial<TLBoundedContextShape['props']>) => {
    editor.updateShape<TLBoundedContextShape>({ id: selectedContext.id, type: selectedContext.type, props })
  }

  const startRelationship = () => {
    editor.selectNone()
    editor.setHintingShapes([selectedContext])
    editor.setCurrentTool(ClickedRelationshipToolUtil.id)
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
        <div className="flex">
          <Button variant="ghost" size="icon" title="Draw relationship" onClick={startRelationship}>
            <MoveUpRightIcon />
          </Button>
          <Button variant="ghost" size="icon" title="Delete" onClick={() => editor.deleteShape(selectedContext)}>
            <Trash2Icon />
          </Button>
        </div>

        <div className="flex flex-col gap-1.5">
          <Label htmlFor="context-team" className="text-xs">
            Team
          </Label>
          <Input
            id="context-team"
            className="h-7 text-xs"
            placeholder="Team name"
            value={selectedContext.props.team}
            onChange={(event) => updateProps({ team: event.target.value })}
          />
        </div>

        <Button
          variant="outline"
          size="sm"
          className={cn('border-2 text-xs', selectedContext.props.bigBallOfMud && 'border-current')}
          onClick={() => updateProps({ bigBallOfMud: !selectedContext.props.bigBallOfMud })}
        >
          {selectedContext.props.bigBallOfMud ? 'Big Ball of Mud ✓' : 'Mark as Big Ball of Mud'}
        </Button>
      </PopoverContent>
    </Popover>
  )
}
