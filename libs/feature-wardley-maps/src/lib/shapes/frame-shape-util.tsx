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
import { $highlightedStage } from '../states/states'
import {
  ATTRIBUTION_TEXT,
  FRAME_HEIGHT,
  FRAME_SHAPE_TYPE,
  FRAME_WIDTH,
  PLOT_BOTTOM,
  PLOT_LEFT,
  PLOT_RIGHT,
  PLOT_TOP,
  STAGE_LABELS,
  STAGE_WIDTH,
  STAGES,
  Stage,
  TRAY_WIDTH,
} from './shapes-constants'

export type TLWardleyFrameShape = TLBaseShape<'wardley-frame', { w: number; h: number }>

/**
 * The whole Wardley map frame as one locked shape: value-chain and evolution
 * axes, stage labels and boundaries, the unplaced parking tray, and the
 * CC BY-SA attribution. Being a real shape (not a React overlay), it is
 * included in PNG/SVG exports with no special casing.
 */
export class WardleyFrameShapeUtil extends ShapeUtil<TLWardleyFrameShape> {
  static override type = FRAME_SHAPE_TYPE

  static override props: RecordProps<TLWardleyFrameShape> = {
    w: T.number,
    h: T.number,
  }

  override getDefaultProps(): TLWardleyFrameShape['props'] {
    return { w: FRAME_WIDTH, h: FRAME_HEIGHT }
  }

