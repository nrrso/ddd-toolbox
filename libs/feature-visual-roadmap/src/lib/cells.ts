import {
  COLUMN_WIDTH,
  GRID_SIZE,
  PLOT_BOTTOM,
  PLOT_LEFT,
  PLOT_RIGHT,
  PLOT_TOP,
  ROW_HEIGHT,
} from './shapes/shapes-constants'

/**
 * A cell of the 3×3 matrix. Columns run left→right in time (0 = the Now /
 * first column). Rows run bottom→top in reality (0 = Real, 2 = Visionary) —
 * note that page-space Y grows downward, so row 0 is the bottom band.
 */
export interface Cell {
  col: 0 | 1 | 2
  row: 0 | 1 | 2
}

export type CellIndex = 0 | 1 | 2

/**
 * Assistant answers, persisted on the card. Each is an option index or -1 for
 * unanswered: formed 0=Real 1=Realistic 2=Visionary; blocked 0=no 1=yes;
 * timing 0..2 = time column.
 */
export interface PlacementAnswers {
  formed: number
  blocked: number
  timing: number
}

export const UNANSWERED = -1
export const EMPTY_ANSWERS: PlacementAnswers = { formed: UNANSWERED, blocked: UNANSWERED, timing: UNANSWERED }

function clampIndex(value: number): CellIndex {
  return Math.min(Math.max(value, 0), GRID_SIZE - 1) as CellIndex
}

/** Cell under a page-space point, or null when outside the plot area. */
export function cellForPoint(pageX: number, pageY: number): Cell | null {
  if (pageX < PLOT_LEFT || pageX > PLOT_RIGHT || pageY < PLOT_TOP || pageY > PLOT_BOTTOM) return null
  const col = clampIndex(Math.floor((pageX - PLOT_LEFT) / COLUMN_WIDTH))
  const row = clampIndex(Math.floor((PLOT_BOTTOM - pageY) / ROW_HEIGHT))
  return { col, row }
}

export function boundsForCell(col: CellIndex, row: CellIndex) {
  return {
    x: PLOT_LEFT + col * COLUMN_WIDTH,
    y: PLOT_BOTTOM - (row + 1) * ROW_HEIGHT,
    width: COLUMN_WIDTH,
    height: ROW_HEIGHT,
  }
}

export function centerForCell(col: CellIndex, row: CellIndex): { x: number; y: number } {
  const bounds = boundsForCell(col, row)
  return { x: bounds.x + bounds.width / 2, y: bounds.y + bounds.height / 2 }
}

export interface CellSuggestion {
  cell: Cell
  /** Plain-language notes for adjustments the rules made to the raw answers. */
  adjustments: string[]
  /** How many of the three questions were answered. */
  answered: number
}

/**
 * Turns the assistant answers into a suggested cell. Unanswered questions fall
 * back to the middle of their axis (Realistic / the second column) — clearly a
 * default, reported via `answered`. The external-blockage rule shifts one time
 * column later AND caps reality at Realistic: a "Real" answer is demoted (known
 * work you cannot start is not yet real), while Visionary stays Visionary.
 */
export function suggestCell(answers: PlacementAnswers): CellSuggestion {
  const adjustments: string[] = []
  let answered = 0

  let row: CellIndex = 1
  if (answers.formed >= 0 && answers.formed <= 2) {
    row = answers.formed as CellIndex
    answered += 1
  }

  let col: CellIndex = 1
  if (answers.timing >= 0 && answers.timing <= 2) {
    col = answers.timing as CellIndex
    answered += 1
  }

  const blocked = answers.blocked === 1
  if (answers.blocked === 0 || answers.blocked === 1) {
    answered += 1
  }

  if (blocked) {
    const shiftedCol = clampIndex(col + 1)
    if (shiftedCol !== col) {
      adjustments.push('shifted one column later — something outside your control blocks it')
      col = shiftedCol
    } else {
      adjustments.push('already in the last column — the external blocker cannot push it further out')
    }
    if (row === 0) {
      adjustments.push('capped at Realistic — known work you cannot start yet is not "real" work')
      row = 1
    }
  }

  return { cell: { col, row }, adjustments, answered }
}

/**
 * The roadmap's natural shape is diagonal: a big unknown cannot start now.
 * Checked on the RAW answers (before the blocked rule), so the challenge fires
 * on what the user actually claimed.
 */
export function isIncoherent(answers: PlacementAnswers): boolean {
  return answers.formed === 2 && answers.timing === 0
}
