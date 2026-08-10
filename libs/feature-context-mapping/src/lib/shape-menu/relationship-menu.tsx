import { TLArrowShape, useEditor, useReadonly, useValue } from 'tldraw'
import { Button, Label, Popover, PopoverAnchor, PopoverContent, Separator } from '@ddd-toolbox/ui'
import { cn } from '@ddd-toolbox/util'
import { ArrowLeftRightIcon } from 'lucide-react'
import {
  DownstreamPattern,
  getRelationshipMeta,
  RELATIONSHIP_PRESETS,
  RelationshipMeta,
  updateRelationship,
} from '../shapes/relationships'

type Category = 'upstream-downstream' | 'mutually-dependent' | 'free'

function categoryOf(meta: RelationshipMeta): Category | null {
  switch (meta.kind) {
    case 'upstream-downstream':
      return 'upstream-downstream'
    case 'partnership':
    case 'shared-kernel':
      return 'mutually-dependent'
    case 'separate-ways':
      return 'free'
    default:
      return null
  }
}

/**
 * The guided relationship editor. It opens automatically because a freshly
 * drawn relationship ends up as the only selected shape, and only ever offers
 * pattern combinations that are valid for the chosen category and end.
 */
export function RelationshipMenu() {
  const editor = useEditor()
  const isReadonlyMode = useReadonly()

  const selectedArrow = useValue(
    'only selected relationship',
    () => {
      const shape = editor.getOnlySelectedShape()
      return shape?.type === 'arrow' ? (shape as TLArrowShape) : null
    },
    [editor],
  )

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

  if (selectedArrow == null || selectionBounds == null || isReadonlyMode || currentToolId !== 'select') {
    return null
  }

  const meta = getRelationshipMeta(selectedArrow)
  const category = categoryOf(meta)

  const update = (partialMeta: Partial<RelationshipMeta>) => {
    updateRelationship(editor, selectedArrow, partialMeta)
  }

  const changeCategory = (newCategory: Category) => {
    if (newCategory === category) return
    // entering a branch resets everything that is invalid in it
    switch (newCategory) {
      case 'upstream-downstream':
        update({
          kind: 'upstream-downstream',
          ohs: false,
          pl: false,
          downstreamPattern: 'none',
          customerSupplier: false,
        })
        break
      case 'mutually-dependent':
        update({ kind: 'partnership', ohs: false, pl: false, downstreamPattern: 'none', customerSupplier: false })
        break
      case 'free':
        update({ kind: 'separate-ways', ohs: false, pl: false, downstreamPattern: 'none', customerSupplier: false })
        break
    }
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
          event.stopPropagation() // keep tldraw keyboard shortcuts away while interacting
        }}
        className="flex w-64 flex-col gap-3 p-3"
      >
        <div className="flex flex-col gap-1.5">
          <Label className="text-xs">Presets</Label>
          <div className="grid grid-cols-3 gap-1">
            {RELATIONSHIP_PRESETS.map((preset) => (
              <Button
                key={preset.id}
                variant="outline"
                size="sm"
                className="h-7 px-1 text-[11px]"
                onClick={() => update(preset.meta)}
              >
                {preset.label}
              </Button>
            ))}
          </div>
        </div>

        <Separator />

        <div className="flex flex-col gap-1.5">
          <Label className="text-xs">How do these contexts relate?</Label>
          <div className="flex flex-col gap-1">
            <CategoryButton
              selected={category === 'upstream-downstream'}
              title="Upstream / Downstream"
              description="One side leads, the other follows"
              onClick={() => changeCategory('upstream-downstream')}
            />
            <CategoryButton
              selected={category === 'mutually-dependent'}
              title="Mutually dependent"
              description="Coordinated planning and releases"
              onClick={() => changeCategory('mutually-dependent')}
            />
            <CategoryButton
              selected={category === 'free'}
              title="Free (Separate Ways)"
              description="No integration — duplicate freely"
              onClick={() => changeCategory('free')}
            />
          </div>
        </div>

        {category === 'upstream-downstream' && (
          <>
            <Separator />
            <div className="flex items-center justify-between">
              <Label className="text-xs">Patterns per end</Label>
              <Button
                variant="outline"
                size="sm"
                className="h-6 gap-1 px-1.5 text-[11px]"
                onClick={() => update({ upstreamEnd: meta.upstreamEnd === 'start' ? 'end' : 'start' })}
              >
                <ArrowLeftRightIcon className="size-3" />
                Flip U/D
              </Button>
            </div>
            <div className="grid grid-cols-2 gap-2">
              <div className="flex flex-col gap-1">
                <span className="text-muted-foreground text-[11px] font-semibold">Upstream</span>
                <PatternToggle
                  label="Open-Host Service"
                  selected={meta.ohs}
                  onClick={() => update({ ohs: !meta.ohs })}
                />
                <PatternToggle label="Published Language" selected={meta.pl} onClick={() => update({ pl: !meta.pl })} />
              </div>
              <div className="flex flex-col gap-1">
                <span className="text-muted-foreground text-[11px] font-semibold">Downstream</span>
                {(
                  [
                    ['acl', 'Anticorruption Layer'],
                    ['cf', 'Conformist'],
                    ['none', 'None'],
                  ] as [DownstreamPattern, string][]
                ).map(([pattern, label]) => (
                  <PatternToggle
                    key={pattern}
                    label={label}
                    selected={meta.downstreamPattern === pattern}
                    onClick={() => update({ downstreamPattern: pattern })}
                  />
                ))}
              </div>
            </div>
            <PatternToggle
              label="Customer / Supplier (negotiated planning)"
              selected={meta.customerSupplier}
              onClick={() => update({ customerSupplier: !meta.customerSupplier })}
            />
          </>
        )}

        {category === 'mutually-dependent' && (
          <>
            <Separator />
            <div className="flex flex-col gap-1">
              <PatternToggle
                label="Partnership — two teams, joint planning"
                selected={meta.kind === 'partnership'}
                onClick={() => update({ kind: 'partnership' })}
              />
              <PatternToggle
                label="Shared Kernel — shared model subset"
                selected={meta.kind === 'shared-kernel'}
                onClick={() => update({ kind: 'shared-kernel' })}
              />
            </div>
          </>
        )}

        {category === 'free' && (
          <p className="text-muted-foreground text-[11px]">
            Drawn as a dashed line with a ✕ — a deliberate decision not to integrate.
          </p>
        )}
      </PopoverContent>
    </Popover>
  )
}

function CategoryButton({
  selected,
  title,
  description,
  onClick,
}: {
  selected: boolean
  title: string
  description: string
  onClick: () => void
}) {
  return (
    <Button
      variant="ghost"
      className={cn(
        'h-auto flex-col items-start gap-0 border-2 px-2 py-1',
        selected ? 'border-current' : 'border-transparent',
      )}
      onClick={onClick}
    >
      <span className="text-xs font-semibold">{title}</span>
      <span className="text-muted-foreground text-[11px] font-normal">{description}</span>
    </Button>
  )
}

function PatternToggle({ label, selected, onClick }: { label: string; selected: boolean; onClick: () => void }) {
  return (
    <Button
      variant="ghost"
      size="sm"
      className={cn(
        'h-auto justify-start border-2 px-1.5 py-0.5 text-left text-[11px] whitespace-normal',
        selected ? 'border-current' : 'border-transparent',
      )}
      onClick={onClick}
    >
      {label}
    </Button>
  )
}
