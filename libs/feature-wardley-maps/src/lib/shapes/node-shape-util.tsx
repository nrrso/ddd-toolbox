import {
  DefaultColorStyle,
  Geometry2d,
  HTMLContainer,
  PlainTextLabel,
  RecordProps,
  Rectangle2d,
  ShapeUtil,
  T,
  TLBaseShape,
  TLDefaultColorStyle,
  useDefaultColorTheme,
} from 'tldraw'
import { cn } from '@ddd-toolbox/util'
import { $highlightedStage } from '../states/states'
import { NODE_HEIGHT, NODE_SHAPE_TYPE, NODE_WIDTH, Stage, stageAtPagePoint } from './shapes-constants'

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

  override getGeometry(): Geometry2d {
    return new Rectangle2d({ width: NODE_WIDTH, height: NODE_HEIGHT, isFilled: true, isLabel: false })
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
    $highlightedStage.set(stageAtPagePoint(current.x + NODE_WIDTH / 2, current.y + NODE_HEIGHT / 2))
  }

  override onTranslateEnd(_initial: TLWardleyNodeShape, current: TLWardleyNodeShape) {
    $highlightedStage.set(null)

    if (current.props.kind === 'user') return

    const stage = stageAtPagePoint(current.x + NODE_WIDTH / 2, current.y + NODE_HEIGHT / 2)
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

    return (
      <HTMLContainer
        className={cn('flex items-center', isUnplaced && 'wardley-unplaced')}
        style={{
          pointerEvents: 'all',
          width: NODE_WIDTH,
          height: NODE_HEIGHT,
          borderRadius: 8,
          border: isUnplaced ? `1.5px dashed ${color}` : 'none',
        }}
      >
        <div className="flex shrink-0 items-center justify-center" style={{ width: 34, height: NODE_HEIGHT }}>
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
            fontSize={16}
            labelColor={color}
            lineHeight={1.1}
            isSelected={isSelected}
            textWidth={NODE_WIDTH - 44}
          />
        </div>
      </HTMLContainer>
    )
  }

  override indicator(shape: TLWardleyNodeShape) {
    return <rect width={NODE_WIDTH} height={NODE_HEIGHT} rx={8} />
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
