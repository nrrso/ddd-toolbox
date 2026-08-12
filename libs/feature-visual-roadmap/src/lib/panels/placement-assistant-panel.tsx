import { useCallback, useState } from 'react'
import { useEditor, useReadonly, useValue } from 'tldraw'
import { Button } from '@ddd-toolbox/ui'
import { cn } from '@ddd-toolbox/util'
import { ArrowRightIcon, SparklesIcon, XIcon } from 'lucide-react'
import { $assistantShapeId } from '../states/states'
import { isIncoherent, PlacementAnswers, suggestCell, UNANSWERED } from '../cells'
import { TLRoadmapCardShape } from '../shapes/card-shape-util'
import { CARD_SHAPE_TYPE, DEFAULT_COL_LABELS, DEFAULT_ROW_LABELS, FRAME_SHAPE_TYPE } from '../shapes/shapes-constants'
import { frameLabel, TLRoadmapFrameShape } from '../shapes/frame-shape-util'
import { getUnplacedCards, panToCard, placeCardInCell } from '../journey/placement'

export function openAssistantFor(shapeId: string) {
  $assistantShapeId.set(shapeId)
}

interface AssistantQuestion {
  key: keyof PlacementAnswers
  prompt: string
  options: string[]
}

const QUESTIONS: AssistantQuestion[] = [
  {
    key: 'formed',
    prompt: 'How well-formed is this idea?',
    options: ['I know exactly what to do', 'Clear direction, fuzzy details', 'A dream with big unknowns'],
  },
  {
    key: 'blocked',
    prompt: 'Is anything outside your control blocking it?',
    options: ['No — it only needs us', 'Yes — it waits on someone or something else'],
  },
  {
    key: 'timing',
    prompt: 'When would work realistically start?',
    options: [], // filled with the frame's actual column labels at render time
  },
]

function readAnswers(card: TLRoadmapCardShape): PlacementAnswers {
  return { formed: card.props.answerFormed, blocked: card.props.answerBlocked, timing: card.props.answerTiming }
}

/**
 * The placement assistant: three questions that turn the two judgment calls of
 * roadmap placement into a quiz you can't fail. Permanently available for any
 * card — placements are meant to be re-interrogated.
 */
export function PlacementAssistantPanel() {
  const editor = useEditor()
  const isReadonlyMode = useReadonly()

  const card = useValue(
    'assistant card',
    () => {
      const id = $assistantShapeId.get()
      if (id == null) return null
      const shape = editor.getShape(id as TLRoadmapCardShape['id'])
      return shape?.type === CARD_SHAPE_TYPE ? (shape as TLRoadmapCardShape) : null
    },
    [editor],
  )

  if (card == null || isReadonlyMode) return null
  return <AssistantContent key={card.id} card={card} />
}

