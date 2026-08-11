import { useEditor, useReadonly, useValue } from 'tldraw'
import { toast } from 'sonner'
import { Button } from '@ddd-toolbox/ui'
import { cn } from '@ddd-toolbox/util'
import { HammerIcon, SparklesIcon } from 'lucide-react'
import { $journeyStep, JourneyStepId } from '../states/states'
import { getZoneBounds, JOURNEY_STEPS } from './zones-constants'
import { buildTheMap } from './transplant'
import { getUnplacedNodes, panToNode } from './placement'
import { openAssistantFor } from '../panels/evolution-assistant-panel'
import { NODE_SHAPE_TYPE } from '../shapes/shapes-constants'

/**
 * The guided journey as a camera tour: six steps, freely navigable, never a
 * gate. "Skip to map" is the map step itself — one click from anywhere.
 */
export function JourneyStepper() {
  const editor = useEditor()
  const isReadonlyMode = useReadonly()
  const currentStep = useValue($journeyStep)

  const unplacedCount = useValue('unplaced count', () => getUnplacedNodes(editor).length, [editor])

  const chainHasNodes = useValue(
    'chain zone has nodes',
    () => {
      const chainBounds = getZoneBounds('chain')
      return editor
        .getCurrentPageShapes()
        .some((shape) => shape.type === NODE_SHAPE_TYPE && chainBounds.containsPoint({ x: shape.x, y: shape.y }))
    },
    [editor],
  )

  const goToStep = (stepId: JourneyStepId) => {
    $journeyStep.set(stepId)
    editor.zoomToBounds(getZoneBounds(stepId), { inset: 40, animation: { duration: 500 } })
  }

  const build = () => {
    const result = buildTheMap(editor)
    if (result.cycle) {
      toast.error('Your needs-lines form a cycle', {
        description: `${result.cycle.join(' → ')} — break the loop, then build the map again.`,
      })
      return
    }
    if (!result.ok) {
      toast.error('Nothing to build yet', {
        description: 'Add users, needs, and components first — or place components straight onto the map.',
      })
      return
    }
    $journeyStep.set('map')
    if (result.unplacedCount > 0) {
      toast.success(`${result.movedCount} components are on the map`, {
        description: `${result.unplacedCount} still need an evolution stage — work through them with the assistant.`,
      })
    }
  }

  const startPlacing = () => {
    const first = getUnplacedNodes(editor)[0]
    if (!first) return
    editor.select(first.id)
    panToNode(editor, first.id)
    openAssistantFor(first.id)
  }

  return (
    <div className="bg-background pointer-events-auto absolute top-4 left-1/2 z-[300] flex -translate-x-1/2 items-center gap-1 rounded-lg border p-1 shadow-md">
      {JOURNEY_STEPS.map((step) => (
        <button
          key={step.id}
          type="button"
          onClick={() => goToStep(step.id)}
          className={cn(
            'rounded-md px-2.5 py-1.5 text-xs font-medium whitespace-nowrap transition-colors',
            currentStep === step.id ? 'bg-primary text-primary-foreground' : 'hover:bg-muted text-muted-foreground',
          )}
        >
          {step.id === 'map' && currentStep !== 'map' ? 'Skip to map →' : step.title}
        </button>
      ))}

      {!isReadonlyMode && currentStep === 'chain' && (
        <Button size="sm" className="ml-1" onClick={build} disabled={!chainHasNodes && unplacedCount === 0}>
          <HammerIcon />
          Build the map
        </Button>
      )}

      {!isReadonlyMode && currentStep === 'map' && unplacedCount > 0 && (
        <Button size="sm" variant="outline" className="ml-1" onClick={startPlacing}>
          <SparklesIcon />
          {unplacedCount} to place
        </Button>
      )}
    </div>
  )
}
