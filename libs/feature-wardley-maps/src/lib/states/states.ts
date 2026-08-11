import { atom } from 'tldraw'
import { Stage } from '../shapes/shapes-constants'

/** Evolution stage currently under a dragged component, tinted on the frame. */
export const $highlightedStage = atom<Stage | null>('wardley highlighted stage', null)

/** Shape id the evolution assistant panel is open for (null = closed). */
export const $assistantShapeId = atom<string | null>('wardley assistant shape', null)

export type JourneyStepId = 'purpose' | 'scope' | 'users' | 'needs' | 'chain' | 'map'

/** Current step of the guided journey (a camera position, never a gate). */
export const $journeyStep = atom<JourneyStepId>('wardley journey step', 'map')
