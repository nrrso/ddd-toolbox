import {
  Geometry2d,
  HTMLContainer,
  RecordProps,
  Rectangle2d,
  ShapeUtil,
  SvgExportContext,
  T,
  TLBaseShape,
  useValue,
} from 'tldraw'
import { boundsForCell, Cell, CellIndex } from '../cells'
import { $highlightedCell, $labelsDialogOpen } from '../states/states'
import {
  COLUMN_WIDTH,
  DEFAULT_COL_LABELS,
  DEFAULT_ROW_LABELS,
  FRAME_HEIGHT,
  FRAME_SHAPE_TYPE,
  FRAME_WIDTH,
  ORIGIN_LABEL,
  PLOT_BOTTOM,
  PLOT_LEFT,
  PLOT_RIGHT,
  PLOT_TOP,
  ROW_HEIGHT,
} from './shapes-constants'

export type TLRoadmapFrameShape = TLBaseShape<
  'roadmap-frame',
  {
    w: number
    h: number
    colLabels: string[]
    rowLabels: string[]
  }
>

/**
 * The whole roadmap frame as one locked shape: Time and Reality axes, dashed
 * 3×3 gridlines, and the (editable) column/row labels. Being a real shape
 * (not a React overlay), it is included in PNG/SVG exports with no special
 * casing. The label areas are clickable and open the labels dialog.
 */
export class RoadmapFrameShapeUtil extends ShapeUtil<TLRoadmapFrameShape> {
  static override type = FRAME_SHAPE_TYPE

  static override props: RecordProps<TLRoadmapFrameShape> = {
    w: T.number,
    h: T.number,
    colLabels: T.arrayOf(T.string),
    rowLabels: T.arrayOf(T.string),
  }

  override getDefaultProps(): TLRoadmapFrameShape['props'] {
    return { w: FRAME_WIDTH, h: FRAME_HEIGHT, colLabels: [...DEFAULT_COL_LABELS], rowLabels: [...DEFAULT_ROW_LABELS] }
  }

  override getGeometry(shape: TLRoadmapFrameShape): Geometry2d {
    return new Rectangle2d({ width: shape.props.w, height: shape.props.h, isFilled: false, isLabel: false })
  }

  override canResize(): boolean {
    return false
  }

  override canEdit(): boolean {
    return false
  }

  override canBind(): boolean {
    return false
  }

  override hideRotateHandle(): boolean {
    return true
  }

  override hideSelectionBoundsFg(): boolean {
    return true
  }

  override onTranslateStart(shape: TLRoadmapFrameShape) {
    return shape
  }

  override onTranslate(shape: TLRoadmapFrameShape) {
    return shape
  }

  override component(shape: TLRoadmapFrameShape) {
    const isDarkMode = useValue('is dark mode', () => this.editor.user.getIsDarkMode(), [this.editor])
    const isReadonly = useValue('is readonly', () => this.editor.getIsReadonly(), [this.editor])
    const highlightedCell = useValue($highlightedCell)

    return (
      <HTMLContainer style={{ pointerEvents: 'none', width: shape.props.w, height: shape.props.h }}>
        <svg width={shape.props.w} height={shape.props.h} style={{ overflow: 'visible' }}>
          <FrameSvg shape={shape} isDarkMode={isDarkMode} highlightedCell={highlightedCell} />
        </svg>
        {/* Clickable label strips: plain DOM on top of the locked shape, so
            clicking an axis label opens the labels dialog. */}
        {!isReadonly && (
          <>
            <button
              type="button"
              title="Edit the time-column labels"
              onPointerDown={(event) => event.stopPropagation()}
              onClick={() => $labelsDialogOpen.set(true)}
              style={{
                position: 'absolute',
                left: PLOT_LEFT,
                top: PLOT_BOTTOM + 8,
                width: PLOT_RIGHT - PLOT_LEFT,
                height: 48,
                pointerEvents: 'all',
                cursor: 'pointer',
                background: 'transparent',
                border: 'none',
              }}
            />
            <button
              type="button"
              title="Edit the reality-row labels"
              onPointerDown={(event) => event.stopPropagation()}
              onClick={() => $labelsDialogOpen.set(true)}
              style={{
                position: 'absolute',
                left: PLOT_LEFT - 64,
                top: PLOT_TOP,
                width: 56,
                height: PLOT_BOTTOM - PLOT_TOP,
                pointerEvents: 'all',
                cursor: 'pointer',
                background: 'transparent',
                border: 'none',
              }}
            />
          </>
        )}
      </HTMLContainer>
    )
  }

  override toSvg(shape: TLRoadmapFrameShape, ctx: SvgExportContext) {
    return <FrameSvg shape={shape} isDarkMode={ctx.isDarkMode} highlightedCell={null} />
  }

  override indicator(shape: TLRoadmapFrameShape) {
    return <rect width={shape.props.w} height={shape.props.h} />
  }
}

export function frameLabel(labels: string[], index: number, fallbacks: readonly string[]): string {
  const label = labels[index]?.trim()
  return label ? label : fallbacks[index]
}

