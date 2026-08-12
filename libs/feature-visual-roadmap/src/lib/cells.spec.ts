import { boundsForCell, cellForPoint, centerForCell, isIncoherent, suggestCell, UNANSWERED } from './cells'
import { PLOT_BOTTOM, PLOT_LEFT, PLOT_RIGHT, PLOT_TOP } from './shapes/shapes-constants'

describe('cellForPoint', () => {
  it('maps the bottom-left plot corner to the first column, Real row', () => {
    expect(cellForPoint(PLOT_LEFT + 1, PLOT_BOTTOM - 1)).toEqual({ col: 0, row: 0 })
  })

  it('maps the top-right plot corner to the last column, Visionary row', () => {
    expect(cellForPoint(PLOT_RIGHT - 1, PLOT_TOP + 1)).toEqual({ col: 2, row: 2 })
  })

  it('returns null outside the plot area', () => {
    expect(cellForPoint(PLOT_LEFT - 10, PLOT_BOTTOM - 10)).toBeNull()
    expect(cellForPoint(PLOT_LEFT + 10, PLOT_BOTTOM + 10)).toBeNull()
  })

  it('round-trips through centerForCell', () => {
    for (const col of [0, 1, 2] as const) {
      for (const row of [0, 1, 2] as const) {
        const center = centerForCell(col, row)
        expect(cellForPoint(center.x, center.y)).toEqual({ col, row })
      }
    }
  })
})

describe('boundsForCell', () => {
  it('stacks rows bottom-up (row 0 is the bottom band)', () => {
    expect(boundsForCell(0, 0).y).toBeGreaterThan(boundsForCell(0, 2).y)
    expect(boundsForCell(0, 0).y + boundsForCell(0, 0).height).toBe(PLOT_BOTTOM)
  })
})

describe('suggestCell', () => {
  it('maps full unblocked answers straight to their cell', () => {
    const result = suggestCell({ formed: 1, blocked: 0, timing: 1 })
    expect(result.cell).toEqual({ col: 1, row: 1 })
    expect(result.adjustments).toEqual([])
    expect(result.answered).toBe(3)
  })

  it('defaults unanswered questions to the middle cell', () => {
    const result = suggestCell({ formed: 0, blocked: UNANSWERED, timing: UNANSWERED })
    expect(result.cell).toEqual({ col: 1, row: 0 })
    expect(result.answered).toBe(1)
  })

  it('shifts one column later and demotes Real to Realistic when blocked', () => {
    const result = suggestCell({ formed: 0, blocked: 1, timing: 0 })
    expect(result.cell).toEqual({ col: 1, row: 1 })
    expect(result.adjustments).toHaveLength(2)
  })

  it('keeps Visionary as Visionary when blocked', () => {
    const result = suggestCell({ formed: 2, blocked: 1, timing: 1 })
    expect(result.cell).toEqual({ col: 2, row: 2 })
  })

  it('leaves Realistic untouched by the reality cap', () => {
    const result = suggestCell({ formed: 1, blocked: 1, timing: 0 })
    expect(result.cell).toEqual({ col: 1, row: 1 })
    expect(result.adjustments).toHaveLength(1)
  })

  it('clamps the blocked shift at the last column and says so', () => {
    const result = suggestCell({ formed: 1, blocked: 1, timing: 2 })
    expect(result.cell).toEqual({ col: 2, row: 1 })
    expect(result.adjustments.some((note) => note.includes('last column'))).toBe(true)
  })

  it('answers of "not blocked" count as answered without adjustments', () => {
    const result = suggestCell({ formed: UNANSWERED, blocked: 0, timing: UNANSWERED })
    expect(result.cell).toEqual({ col: 1, row: 1 })
    expect(result.answered).toBe(1)
    expect(result.adjustments).toEqual([])
  })
})

describe('isIncoherent', () => {
  it('flags visionary + first column', () => {
    expect(isIncoherent({ formed: 2, blocked: UNANSWERED, timing: 0 })).toBe(true)
  })

  it('does not flag visionary + later columns or concrete + now', () => {
    expect(isIncoherent({ formed: 2, blocked: UNANSWERED, timing: 1 })).toBe(false)
    expect(isIncoherent({ formed: 0, blocked: UNANSWERED, timing: 0 })).toBe(false)
    expect(isIncoherent({ formed: UNANSWERED, blocked: UNANSWERED, timing: 0 })).toBe(false)
  })
})
