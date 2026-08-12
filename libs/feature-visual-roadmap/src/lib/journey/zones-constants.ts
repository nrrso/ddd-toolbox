import { Box } from 'tldraw'
import { FRAME_HEIGHT, FRAME_WIDTH } from '../shapes/shapes-constants'
import { JourneyStepId } from '../states/states'

export const ZONE_WIDTH = 1000
export const ZONE_GAP = 120

export interface JourneyStep {
  id: JourneyStepId
  title: string
  hint: string
}

/**
 * The five steps of the visual-roadmap journey (after Zsolt Viczián's
 * technique). Frame and Ideas are runway zones left of the map frame; Place,
 * Connect, and Roadmap share the frame camera and differ in hint and
 * affordances.
 */
export const JOURNEY_STEPS: JourneyStep[] = [
  {
    id: 'frame',
    title: '1. Frame',
    hint: 'What is this a roadmap of, and who is it for? Write it on the notes — and rename the time columns if quarters fit better.',
  },
  {
    id: 'ideas',
    title: '2. Ideas',
    hint: 'One card per idea. Don’t judge, don’t sort — review your issue log and dump everything. Paste a URL onto a card to link it.',
  },
  {
    id: 'place',
    title: '3. Place',
    hint: 'Move each idea onto the grid. The assistant asks three quick questions and suggests a cell — dragging always wins.',
  },
  {
    id: 'connect',
    title: '4. Connect',
    hint: 'Draw needs-arrows between dependent ideas and group them with categories — the legend draws itself.',
  },
  {
    id: 'roadmap',
    title: '5. Roadmap',
    hint: 'Step back: can a stranger see what happens now vs later? Export the roadmap as markdown to share it.',
  },
]

const RUNWAY_STEPS: JourneyStepId[] = ['frame', 'ideas']

/** Page-space bounds of a journey step's camera target. */
export function getZoneBounds(stepId: JourneyStepId): Box {
  const runwayIndex = RUNWAY_STEPS.indexOf(stepId)
  if (runwayIndex === -1) {
    // place, connect, and roadmap all look at the map frame
    return new Box(0, 0, FRAME_WIDTH, FRAME_HEIGHT)
  }
  const offsetFromMap = RUNWAY_STEPS.length - runwayIndex
  return new Box(-offsetFromMap * (ZONE_WIDTH + ZONE_GAP), 0, ZONE_WIDTH, FRAME_HEIGHT)
}
