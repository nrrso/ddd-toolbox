export const STAGES = ['genesis', 'custom', 'product', 'commodity'] as const
export type Stage = (typeof STAGES)[number]

export const STAGE_LABELS: Record<Stage, string> = {
  genesis: 'Genesis',
  custom: 'Custom Built',
  product: 'Product (+rental)',
  commodity: 'Commodity (+utility)',
}

// ---------------------------------------------------------------------------
// Map frame geometry (page space). The frame shape sits at (0, 0); everything
// below is relative to the frame origin, which makes it also absolute.
// ---------------------------------------------------------------------------

export const FRAME_WIDTH = 1800
export const FRAME_HEIGHT = 1150

/** Hatched parking strip for components whose evolution is not yet decided. */
export const TRAY_WIDTH = 170

export const PLOT_LEFT = TRAY_WIDTH
export const PLOT_TOP = 70
export const PLOT_RIGHT = FRAME_WIDTH - 30
export const PLOT_BOTTOM = FRAME_HEIGHT - 90

export const STAGE_WIDTH = (PLOT_RIGHT - PLOT_LEFT) / STAGES.length

export const NODE_WIDTH = 176
export const NODE_HEIGHT = 36

export const ATTRIBUTION_TEXT = 'Wardley Mapping by Simon Wardley · Canvas by Ben Mosior — CC BY-SA 4.0'

export function stageIndexAtX(pageX: number): number | null {
  if (pageX < PLOT_LEFT || pageX > PLOT_RIGHT) return null
  const index = Math.floor((pageX - PLOT_LEFT) / STAGE_WIDTH)
  return Math.min(index, STAGES.length - 1)
}

/** Stage under a page-space point, or null when outside the plot area. */
export function stageAtPagePoint(pageX: number, pageY: number): Stage | null {
  if (pageY < PLOT_TOP || pageY > PLOT_BOTTOM) return null
  const index = stageIndexAtX(pageX)
  return index == null ? null : STAGES[index]
}

export function stageCenterX(stage: Stage): number {
  return PLOT_LEFT + STAGE_WIDTH * (STAGES.indexOf(stage) + 0.5)
}

/** X of the boundary between two adjacent stages (for "mid-transition" placement). */
export function stageBoundaryX(earlier: Stage, later: Stage): number {
  const rightIndex = Math.max(STAGES.indexOf(earlier), STAGES.indexOf(later))
  return PLOT_LEFT + STAGE_WIDTH * rightIndex
}

export const TRAY_CENTER_X = TRAY_WIDTH / 2

export const NODE_SHAPE_TYPE = 'wardley-node'
export const FRAME_SHAPE_TYPE = 'wardley-frame'
export const ZONE_SHAPE_TYPE = 'wardley-zone'
