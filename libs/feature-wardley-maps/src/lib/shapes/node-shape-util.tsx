import {
  createComputedCache,
  DefaultColorStyle,
  DefaultFontFaces,
  Editor,
  FONT_FAMILIES,
  Geometry2d,
  HTMLContainer,
  PlainTextLabel,
  RecordProps,
  Rectangle2d,
  ShapeUtil,
  T,
  TEXT_PROPS,
  TLBaseShape,
  TLDefaultColorStyle,
  useDefaultColorTheme,
} from 'tldraw'
import { cn } from '@ddd-toolbox/util'
import { $highlightedStage } from '../states/states'
import {
  NODE_FONT_SIZE,
  NODE_GLYPH_AREA_WIDTH,
  NODE_GLYPH_CENTER_X,
  NODE_HEIGHT,
  NODE_LINE_HEIGHT,
  NODE_MAX_WIDTH,
  NODE_MIN_WIDTH,
  NODE_SHAPE_TYPE,
  NODE_TEXT_RIGHT_PADDING,
  Stage,
  stageAtPagePoint,
} from './shapes-constants'

export type WardleyNodeKind = 'user' | 'need' | 'component'

export type TLWardleyNodeShape = TLBaseShape<
  'wardley-node',
  {
    text: string
    color: TLDefaultColorStyle
    kind: WardleyNodeKind
    /** Evolution stage; '' = not yet decided */
    stage: Stage | ''
    /** False while the component still sits in the unplaced tray */
    placed: boolean
    /** Evolution-assistant answers, one per cheat-sheet dimension; -1 = unanswered */
    answers: number[]
  }
>

export const UNANSWERED = -1
export const ASSISTANT_QUESTION_COUNT = 5
export const EMPTY_ANSWERS: number[] = Array(ASSISTANT_QUESTION_COUNT).fill(UNANSWERED)

const MIN_TEXT_WIDTH = NODE_MIN_WIDTH - NODE_GLYPH_AREA_WIDTH - NODE_TEXT_RIGHT_PADDING
const MAX_TEXT_WIDTH = NODE_MAX_WIDTH - NODE_GLYPH_AREA_WIDTH - NODE_TEXT_RIGHT_PADDING
/** Breathing room above+below the label; keeps a single-line pill at NODE_HEIGHT. */
const VERTICAL_PADDING = NODE_HEIGHT - Math.ceil(NODE_FONT_SIZE * NODE_LINE_HEIGHT)

interface NodeSize {
  width: number
  height: number
  textWidth: number
}

const DEFAULT_NODE_SIZE: NodeSize = { width: NODE_MIN_WIDTH, height: NODE_HEIGHT, textWidth: MIN_TEXT_WIDTH }

function measureNodeSize(editor: Editor, text: string): NodeSize {
  const measured = editor.textMeasure.measureText(text || ' ', {
    ...TEXT_PROPS,
    fontFamily: FONT_FAMILIES.draw,
    fontSize: NODE_FONT_SIZE,
    lineHeight: NODE_LINE_HEIGHT,
    maxWidth: MAX_TEXT_WIDTH,
  })
  // +1 because measurement floors fractional widths — without it the rendered
  // label can wrap one word earlier than the measured one did
  const textWidth = Math.min(Math.max(Math.ceil(measured.w) + 1, MIN_TEXT_WIDTH), MAX_TEXT_WIDTH)
  const textHeight = Math.max(Math.ceil(measured.h), Math.ceil(NODE_FONT_SIZE * NODE_LINE_HEIGHT))
  return {
    width: NODE_GLYPH_AREA_WIDTH + textWidth + NODE_TEXT_RIGHT_PADDING,
    height: Math.max(NODE_HEIGHT, textHeight + VERTICAL_PADDING),
    textWidth,
  }
}

const nodeSizeCache = createComputedCache(
  'wardley node size',
  (editor: Editor, shape: TLWardleyNodeShape) => {
    // re-measure once the draw font finishes loading
    editor.fonts.trackFontsForShape(shape)
    return measureNodeSize(editor, shape.props.text)
  },
  { areRecordsEqual: (a, b) => a.props === b.props },
)

/**
 * Users, user needs, and components are all the same shape (Wardley: "components
 * and needs are the same thing") — a small circle with a label, distinguished
 * by `kind`. Components track their evolution stage and assistant answers.
 */
export class WardleyNodeShapeUtil extends ShapeUtil<TLWardleyNodeShape> {
  static override type = NODE_SHAPE_TYPE

  static override props: RecordProps<TLWardleyNodeShape> = {
    text: T.string,
    color: DefaultColorStyle,
    kind: T.literalEnum('user', 'need', 'component'),
    stage: T.literalEnum('genesis', 'custom', 'product', 'commodity', ''),
    placed: T.boolean,
    answers: T.arrayOf(T.number),
  }