export function FrameSvg({
  shape,
  isDarkMode,
  highlightedCell,
}: {
  shape: TLRoadmapFrameShape
  isDarkMode: boolean
  highlightedCell: Cell | null
}) {
  const line = isDarkMode ? '#cfd8dc' : '#37474f'
  const faint = isDarkMode ? 'rgba(207, 216, 220, 0.25)' : 'rgba(55, 71, 79, 0.25)'
  const highlight = isDarkMode ? 'rgba(96, 165, 250, 0.12)' : 'rgba(59, 130, 246, 0.08)'

  const fontFamily = 'Inter, ui-sans-serif, system-ui, sans-serif'

  const highlightBounds =
    highlightedCell != null ? boundsForCell(highlightedCell.col as CellIndex, highlightedCell.row as CellIndex) : null

  return (
    <g>
      {/* cell highlight tint while a card is being dragged */}
      {highlightBounds != null && (
        <rect
          x={highlightBounds.x}
          y={highlightBounds.y}
          width={highlightBounds.width}
          height={highlightBounds.height}
          fill={highlight}
        />
      )}

      {/* dashed 3×3 gridlines */}
      {[1, 2].map((index) => (
        <line
          key={`v${index}`}
          x1={PLOT_LEFT + COLUMN_WIDTH * index}
          y1={PLOT_TOP}
          x2={PLOT_LEFT + COLUMN_WIDTH * index}
          y2={PLOT_BOTTOM}
          stroke={faint}
          strokeDasharray="4 8"
        />
      ))}
      {[1, 2].map((index) => (
        <line
          key={`h${index}`}
          x1={PLOT_LEFT}
          y1={PLOT_BOTTOM - ROW_HEIGHT * index}
          x2={PLOT_RIGHT}
          y2={PLOT_BOTTOM - ROW_HEIGHT * index}
          stroke={faint}
          strokeDasharray="4 8"
        />
      ))}

      {/* Y axis: reality */}
      <line x1={PLOT_LEFT} y1={PLOT_TOP - 30} x2={PLOT_LEFT} y2={PLOT_BOTTOM} stroke={line} strokeWidth={2} />
      <path
        d={`M ${PLOT_LEFT - 6} ${PLOT_TOP - 22} L ${PLOT_LEFT} ${PLOT_TOP - 34} L ${PLOT_LEFT + 6} ${PLOT_TOP - 22}`}
        fill="none"
        stroke={line}
        strokeWidth={2}
      />
      <text
        x={PLOT_LEFT}
        y={PLOT_TOP - 44}
        fill={line}
        fontSize={22}
        fontWeight={700}
        fontFamily={fontFamily}
        textAnchor="start"
      >
        Reality
      </text>
      {[0, 1, 2].map((row) => (
        <text
          key={`row${row}`}
          x={PLOT_LEFT - 28}
          y={PLOT_BOTTOM - ROW_HEIGHT * (row + 0.5)}
          fill={line}
          fontSize={20}
          fontWeight={600}
          fontFamily={fontFamily}
          transform={`rotate(-90 ${PLOT_LEFT - 28} ${PLOT_BOTTOM - ROW_HEIGHT * (row + 0.5)})`}
          textAnchor="middle"
        >
          {frameLabel(shape.props.rowLabels, row, DEFAULT_ROW_LABELS)}
        </text>
      ))}

      {/* X axis: time */}
      <line x1={PLOT_LEFT} y1={PLOT_BOTTOM} x2={PLOT_RIGHT + 30} y2={PLOT_BOTTOM} stroke={line} strokeWidth={2} />
      <path
        d={`M ${PLOT_RIGHT + 22} ${PLOT_BOTTOM - 6} L ${PLOT_RIGHT + 34} ${PLOT_BOTTOM} L ${PLOT_RIGHT + 22} ${PLOT_BOTTOM + 6}`}
        fill="none"
        stroke={line}
        strokeWidth={2}
      />
      <text
        x={PLOT_LEFT - 8}
        y={PLOT_BOTTOM + 34}
        fill={line}
        fontSize={20}
        fontWeight={600}
        fontFamily={fontFamily}
        textAnchor="start"
      >
        {ORIGIN_LABEL}
      </text>
      {[0, 1, 2].map((col) => (
        <text
          key={`col${col}`}
          x={PLOT_LEFT + COLUMN_WIDTH * (col + 0.5)}
          y={PLOT_BOTTOM + 34}
          fill={line}
          fontSize={20}
          fontWeight={600}
          fontFamily={fontFamily}
          textAnchor="middle"
        >
          {frameLabel(shape.props.colLabels, col, DEFAULT_COL_LABELS)}
        </text>
      ))}
      <text
        x={PLOT_RIGHT + 34}
        y={PLOT_BOTTOM + 62}
        fill={line}
        fontSize={22}
        fontWeight={700}
        fontFamily={fontFamily}
        textAnchor="end"
      >
        Time
      </text>
    </g>
  )
}
