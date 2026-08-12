import { atom } from 'tldraw'
import { Cell } from '../cells'

/** Cell currently under a dragged card, tinted on the frame. */
export const $highlightedCell = atom<Cell | null>('roadmap highlighted cell', null)

/** Shape id the placement assistant panel is open for (null = closed). */
export const $assistantShapeId = atom<string | null>('roadmap assistant shape', null)

/** Whether the axis-labels dialog is open. */
export const $labelsDialogOpen = atom<boolean>('roadmap labels dialog', false)

export type JourneyStepId = 'frame' | 'ideas' | 'place' | 'connect' | 'roadmap'

/** Current step of the guided journey (a camera position, never a gate). */
export const $journeyStep = atom<JourneyStepId>('roadmap journey step', 'roadmap')
