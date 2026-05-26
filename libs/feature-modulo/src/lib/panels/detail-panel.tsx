import { track, useEditor, useValue, TLShape } from 'tldraw'
import { ReactNode } from 'react'
import { Info } from 'lucide-react'
import { cn } from '@ddd-toolbox/util'
import { Tooltip, TooltipContent, TooltipTrigger } from '@ddd-toolbox/ui'
import { ACTIVITY_LABELS, ACTIVITY_ICONS } from '../types/activity-types'
import { BACK_SIDE_SCHEMAS, BACK_SIDE_CATEGORY_HINTS } from '../types/back-side-schemas'
import { SUBPROCESS_LABELS, SUBPROCESS_ICONS, SUBPROCESS_DESCRIPTIONS } from '../types/subprocess-types'
import { CONTROL_LABELS, CONTROL_DESCRIPTIONS } from '../types/control-types'
import { ActivityCardShapeUtil, TLActivityCardShape } from '../shapes/activity-card-shape-util'
import { SubProcessCardShapeUtil, TLSubProcessCardShape } from '../shapes/subprocess-card-shape-util'
import { ControlCardShapeUtil, TLControlCardShape } from '../shapes/control-card-shape-util'

type DetailableShape = TLActivityCardShape | TLSubProcessCardShape | TLControlCardShape

const DETAILABLE_TYPES: Set<string> = new Set([
  ActivityCardShapeUtil.type,
  SubProcessCardShapeUtil.type,
  ControlCardShapeUtil.type,
])

function getShapeInfo(shape: DetailableShape): {
  icon: ReactNode
  label: string
  headerBg: string
  description: string | null
  backSideSchema: { label: string; options: string[] }[] | null
  backSideData: Record<string, boolean> | null
} {
  switch (shape.type) {
    case 'modulo-activity': {
      const { activityType, backSideData } = shape.props
      const schema = BACK_SIDE_SCHEMAS[activityType]
      return {
        icon: ACTIVITY_ICONS[activityType],
        label: ACTIVITY_LABELS[activityType],
        headerBg: 'bg-red-50 dark:bg-red-950/30',
        description: null,
        backSideSchema: schema && schema.length > 0 ? schema : null,
        backSideData,
      }
    }
    case 'modulo-subprocess': {
      const { subProcessType } = shape.props
      return {
        icon: SUBPROCESS_ICONS[subProcessType],
        label: SUBPROCESS_LABELS[subProcessType],
        headerBg: 'bg-gray-100 dark:bg-gray-800/30',
        description: SUBPROCESS_DESCRIPTIONS[subProcessType],
        backSideSchema: null,
        backSideData: null,
      }
    }
    case 'modulo-control': {
      const { controlType } = shape.props
      return {
        icon: null,
        label: CONTROL_LABELS[controlType],
        headerBg: 'bg-slate-100 dark:bg-slate-800/30',
        description: CONTROL_DESCRIPTIONS[controlType],
        backSideSchema: null,
        backSideData: null,
      }
    }
  }
}

