import { useEditor, useReadonly, useValue } from 'tldraw'
import { Button, Popover, PopoverAnchor, PopoverContent } from '@ddd-toolbox/ui'
import { MoveUpRightIcon, SparklesIcon, TrendingUpIcon, Trash2Icon } from 'lucide-react'
import { NODE_SHAPE_TYPE } from './shapes/shapes-constants'
import { TLWardleyNodeShape } from './shapes/node-shape-util'
import { ClickedNeedsLineToolUtil } from './tools/clicked-needs-line-tool-util'
import { createMovementArrow } from './shapes/movement-arrow'
import { openAssistantFor } from './panels/evolution-assistant-panel'

/** Floating action popover for the selected node. */
export function WardleyShapeMenu() {
  const editor = useEditor()
  const isReadonlyMode = useReadonly()

  const selectedNode = useValue(
    'only selected wardley node',
    () => {
      const shape = editor.getOnlySelectedShape()
      return shape?.type === NODE_SHAPE_TYPE ? (shape as TLWardleyNodeShape) : null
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
    selectedNode == null ||
    selectionBounds == null ||
    isReadonlyMode ||
    isEditingShape ||
    currentToolId !== 'select'
  ) {
    return null
  }

  const startNeedsLine = () => {
    editor.selectNone()
    editor.setHintingShapes([selectedNode])
    editor.setCurrentTool(ClickedNeedsLineToolUtil.id)
  }

  const isEvolvable = selectedNode.props.kind !== 'user'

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
        className="flex w-auto p-1"
      >
        <Button variant="ghost" size="icon" title="Draw needs line" onClick={startNeedsLine}>
          <MoveUpRightIcon />
        </Button>
        {isEvolvable && (
          <Button
            variant="ghost"
            size="icon"
            title="Evolution assistant"
            onClick={() => openAssistantFor(selectedNode.id)}
          >
            <SparklesIcon />
          </Button>
        )}
        {isEvolvable && (
          <Button
            variant="ghost"
            size="icon"
            title="Add movement arrow"
            onClick={() => createMovementArrow(editor, selectedNode.id)}
          >
            <TrendingUpIcon />
          </Button>
        )}
        <Button variant="ghost" size="icon" title="Delete" onClick={() => editor.deleteShape(selectedNode)}>
          <Trash2Icon />
        </Button>
      </PopoverContent>
    </Popover>
  )
}