  override getDefaultProps(): TLWardleyNodeShape['props'] {
    return { text: '', color: 'black', kind: 'component', stage: '', placed: false, answers: [...EMPTY_ANSWERS] }
  }

  getNodeSize(shape: TLWardleyNodeShape): NodeSize {
    return nodeSizeCache.get(this.editor, shape.id) ?? DEFAULT_NODE_SIZE
  }

  /** The glyph circle is the node's semantic point on the map (page space). */
  glyphPageCenter(shape: TLWardleyNodeShape): { x: number; y: number } {
    return { x: shape.x + NODE_GLYPH_CENTER_X, y: shape.y + this.getNodeSize(shape).height / 2 }
  }

  override getGeometry(shape: TLWardleyNodeShape): Geometry2d {
    const { width, height } = this.getNodeSize(shape)
    return new Rectangle2d({ width, height, isFilled: true, isLabel: false })
  }

  override getFontFaces() {
    return [DefaultFontFaces.tldraw_draw.normal.normal]
  }

  override hideSelectionBoundsFg(): boolean {
    return true
  }

  override getText(shape: TLWardleyNodeShape) {
    return shape.props.text
  }

  override canResize(): boolean {
    return false
  }

  override canEdit(): boolean {
    return true
  }

  override onTranslate(_initial: TLWardleyNodeShape, current: TLWardleyNodeShape) {
    if (current.props.kind === 'user') return
    const glyph = this.glyphPageCenter(current)
    $highlightedStage.set(stageAtPagePoint(glyph.x, glyph.y))
  }

  override onTranslateEnd(_initial: TLWardleyNodeShape, current: TLWardleyNodeShape) {
    $highlightedStage.set(null)

    if (current.props.kind === 'user') return

    const glyph = this.glyphPageCenter(current)
    const stage = stageAtPagePoint(glyph.x, glyph.y)
    if (stage != null && (stage !== current.props.stage || !current.props.placed)) {
      // Dropping a component on the map is an evolution claim: record the stage
      // and clear the unplaced flag.
      this.editor.updateShape<TLWardleyNodeShape>({
        id: current.id,
        type: current.type,
        props: { stage, placed: true },
      })
    }
  }

  override component(shape: TLWardleyNodeShape) {
    const theme = useDefaultColorTheme()
    const isSelected = this.editor.getOnlySelectedShapeId() === shape.id

    const color = theme[shape.props.color].fill
    const isUnplaced = shape.props.kind !== 'user' && !shape.props.placed && shape.props.stage === ''
    const { width, height, textWidth } = this.getNodeSize(shape)

    return (
      <HTMLContainer
        className={cn('flex items-center', isUnplaced && 'wardley-unplaced')}
        style={{
          pointerEvents: 'all',
          width,
          height,
          borderRadius: 8,
          border: isUnplaced ? `1.5px dashed ${color}` : 'none',
        }}
      >
        <div className="flex shrink-0 items-center justify-center" style={{ width: NODE_GLYPH_AREA_WIDTH, height }}>
          <NodeGlyph kind={shape.props.kind} color={color} />
        </div>
        {/* PlainTextLabel positions absolutely — scope it to the area right of the glyph */}
        <div className="relative h-full flex-1">
          <PlainTextLabel
            shapeId={shape.id}
            text={shape.props.text}
            type={shape.type}
            align="start"
            verticalAlign="middle"
            font="draw"
            fontSize={NODE_FONT_SIZE}
            labelColor={color}
            lineHeight={NODE_LINE_HEIGHT}
            isSelected={isSelected}
            textWidth={textWidth}
          />
        </div>
      </HTMLContainer>
    )
  }

  override indicator(shape: TLWardleyNodeShape) {
    const { width, height } = this.getNodeSize(shape)
    return <rect width={width} height={height} rx={8} />
  }
}

function NodeGlyph({ kind, color }: { kind: WardleyNodeKind; color: string }) {
  if (kind === 'user') {
    // person pictogram: the map's anchor
    return (
      <svg width={22} height={22} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth={2}>
        <circle cx={12} cy={7} r={4} />
        <path d="M4 21 C 4 15.5, 20 15.5, 20 21" />
      </svg>
    )
  }

  if (kind === 'need') {
    // double ring: a user need
    return (
      <svg width={20} height={20} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth={2}>
        <circle cx={12} cy={12} r={9} />
        <circle cx={12} cy={12} r={4} fill={color} stroke="none" />
      </svg>
    )
  }

  // plain component circle, white-filled per Wardley convention
  return (
    <svg
      width={20}
      height={20}
      viewBox="0 0 24 24"
      fill="var(--color-background, white)"
      stroke={color}
      strokeWidth={2.5}
    >
      <circle cx={12} cy={12} r={8} />
    </svg>
  )
}
