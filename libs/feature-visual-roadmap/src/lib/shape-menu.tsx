import { useState } from 'react'
import { useEditor, useReadonly, useValue } from 'tldraw'
import { Button, Input, Popover, PopoverAnchor, PopoverContent } from '@ddd-toolbox/ui'
import { cn } from '@ddd-toolbox/util'
import { ExternalLinkIcon, LinkIcon, MoveUpRightIcon, SparklesIcon, TagIcon, Trash2Icon } from 'lucide-react'
import { CARD_SHAPE_TYPE, categoryVariant } from './shapes/shapes-constants'
import { TLRoadmapCardShape } from './shapes/card-shape-util'
import { ClickedNeedsEdgeToolUtil } from './tools/clicked-needs-edge-tool-util'
import { openAssistantFor } from './panels/placement-assistant-panel'
import { addCategory, getCategories } from './categories'

/** Floating action popover for the selected card. */
export function RoadmapShapeMenu() {
  const editor = useEditor()
  const isReadonlyMode = useReadonly()

  const selectedCard = useValue(
    'only selected roadmap card',
    () => {
      const shape = editor.getOnlySelectedShape()
      return shape?.type === CARD_SHAPE_TYPE ? (shape as TLRoadmapCardShape) : null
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
    selectedCard == null ||
    selectionBounds == null ||
    isReadonlyMode ||
    isEditingShape ||
    currentToolId !== 'select'
  ) {
    return null
  }

  return <CardMenu key={selectedCard.id} card={selectedCard} selectionBounds={selectionBounds} />
}

function CardMenu({
  card,
  selectionBounds,
}: {
  card: TLRoadmapCardShape
  selectionBounds: { x: number; y: number; width: number; height: number }
}) {
  const editor = useEditor()
  const [expanded, setExpanded] = useState<'link' | 'category' | null>(null)
  const [linkDraft, setLinkDraft] = useState(card.props.url)
  const [newCategoryName, setNewCategoryName] = useState('')

  const categories = useValue('categories', () => getCategories(editor), [editor])

  const startNeedsEdge = () => {
    editor.selectNone()
    editor.setHintingShapes([card])
    editor.setCurrentTool(ClickedNeedsEdgeToolUtil.id)
  }

  const saveLink = () => {
    const url = linkDraft.trim()
    editor.updateShape<TLRoadmapCardShape>({ id: card.id, type: card.type, props: { url } })
    setExpanded(null)
  }

  const assignCategory = (categoryId: string) => {
    editor.updateShape<TLRoadmapCardShape>({ id: card.id, type: card.type, props: { categoryId } })
    setExpanded(null)
  }

  const createAndAssignCategory = () => {
    const name = newCategoryName.trim()
    if (!name) return
    const category = addCategory(editor, name)
    setNewCategoryName('')
    assignCategory(category.id)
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
        className="flex w-auto flex-col p-1"
      >
        <div className="flex">
          <Button variant="ghost" size="icon" title="Draw needs arrow" onClick={startNeedsEdge}>
            <MoveUpRightIcon />
          </Button>
          <Button variant="ghost" size="icon" title="Placement assistant" onClick={() => openAssistantFor(card.id)}>
            <SparklesIcon />
          </Button>
          <Button
            variant="ghost"
            size="icon"
            title={card.props.url ? 'Edit link' : 'Add link'}
            className={cn(expanded === 'link' && 'bg-muted')}
            onClick={() => setExpanded(expanded === 'link' ? null : 'link')}
          >
            <LinkIcon />
          </Button>
          {card.props.url !== '' && (
            <Button variant="ghost" size="icon" title="Open link" asChild>
              <a href={card.props.url} target="_blank" rel="noopener noreferrer">
                <ExternalLinkIcon />
              </a>
            </Button>
          )}
          <Button
            variant="ghost"
            size="icon"
            title="Category"
            className={cn(expanded === 'category' && 'bg-muted')}
            onClick={() => setExpanded(expanded === 'category' ? null : 'category')}
          >
            <TagIcon />
          </Button>
          <Button variant="ghost" size="icon" title="Delete" onClick={() => editor.deleteShape(card)}>
            <Trash2Icon />
          </Button>
        </div>

        {expanded === 'link' && (
          <div className="flex items-center gap-1 border-t p-1">
            <Input
              className="h-8 w-64 text-xs"
              placeholder="https://github.com/…/issues/42"
              value={linkDraft}
              autoFocus
              onChange={(event) => setLinkDraft(event.target.value)}
              onKeyDown={(event) => {
                if (event.key === 'Enter') saveLink()
              }}
            />
            <Button size="sm" onClick={saveLink}>
              Save
            </Button>
          </div>
        )}

        {expanded === 'category' && (
          <div className="flex w-64 flex-col gap-1 border-t p-1">
            <button
              type="button"
              onClick={() => assignCategory('')}
              className={cn(
                'hover:bg-muted rounded-md px-2 py-1.5 text-left text-xs',
                card.props.categoryId === '' && 'bg-muted font-medium',
              )}
            >
              None
            </button>
            {categories.map((category, index) => (
              <button
                key={category.id}
                type="button"
                onClick={() => assignCategory(category.id)}
                className={cn(
                  'hover:bg-muted flex items-center gap-2 rounded-md px-2 py-1.5 text-left text-xs',
                  card.props.categoryId === category.id && 'bg-muted font-medium',
                )}
              >
                <span
                  className="inline-block h-3.5 w-5 shrink-0 rounded"
                  style={{ border: `2.5px solid ${categoryVariant(index).border}` }}
                />
                {category.name}
              </button>
            ))}
            <div className="flex items-center gap-1 border-t pt-1">
              <Input
                className="h-8 text-xs"
                placeholder="New category…"
                value={newCategoryName}
                onChange={(event) => setNewCategoryName(event.target.value)}
                onKeyDown={(event) => {
                  if (event.key === 'Enter') createAndAssignCategory()
                }}
              />
              <Button size="sm" onClick={createAndAssignCategory} disabled={newCategoryName.trim() === ''}>
                Add
              </Button>
            </div>
          </div>
        )}
      </PopoverContent>
    </Popover>
  )
}
