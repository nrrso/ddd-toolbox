import { useState } from 'react'
import { useEditor, useValue } from 'tldraw'
import {
  Button,
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  Input,
  Label,
} from '@ddd-toolbox/ui'
import { $labelsDialogOpen } from '../states/states'
import { TLRoadmapFrameShape } from '../shapes/frame-shape-util'
import { DEFAULT_COL_LABELS, DEFAULT_ROW_LABELS, FRAME_SHAPE_TYPE, ORIGIN_LABEL } from '../shapes/shapes-constants'

function getFrame(editor: ReturnType<typeof useEditor>): TLRoadmapFrameShape | null {
  return (
    (editor.getCurrentPageShapes().find((shape) => shape.type === FRAME_SHAPE_TYPE) as
      | TLRoadmapFrameShape
      | undefined) ?? null
  )
}

/**
 * Edits the frame's column/row labels (e.g. rename the time columns to
 * "Q3 / Q4 / 2027"). The 3×3 structure itself is fixed; only the words change.
 * The frame shape is locked, so the update runs with ignoreShapeLock.
 */
export function LabelsDialog() {
  const editor = useEditor()
  const isOpen = useValue($labelsDialogOpen)

  if (!isOpen) return null
  return <LabelsDialogContent editor={editor} />
}

function LabelsDialogContent({ editor }: { editor: ReturnType<typeof useEditor> }) {
  const frame = getFrame(editor)
  const [colLabels, setColLabels] = useState<string[]>(() => [...(frame?.props.colLabels ?? DEFAULT_COL_LABELS)])
  const [rowLabels, setRowLabels] = useState<string[]>(() => [...(frame?.props.rowLabels ?? DEFAULT_ROW_LABELS)])

  const close = () => $labelsDialogOpen.set(false)

  const save = () => {
    if (frame) {
      editor.run(
        () => {
          editor.updateShape<TLRoadmapFrameShape>({
            id: frame.id,
            type: frame.type,
            props: { colLabels: [...colLabels], rowLabels: [...rowLabels] },
          })
        },
        { ignoreShapeLock: true },
      )
    }
    close()
  }

  const setCol = (index: number, value: string) => {
    setColLabels((labels) => labels.map((label, i) => (i === index ? value : label)))
  }
  const setRow = (index: number, value: string) => {
    setRowLabels((labels) => labels.map((label, i) => (i === index ? value : label)))
  }

  return (
    <Dialog open={true} onOpenChange={(open) => !open && close()}>
      <DialogContent
        onKeyDown={(event) => event.stopPropagation()} // keep tldraw shortcuts away while typing
      >
        <DialogHeader>
          <DialogTitle>Axis labels</DialogTitle>
          <DialogDescription>
            Rename the time columns (e.g. Q3 / Q4 / 2027) and reality rows. The exported markdown uses these labels as
            section titles. The origin stays “{ORIGIN_LABEL}”.
          </DialogDescription>
        </DialogHeader>

        <div className="flex flex-col gap-4">
          <div className="flex flex-col gap-2">
            <Label className="text-xs font-semibold">Time columns (left → right)</Label>
            <div className="flex gap-2">
              {colLabels.map((label, index) => (
                <Input
                  key={index}
                  value={label}
                  placeholder={DEFAULT_COL_LABELS[index]}
                  onChange={(event) => setCol(index, event.target.value)}
                />
              ))}
            </div>
          </div>
          <div className="flex flex-col gap-2">
            <Label className="text-xs font-semibold">Reality rows (bottom → top)</Label>
            <div className="flex gap-2">
              {rowLabels.map((label, index) => (
                <Input
                  key={index}
                  value={label}
                  placeholder={DEFAULT_ROW_LABELS[index]}
                  onChange={(event) => setRow(index, event.target.value)}
                />
              ))}
            </div>
          </div>
        </div>

        <DialogFooter>
          <Button variant="outline" onClick={close}>
            Cancel
          </Button>
          <Button onClick={save}>Save labels</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