  override getGeometry(shape: TLWardleyFrameShape): Geometry2d {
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

  override onTranslateStart(shape: TLWardleyFrameShape) {
    return shape
  }

  override onTranslate(shape: TLWardleyFrameShape) {
    return shape
  }

  override component(shape: TLWardleyFrameShape) {
    const isDarkMode = useValue('is dark mode', () => this.editor.user.getIsDarkMode(), [this.editor])
    const highlightedStage = useValue($highlightedStage)

    return (
      <HTMLContainer style={{ pointerEvents: 'none', width: shape.props.w, height: shape.props.h }}>
        <svg width={shape.props.w} height={shape.props.h} style={{ overflow: 'visible' }}>
          <FrameSvg isDarkMode={isDarkMode} highlightedStage={highlightedStage} />
        </svg>
      </HTMLContainer>
    )
  }

  override toSvg(_shape: TLWardleyFrameShape, ctx: SvgExportContext) {
    return <FrameSvg isDarkMode={ctx.isDarkMode} highlightedStage={null} />
  }

  override indicator(shape: TLWardleyFrameShape) {
    return <rect width={shape.props.w} height={shape.props.h} />
  }
}

export function FrameSvg({ isDarkMode, highlightedStage }: { isDarkMode: boolean; highlightedStage: Stage | null }) {
  const line = isDarkMode ? '#cfd8dc' : '#37474f'
  const muted = isDarkMode ? '#90a4ae' : '#78909c'
  const faint = isDarkMode ? 'rgba(207, 216, 220, 0.25)' : 'rgba(55, 71, 79, 0.25)'
  const hatch = isDarkMode ? 'rgba(207, 216, 220, 0.35)' : 'rgba(55, 71, 79, 0.3)'
  const highlight = isDarkMode ? 'rgba(96, 165, 250, 0.12)' : 'rgba(59, 130, 246, 0.08)'

  const fontFamily = 'Inter, ui-sans-serif, system-ui, sans-serif'

  return (
    <g>
      <defs>
        <pattern
          id="wardley-tray-hatch"
          width="12"
          height="12"
          patternTransform="rotate(45)"
          patternUnits="userSpaceOnUse"
        >
          <line x1="0" y1="0" x2="0" y2="12" stroke={hatch} strokeWidth="1" />
        </pattern>
      </defs>

      {/* stage highlight tint while a component is being dragged */}
      {highlightedStage != null && (
        <rect
          x={PLOT_LEFT + STAGES.indexOf(highlightedStage) * STAGE_WIDTH}
          y={PLOT_TOP}
          width={STAGE_WIDTH}
          height={PLOT_BOTTOM - PLOT_TOP}
          fill={highlight}
        />
      )}

      {/* unplaced parking tray */}
      <rect
        x={8}
        y={PLOT_TOP}
        width={TRAY_WIDTH - 24}
        height={PLOT_BOTTOM - PLOT_TOP}
        fill="url(#wardley-tray-hatch)"
        stroke={faint}
        strokeDasharray="6 6"
        rx={8}
      />
      <text
        x={24}
        y={(PLOT_TOP + PLOT_BOTTOM) / 2}
        fill={muted}
        fontSize={15}
        fontFamily={fontFamily}
        transform={`rotate(-90 24 ${(PLOT_TOP + PLOT_BOTTOM) / 2})`}
        textAnchor="middle"
      >
        Unplaced — evolution not yet decided
      </text>

      {/* stage boundaries */}
      {[1, 2, 3].map((index) => (
        <line
          key={index}
          x1={PLOT_LEFT + STAGE_WIDTH * index}
          y1={PLOT_TOP}
          x2={PLOT_LEFT + STAGE_WIDTH * index}
          y2={PLOT_BOTTOM}
          stroke={faint}
          strokeDasharray="4 8"
        />
      ))}

      {/* Y axis: value chain */}
      <line x1={PLOT_LEFT} y1={PLOT_TOP - 30} x2={PLOT_LEFT} y2={PLOT_BOTTOM} stroke={line} strokeWidth={2} />
      <path
        d={`M ${PLOT_LEFT - 6} ${PLOT_TOP - 22} L ${PLOT_LEFT} ${PLOT_TOP - 34} L ${PLOT_LEFT + 6} ${PLOT_TOP - 22}`}
        fill="none"
        stroke={line}
        strokeWidth={2}
      />
      <text
        x={PLOT_LEFT - 14}
        y={PLOT_TOP - 8}
        fill={muted}
        fontSize={15}
        fontStyle="italic"
        fontFamily={fontFamily}
        textAnchor="end"
      >
        visible
      </text>
      <text
        x={PLOT_LEFT - 14}
        y={PLOT_BOTTOM - 6}
        fill={muted}
        fontSize={15}
        fontStyle="italic"
        fontFamily={fontFamily}
        textAnchor="end"
      >
        invisible
      </text>
      <text
        x={PLOT_LEFT - 40}
        y={(PLOT_TOP + PLOT_BOTTOM) / 2}
        fill={line}
        fontSize={22}
        fontWeight={600}
        fontFamily={fontFamily}
        transform={`rotate(-90 ${PLOT_LEFT - 40} ${(PLOT_TOP + PLOT_BOTTOM) / 2})`}
        textAnchor="middle"
      >
        Value Chain
      </text>

      {/* X axis: evolution */}
      <line x1={PLOT_LEFT} y1={PLOT_BOTTOM} x2={PLOT_RIGHT + 30} y2={PLOT_BOTTOM} stroke={line} strokeWidth={2} />
      <path
        d={`M ${PLOT_RIGHT + 22} ${PLOT_BOTTOM - 6} L ${PLOT_RIGHT + 34} ${PLOT_BOTTOM} L ${PLOT_RIGHT + 22} ${PLOT_BOTTOM + 6}`}
        fill="none"
        stroke={line}
        strokeWidth={2}
      />
      {STAGES.map((stage, index) => (
        <text
          key={stage}
          x={PLOT_LEFT + STAGE_WIDTH * (index + 0.5)}
          y={PLOT_BOTTOM + 34}
          fill={line}
          fontSize={20}
          fontWeight={600}
          fontFamily={fontFamily}
          textAnchor="middle"
        >
          {STAGE_LABELS[stage]}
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
        Evolution
      </text>

      {/* CC BY-SA attribution — part of the frame so it rides into every export */}
      <text x={PLOT_RIGHT} y={FRAME_HEIGHT - 14} fill={muted} fontSize={12} fontFamily={fontFamily} textAnchor="end">
        {ATTRIBUTION_TEXT}
      </text>
    </g>
  )
}