export const DetailPanel = track(function DetailPanel() {
  const editor = useEditor()

  const selectedShape = useValue(
    'selected detailable shape',
    () => {
      const selectedIds = editor.getSelectedShapeIds()
      if (selectedIds.length !== 1) return null
      const shape = editor.getShape(selectedIds[0])
      if (!shape || !DETAILABLE_TYPES.has(shape.type)) return null
      return shape as DetailableShape
    },
    [editor],
  )

  if (!selectedShape) return null

  const { icon, label, headerBg, description, backSideSchema, backSideData } = getShapeInfo(selectedShape)

  const handleCheckboxChange = (optionKey: string, checked: boolean) => {
    if (selectedShape.type !== 'modulo-activity') return
    const currentData = (selectedShape as TLActivityCardShape).props.backSideData
    editor.updateShape<TLActivityCardShape>({
      id: selectedShape.id,
      type: 'modulo-activity',
      props: {
        backSideData: {
          ...currentData,
          [optionKey]: checked,
        },
      },
    })
  }

  const handleNotesChange = (value: string) => {
    editor.updateShape<TLShape>({
      id: selectedShape.id,
      type: selectedShape.type,
      props: {
        notes: value,
      },
    })
  }

  const notes = selectedShape.props.notes

  return (
    <div className="w-[272px]">
      <div className="border-border/40 bg-background overflow-hidden rounded-lg border shadow-md">
        {/* Header */}
        <div className="border-border/40 flex items-center gap-3 border-b px-4 py-2.5">
          {icon !== null && (
            <span
              className={cn(
                'flex h-11 w-11 shrink-0 items-center justify-center rounded-xl text-2xl leading-none',
                headerBg,
              )}
            >
              {icon}
            </span>
          )}
          <span className="text-foreground text-[13px] leading-tight font-semibold whitespace-pre-line">{label}</span>
        </div>

        {/* Body */}
        <div className="overflow-y-auto" style={{ maxHeight: 'calc(100vh - 240px)' }}>
          {/* Front-side description (Teilprozess & Steuerung) */}
          {description && (
            <div className="p-4">
              <h4 className="text-muted-foreground mb-2 text-[10px] font-semibold tracking-wider uppercase">
                Inhalt Vorderseite
              </h4>
              <p className="text-foreground/80 text-xs leading-relaxed">{description}</p>
            </div>
          )}

          {/* Back-side checklist (Activity only) */}
          {backSideSchema &&
            backSideData &&
            backSideSchema.map((category, i) => {
              const hint = BACK_SIDE_CATEGORY_HINTS[category.label]
              return (
                <div key={category.label} className={cn('p-4', (i > 0 || description) && 'border-border/40 border-t')}>
                  {/* Section heading with optional tooltip */}
                  <div className="mb-2 flex items-center gap-1">
                    <h4 className="text-muted-foreground text-[10px] font-semibold tracking-wider uppercase">
                      {category.label}
                    </h4>
                    {hint && (
                      <Tooltip>
                        <TooltipTrigger asChild>
                          <button
                            type="button"
                            className="text-muted-foreground/40 hover:text-muted-foreground focus-visible:ring-primary/50 rounded-sm transition-colors focus-visible:ring-1 focus-visible:outline-none"
                            tabIndex={-1}
                          >
                            <Info size={11} />
                          </button>
                        </TooltipTrigger>
                        <TooltipContent side="top" sideOffset={4}>
                          {hint}
                        </TooltipContent>
                      </Tooltip>
                    )}
                  </div>
                  {/* Checkbox rows */}
                  <div className="space-y-px">
                    {category.options.map((option) => {
                      const optionKey = `${category.label}::${option}`
                      const isChecked = backSideData[optionKey] ?? false
                      return (
                        <label
                          key={optionKey}
                          className={cn(
                            'hover:bg-muted/60 flex cursor-pointer items-center gap-2 rounded py-1 transition-colors',
                            isChecked && 'bg-muted/30',
                          )}
                        >
                          <span className="flex w-6 shrink-0 justify-center">
                            <span
                              className={cn(
                                'flex h-4 w-4 shrink-0 items-center justify-center rounded-sm border transition-colors',
                                isChecked
                                  ? 'border-primary bg-primary text-primary-foreground'
                                  : 'border-border bg-background',
                              )}
                            >
                              {isChecked && (
                                <svg width="10" height="10" viewBox="0 0 10 10" fill="none">
                                  <path
                                    d="M2 5L4.25 7.25L8 2.75"
                                    stroke="currentColor"
                                    strokeWidth="1.5"
                                    strokeLinecap="round"
                                    strokeLinejoin="round"
                                  />
                                </svg>
                              )}
                            </span>
                          </span>
                          <input
                            type="checkbox"
                            checked={isChecked}
                            onChange={(e) => handleCheckboxChange(optionKey, e.target.checked)}
                            className="sr-only"
                          />
                          <span
                            className={cn(
                              'text-xs transition-colors',
                              isChecked ? 'text-foreground' : 'text-foreground/70',
                            )}
                          >
                            {option}
                          </span>
                        </label>
                      )
                    })}
                  </div>
                </div>
              )
            })}

          {/* Notes */}
          <div className="border-border/40 border-t p-4">
            <h4 className="text-muted-foreground mb-2 text-[10px] font-semibold tracking-wider uppercase">Notizen</h4>
            <textarea
              className="border-border/40 bg-muted/20 text-foreground placeholder:text-muted-foreground/40 focus:border-primary/50 focus:bg-background focus:ring-primary/20 w-full resize-none rounded-md border p-2 text-xs focus:ring-1 focus:outline-none"
              rows={4}
              placeholder="Freitext-Notizen..."
              value={notes}
              onChange={(e) => handleNotesChange(e.target.value)}
            />
          </div>
        </div>
      </div>
    </div>
  )
})
