import { ToolBar as SharedToolBar } from '@ddd-toolbox/shared-canvas'
import { Button, Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@ddd-toolbox/ui'
import { cn } from '@ddd-toolbox/util'
import { PlayIcon, SquareIcon, StepBackIcon, StepForwardIcon } from 'lucide-react'
import { ReactElement } from 'react'
import { useEditor, useValue } from 'tldraw'
import { useFlowPlay } from './states/use-flow-play'
import { getMessageArrows } from './shapes/message-arrows'

function FlowPlaybackTools() {
  const { isPlaying, currentStep, stepsCount, stepBackward, stepForward, play, stop } = useFlowPlay()

  if (isPlaying) {
    return (
      <>
        <FlowButton Icon={<StepBackIcon />} onClick={stepBackward} />
        <FlowButton Icon={<StepForwardIcon />} onClick={stepForward} />
        <FlowButton Icon={<SquareIcon />} onClick={stop} />
        <div className="text-foreground w-16 text-center text-lg">
          {currentStep} / {stepsCount}
        </div>
      </>
    )
  }

  return <FlowButton Icon={<PlayIcon />} onClick={play} />
}

function FlowButton({ Icon, onClick }: { Icon: ReactElement; onClick: () => void }) {
  return (
    <Button variant="ghost" size="icon" className="text-foreground [&_svg]:size-6" onClick={onClick}>
      {Icon}
    </Button>
  )
}

function MessageCountChip() {
  const editor = useEditor()
  const messageCount = useValue('message count', () => getMessageArrows(editor).length, [editor])

  if (messageCount === 0) return null

  return (
    <TooltipProvider>
      <Tooltip delayDuration={300}>
        <TooltipTrigger asChild>
          <div
            className={cn(
              'flex items-center self-center px-2 text-sm tabular-nums',
              messageCount > 9 ? 'text-amber-500' : 'text-muted-foreground',
            )}
          >
            {messageCount} msgs
          </div>
        </TooltipTrigger>
        <TooltipContent>
          <p>Guideline: 5–9 messages per diagram — consider splitting the scenario.</p>
        </TooltipContent>
      </Tooltip>
    </TooltipProvider>
  )
}

export function ToolBar() {
  return <SharedToolBar additionalTools={[<FlowPlaybackTools />, <MessageCountChip />]} hiddenTools={['arrow']} />
}
