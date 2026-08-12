export const CARD_SHAPE_TYPE = 'roadmap-card'
export const FRAME_SHAPE_TYPE = 'roadmap-frame'
export const ZONE_SHAPE_TYPE = 'roadmap-zone'
export const LEGEND_SHAPE_TYPE = 'roadmap-legend'

// ---------------------------------------------------------------------------
// Map frame geometry (page space). The frame shape sits at (0, 0); everything
// below is relative to the frame origin, which makes it also absolute.
// ---------------------------------------------------------------------------

export const FRAME_WIDTH = 1800
export const FRAME_HEIGHT = 1200

export const PLOT_LEFT = 120
export const PLOT_TOP = 80
export const PLOT_RIGHT = FRAME_WIDTH - 60
export const PLOT_BOTTOM = FRAME_HEIGHT - 110

export const GRID_SIZE = 3
export const COLUMN_WIDTH = (PLOT_RIGHT - PLOT_LEFT) / GRID_SIZE
export const ROW_HEIGHT = (PLOT_BOTTOM - PLOT_TOP) / GRID_SIZE

/** Fixed origin label of the time axis; the three column labels are editable. */
export const ORIGIN_LABEL = 'Now'

export const DEFAULT_COL_LABELS: [string, string, string] = ['Immediate future', 'Near future', 'Distant future']
/** Bottom-to-top (row 0 = Real, row 2 = Visionary). */
export const DEFAULT_ROW_LABELS: [string, string, string] = ['Real', 'Realistic', 'Visionary']

// Card pills hug their label, like the Wardley node pills: width grows with the
// text up to CARD_MAX_WIDTH, then the label wraps and the pill grows downward.
export const CARD_HEIGHT = 40
export const CARD_MIN_WIDTH = 130
export const CARD_MAX_WIDTH = 300
export const CARD_H_PADDING = 12
export const CARD_LINK_BADGE_WIDTH = 24
export const CARD_FONT_SIZE = 16
export const CARD_LINE_HEIGHT = 1.1

/** Border/fill variants for categories, assigned by category creation order. */
export const CATEGORY_PALETTE = [
  { border: '#3b82f6', emoji: '🔵' },
  { border: '#f59e0b', emoji: '🟠' },
  { border: '#10b981', emoji: '🟢' },
  { border: '#8b5cf6', emoji: '🟣' },
  { border: '#f43f5e', emoji: '🔴' },
  { border: '#eab308', emoji: '🟡' },
  { border: '#92400e', emoji: '🟤' },
  { border: '#475569', emoji: '⚫' },
] as const

export function categoryVariant(index: number) {
  return CATEGORY_PALETTE[((index % CATEGORY_PALETTE.length) + CATEGORY_PALETTE.length) % CATEGORY_PALETTE.length]
}
