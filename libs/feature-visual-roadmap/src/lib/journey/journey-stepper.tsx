import { useEditor, useReadonly, useValue } from 'tldraw'
import { Button, DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '@ddd-toolbox/ui'
import { cn } from '@ddd-toolbox/util'
import { ClipboardCopyIcon, DownloadIcon, FileTextIcon, SparklesIcon, TagsIcon } from 'lucide-react'
import { $journeyStep, $labelsDialogOpen, JourneyStepId } from '../states/states'
import { getZoneBounds, JOURNEY_STEPS } from './zones-constants'
import { getUnplacedCards, panToCard } from './placement'
import { openAssistantFor } from '../panels/placement-assistant-panel'
import { copyRoadmapMarkdown, downloadRoadmapMarkdown } from '../export/deliver'

/**
 * The guided journey as a camera tour: five steps, freely navigable, never a
 * gate. Frame and Ideas are runway zones; Place, Connect, and Roadmap share
 * the frame camera and differ in hint and action buttons.
 */
export function JourneyStepper() {
  const editor = useEditor()
  const isReadonlyMode = useReadonly()
  const currentStep = useValue($journeyStep)

  const unplacedCount = useValue('unplaced count', () => getUnplacedCards(editor).length, [editor])

  const goToStep = (stepId: JourneyStepId) => {
    $journeyStep.set(stepId)
    editor.zoomToBounds(getZoneBounds(stepId), { inset: 40, animation: { duration: 500 } })
  }

  const startPlacing = () => {
    const first = getUnplacedCards(editor)[0]
    if (!first) return
    editor.select(first.id)
    panToCard(editor, first.id)
    openAssistantFor(first.id)
  }

  const currentHint = JOURNEY_STEPS.find((step) => step.id === currentStep)?.hint

  return (
    <div className="bg-background pointer-events-auto absolute top-4 left-1/2 z-[300] flex max-w-[calc(100vw-2rem)] -translate-x-1/2 flex-col rounded-lg border shadow-md">
      <div className="flex items-center gap-1 p-1">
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
            {step.id === 'roadmap' && currentStep !== 'roadmap' ? 'Skip to roadmap →' : step.title}
          </button>
        ))}

        {!isReadonlyMode && currentStep === 'frame' && (
          <Button size="sm" variant="outline" className="ml-1" onClick={() => $labelsDialogOpen.set(true)}>
            <TagsIcon />
            Edit labels
          </Button>
        )}

        {!isReadonlyMode && (currentStep === 'place' || currentStep === 'ideas') && unplacedCount > 0 && (
          <Button size="sm" className="ml-1" onClick={startPlacing}>
            <SparklesIcon />
            {unplacedCount} to place
          </Button>
        )}

        {currentStep === 'roadmap' && (
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button size="sm" variant="outline" className="ml-1">
                <FileTextIcon />
                Export markdown
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuItem onClick={() => copyRoadmapMarkdown(editor)}>
                <ClipboardCopyIcon />
                Copy to clipboard
              </DropdownMenuItem>
              <DropdownMenuItem onClick={() => downloadRoadmapMarkdown(editor)}>
                <DownloadIcon />
                Download .md
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        )}
      </div>

      {currentHint && (
        <div className="text-muted-foreground border-t px-3 py-1.5 text-center text-xs">{currentHint}</div>
      )}
    </div>
  )
}