function AssistantContent({ card }: { card: TLRoadmapCardShape }) {
  const editor = useEditor()

  // The coherence nudge is advisory and fires at most once per assistant
  // session per card: "keep it" is remembered until the panel is reopened.
  const [nudgeAcknowledged, setNudgeAcknowledged] = useState(false)

  const otherUnplaced = useValue(
    'other unplaced cards',
    () => getUnplacedCards(editor).filter((unplaced) => unplaced.id !== card.id),
    [editor, card.id],
  )

  const colLabels = useValue(
    'column labels',
    () => {
      const frame = editor.getCurrentPageShapes().find((shape) => shape.type === FRAME_SHAPE_TYPE) as
        | TLRoadmapFrameShape
        | undefined
      const labels = frame?.props.colLabels ?? [...DEFAULT_COL_LABELS]
      return [0, 1, 2].map((index) => frameLabel(labels, index, DEFAULT_COL_LABELS))
    },
    [editor],
  )

  // tldraw listens for wheel on an ancestor: without this, scrolling the panel
  // pans the canvas instead. The listener dies with the element, no cleanup.
  const stopWheelPropagation = useCallback((element: HTMLDivElement | null) => {
    element?.addEventListener('wheel', (event) => event.stopPropagation())
  }, [])

  const answers = readAnswers(card)
  const suggestion = suggestCell(answers)
  const needsNudge = isIncoherent(answers) && !nudgeAcknowledged
  const answeredAny = suggestion.answered > 0

  const setAnswer = (key: keyof PlacementAnswers, optionIndex: number) => {
    const current = answers[key]
    const next = current === optionIndex ? UNANSWERED : optionIndex
    const propName = key === 'formed' ? 'answerFormed' : key === 'blocked' ? 'answerBlocked' : 'answerTiming'
    editor.updateShape<TLRoadmapCardShape>({ id: card.id, type: card.type, props: { [propName]: next } })
    if (key === 'formed' || key === 'timing') setNudgeAcknowledged(false)
  }

  const close = () => $assistantShapeId.set(null)

  const goToNextUnplaced = () => {
    const next = otherUnplaced[0]
    if (!next) return
    $assistantShapeId.set(next.id)
    editor.select(next.id)
    panToCard(editor, next.id)
  }

  const accept = () => {
    placeCardInCell(editor, card.id, suggestion.cell)
    if (otherUnplaced.length > 0) {
      goToNextUnplaced()
    } else {
      close()
    }
  }

  const label = card.props.text.trim() === '' ? 'Unnamed idea' : card.props.text
  const rowLabels = DEFAULT_ROW_LABELS

  return (
    <div
      ref={stopWheelPropagation}
      className="bg-background pointer-events-auto absolute top-16 right-4 z-[300] flex max-h-[calc(100dvh-9rem)] w-96 flex-col overflow-hidden rounded-lg border shadow-lg"
    >
      <div className="flex items-center justify-between gap-2 border-b px-4 py-3">
        <div className="min-w-0">
          <div className="text-muted-foreground flex items-center gap-1.5 text-xs font-medium">
            <SparklesIcon className="size-3.5" />
            Placement Assistant
          </div>
          <div className="truncate text-sm font-semibold">{label}</div>
        </div>
        <Button variant="ghost" size="icon" onClick={close} title="Close">
          <XIcon />
        </Button>
      </div>

      <div className="roadmap-assistant-scroll flex min-h-0 flex-col gap-4 overflow-y-auto overscroll-contain px-4 py-3">
        {QUESTIONS.map((question) => {
          const options = question.key === 'timing' ? colLabels : question.options
          return (
            <div key={question.key} className="flex flex-col gap-1.5">
              <div className="text-xs font-semibold">{question.prompt}</div>
              <div className="flex flex-col gap-1">
                {options.map((option, optionIndex) => (
                  <button
                    key={optionIndex}
                    type="button"
                    onClick={() => setAnswer(question.key, optionIndex)}
                    className={cn(
                      'rounded-md border px-2.5 py-1.5 text-left text-xs transition-colors',
                      answers[question.key] === optionIndex
                        ? 'border-primary bg-primary/10 font-medium'
                        : 'hover:bg-muted border-transparent',
                    )}
                  >
                    {question.key === 'formed' && (
                      <span className="text-muted-foreground mr-1.5">{rowLabels[optionIndex]}:</span>
                    )}
                    {option}
                  </button>
                ))}
              </div>
            </div>
          )
        })}
      </div>

      <div className="flex flex-col gap-2 border-t px-4 py-3">
        {!answeredAny ? (
          <div className="text-muted-foreground text-xs">Answer any of the questions above to get a suggestion.</div>
        ) : needsNudge ? (
          <CoherenceNudge onKeep={() => setNudgeAcknowledged(true)} />
        ) : (
          <div className="flex flex-col gap-2">
            <div className="text-xs">
              Suggested cell ({suggestion.answered}/3 answered):{' '}
              <span className="font-semibold">
                {rowLabels[suggestion.cell.row]} × {colLabels[suggestion.cell.col]}
              </span>
            </div>
            {suggestion.adjustments.map((note, index) => (
              <div key={index} className="text-muted-foreground text-xs">
                · {note}
              </div>
            ))}
            <div className="flex gap-2">
              <Button size="sm" onClick={accept}>
                Place it there
              </Button>
              <Button size="sm" variant="outline" onClick={close}>
                I’ll drag it
              </Button>
            </div>
          </div>
        )}

        {otherUnplaced.length > 0 && (
          <Button variant="ghost" size="sm" className="justify-between" onClick={goToNextUnplaced}>
            Next unplaced ({otherUnplaced.length} left)
            <ArrowRightIcon />
          </Button>
        )}
      </div>
    </div>
  )
}

function CoherenceNudge({ onKeep }: { onKeep: () => void }) {
  return (
    <div className="flex flex-col gap-2 rounded-md border border-amber-500/50 bg-amber-500/10 p-2.5">
      <div className="text-xs font-medium">A big unknown that starts now?</div>
      <div className="text-muted-foreground text-xs">
        Visionary ideas usually can’t begin immediately — that’s why roadmaps run diagonal. What makes this one possible
        right away?
      </div>
      <div className="flex gap-2">
        <Button size="sm" variant="outline" onClick={onKeep}>
          It really is both — keep it
        </Button>
      </div>
      <div className="text-muted-foreground text-xs">…or revise an answer above.</div>
    </div>
  )
}
