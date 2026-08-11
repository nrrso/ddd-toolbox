import { useCallback } from 'react'
import { useEditor, useReadonly, useValue } from 'tldraw'
import { Button } from '@ddd-toolbox/ui'
import { cn } from '@ddd-toolbox/util'
import { ArrowRightIcon, SparklesIcon, XIcon } from 'lucide-react'
import { $assistantShapeId } from '../states/states'
import { ASSISTANT_QUESTIONS } from './assistant-questions'
import { suggestStage } from '../journey/suggest-stage'
import { EMPTY_ANSWERS, TLWardleyNodeShape } from '../shapes/node-shape-util'
import { NODE_SHAPE_TYPE, STAGE_LABELS, STAGES } from '../shapes/shapes-constants'
import { getUnplacedNodes, panToNode, placeNodeAtBoundary, placeNodeAtStage } from '../journey/placement'

export function openAssistantFor(shapeId: string) {
  $assistantShapeId.set(shapeId)
}

/**
 * The evolution assistant: five cheat-sheet questions that turn "where does
 * this component sit?" into a quiz you can't fail. Permanently available for
 * any component — placements are meant to be re-interrogated.
 */
export function EvolutionAssistantPanel() {
  const editor = useEditor()
  const isReadonlyMode = useReadonly()

  const node = useValue(
    'assistant node',
    () => {
      const id = $assistantShapeId.get()
      if (id == null) return null
      const shape = editor.getShape(id as TLWardleyNodeShape['id'])
      return shape?.type === NODE_SHAPE_TYPE ? (shape as TLWardleyNodeShape) : null
    },
    [editor],
  )

  const otherUnplaced = useValue(
    'other unplaced nodes',
    () => getUnplacedNodes(editor).filter((unplaced) => unplaced.id !== node?.id),
    [editor, node?.id],
  )

  // tldraw listens for wheel on an ancestor: without this, scrolling the panel
  // pans the canvas instead. The listener dies with the element, no cleanup.
  const stopWheelPropagation = useCallback((element: HTMLDivElement | null) => {
    element?.addEventListener('wheel', (event) => event.stopPropagation())
  }, [])

  if (node == null || isReadonlyMode) return null

  const answers = node.props.answers.length === ASSISTANT_QUESTIONS.length ? node.props.answers : [...EMPTY_ANSWERS]
  const result = suggestStage(answers)

  const setAnswer = (questionIndex: number, optionIndex: number) => {
    const next = [...answers]
    next[questionIndex] = next[questionIndex] === optionIndex ? -1 : optionIndex
    editor.updateShape<TLWardleyNodeShape>({ id: node.id, type: node.type, props: { answers: next } })
  }

  const close = () => $assistantShapeId.set(null)

  const goToNextUnplaced = () => {
    const next = otherUnplaced[0]
    if (!next) return
    $assistantShapeId.set(next.id)
    editor.select(next.id)
    panToNode(editor, next.id)
  }

  const label = node.props.text.trim() === '' ? 'Unnamed component' : node.props.text

  return (
    <div
      ref={stopWheelPropagation}
      className="bg-background pointer-events-auto absolute top-16 right-4 z-[300] flex max-h-[calc(100dvh-9rem)] w-96 flex-col overflow-hidden rounded-lg border shadow-lg"
    >
      <div className="flex items-center justify-between gap-2 border-b px-4 py-3">
        <div className="min-w-0">
          <div className="text-muted-foreground flex items-center gap-1.5 text-xs font-medium">
            <SparklesIcon className="size-3.5" />
            Evolution Assistant
          </div>
          <div className="truncate text-sm font-semibold">{label}</div>
        </div>
        <Button variant="ghost" size="icon" onClick={close} title="Close">
          <XIcon />
        </Button>
      </div>

      <div className="wardley-assistant-scroll flex min-h-0 flex-col gap-4 overflow-y-auto overscroll-contain px-4 py-3">
        {ASSISTANT_QUESTIONS.map((question, questionIndex) => (
          <div key={question.dimension} className="flex flex-col gap-1.5">
            <div className="text-xs font-semibold">
              {question.dimension}
              <span className="text-muted-foreground ml-1.5 font-normal">{question.prompt}</span>
            </div>
            <div className="flex flex-col gap-1">
              {question.options.map((option, optionIndex) => (
                <button
                  key={optionIndex}
                  type="button"
                  onClick={() => setAnswer(questionIndex, optionIndex)}
                  className={cn(
                    'rounded-md border px-2.5 py-1.5 text-left text-xs transition-colors',
                    answers[questionIndex] === optionIndex
                      ? 'border-primary bg-primary/10 font-medium'
                      : 'hover:bg-muted border-transparent',
                  )}
                >
                  <span className="text-muted-foreground mr-1.5">{STAGE_LABELS[STAGES[optionIndex]]}:</span>
                  {option}
                </button>
              ))}
            </div>
          </div>
        ))}
      </div>

      <div className="flex flex-col gap-2 border-t px-4 py-3">
        <Suggestion node={node} result={result} />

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

function Suggestion({ node, result }: { node: TLWardleyNodeShape; result: ReturnType<typeof suggestStage> }) {
  const editor = useEditor()

  if (result.answered === 0) {
    return <div className="text-muted-foreground text-xs">Answer any of the questions above to get a suggestion.</div>
  }

  const { suggestion, tie } = result

  if (suggestion != null) {
    const stage = STAGES[suggestion]
    return (
      <div className="flex flex-col gap-2">
        <div className="text-xs">
          Suggested stage ({result.answered}/{ASSISTANT_QUESTIONS.length} answered):{' '}
          <span className="font-semibold">{STAGE_LABELS[stage]}</span>
        </div>
        <Button size="sm" onClick={() => placeNodeAtStage(editor, node.id, suggestion)}>
          Place in {STAGE_LABELS[stage]}
        </Button>
      </div>
    )
  }

  if (tie?.adjacent) {
    const earlier = STAGES[tie.a]
    const later = STAGES[tie.b]
    return (
      <div className="flex flex-col gap-2">
        <div className="text-xs">
          Split between <span className="font-semibold">{STAGE_LABELS[earlier]}</span> and{' '}
          <span className="font-semibold">{STAGE_LABELS[later]}</span> — this component may be evolving right now.
        </div>
        <Button size="sm" onClick={() => placeNodeAtBoundary(editor, node.id, tie.a, tie.b)}>
          Place at boundary + movement arrow
        </Button>
      </div>
    )
  }

  if (tie != null) {
    return (
      <div className="flex flex-col gap-2">
        <div className="text-xs">
          The answers split between <span className="font-semibold">{STAGE_LABELS[STAGES[tie.a]]}</span> and{' '}
          <span className="font-semibold">{STAGE_LABELS[STAGES[tie.b]]}</span> — pick the closer fit.
        </div>
        <div className="flex gap-2">
          <Button size="sm" variant="outline" onClick={() => placeNodeAtStage(editor, node.id, tie.a)}>
            {STAGE_LABELS[STAGES[tie.a]]}
          </Button>
          <Button size="sm" variant="outline" onClick={() => placeNodeAtStage(editor, node.id, tie.b)}>
            {STAGE_LABELS[STAGES[tie.b]]}
          </Button>
        </div>
      </div>
    )
  }

  return <div className="text-muted-foreground text-xs">No clear signal yet — answer a few more questions.</div>
}
