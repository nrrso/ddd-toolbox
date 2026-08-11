import { Box } from 'tldraw'
import { FRAME_HEIGHT, FRAME_WIDTH } from '../shapes/shapes-constants'
import { JourneyStepId } from '../states/states'

export const ZONE_WIDTH = 900
export const ZONE_GAP = 120

export interface JourneyStep {
  id: JourneyStepId
  title: string
  hint: string
}

/**
 * The six steps of Ben Mosior's Wardley Mapping Canvas. The first five are
 * "runway" zones laid out left of the map frame; the map itself is step six.
 */
export const JOURNEY_STEPS: JourneyStep[] = [
  {
    id: 'purpose',
    title: '1. Purpose',
    hint: 'Why does this organization or project exist? Write it on a note.',
  },
  {
    id: 'scope',
    title: '2. Scope',
    hint: 'What are you mapping? What does it include — and explicitly not include?',
  },
  {
    id: 'users',
    title: '3. Users',
    hint: 'Who uses or interacts with the thing you are mapping? Place a User for each.',
  },
  {
    id: 'needs',
    title: '4. User Needs',
    hint: 'What does each user need from you? Place Needs and connect each User to its Needs.',
  },
  {
    id: 'chain',
    title: '5. Value Chain',
    hint: 'What components fulfill those needs? Arrange top-down by dependence and connect with needs-lines, then press "Build the map".',
  },
  {
    id: 'map',
    title: '6. Map',
    hint: 'Place each component on the evolution axis — the assistant can help.',
  },
]

const RUNWAY_STEPS = JOURNEY_STEPS.filter((step) => step.id !== 'map')

/** Page-space bounds of a journey zone (the map step maps to the frame bounds). */
export function getZoneBounds(stepId: JourneyStepId): Box {
  if (stepId === 'map') {
    return new Box(0, 0, FRAME_WIDTH, FRAME_HEIGHT)
  }
  const index = RUNWAY_STEPS.findIndex((step) => step.id === stepId)
  const offsetFromMap = RUNWAY_STEPS.length - index
  return new Box(-offsetFromMap * (ZONE_WIDTH + ZONE_GAP), 0, ZONE_WIDTH, FRAME_HEIGHT)
}
