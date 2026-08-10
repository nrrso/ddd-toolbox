import {
  DefaultColorStyle,
  Geometry2d,
  HTMLContainer,
  PlainTextLabel,
  Rectangle2d,
  RecordProps,
  ShapeUtil,
  T,
  TLBaseShape,
  TLDefaultColorStyle,
  useDefaultColorTheme,
} from 'tldraw'
import { CONTEXT_SHAPE_HEIGHT, CONTEXT_SHAPE_WIDTH } from './shapes-constants'

export type TLBoundedContextShape = TLBaseShape<
  'bounded-context',
  { text: string; color: TLDefaultColorStyle; team: string; bigBallOfMud: boolean }
>

export class BoundedContextShapeUtil extends ShapeUtil<TLBoundedContextShape> {
  static override type = 'bounded-context' as const

  static override props: RecordProps<TLBoundedContextShape> = {
    text: T.string,
    color: DefaultColorStyle,
    team: T.string,
    bigBallOfMud: T.boolean,
  }

  override getDefaultProps(): TLBoundedContextShape['props'] {
    return { text: '', color: 'black', team: '', bigBallOfMud: false }
  }

  override getGeometry(): Geometry2d {
    return new Rectangle2d({
      width: CONTEXT_SHAPE_WIDTH,
      height: CONTEXT_SHAPE_HEIGHT,
      isFilled: true,
      isLabel: false,
    })
  }

  override hideSelectionBoundsFg(): boolean {
    return true
  }

  override getText(shape: TLBoundedContextShape) {
    return shape.props.text
  }

  override canResize(): boolean {
    return false
  }

  override canEdit(): boolean {
    return true
  }

  override component(shape: TLBoundedContextShape) {
    const theme = useDefaultColorTheme()

    const isSelected = this.editor.getOnlySelectedShapeId() === shape.id
    const color = theme[shape.props.color].fill

    return (
      <HTMLContainer
        className="bg-background relative flex items-center justify-center rounded-2xl"
        style={{
          pointerEvents: 'all',
          border: shape.props.bigBallOfMud ? 'none' : `2px solid ${color}`,
        }}
      >
        {shape.props.bigBallOfMud && (
          <svg
            className="absolute overflow-visible"
            style={{ inset: 0, width: '100%', height: '100%' }}
            aria-hidden="true"
          >
            <path
              d={bigBallOfMudPath(CONTEXT_SHAPE_WIDTH, CONTEXT_SHAPE_HEIGHT)}
              fill="none"
              stroke={color}
              strokeWidth={2.5}
            />
          </svg>
        )}
        <PlainTextLabel
          shapeId={shape.id}
          text={shape.props.text}
          type={shape.type}
          align="middle"
          verticalAlign="middle"
          font="draw"
          fontSize={18}
          labelColor={color}
          lineHeight={1}
          isSelected={isSelected}
          textWidth={CONTEXT_SHAPE_WIDTH - 40}
        />
        {shape.props.team !== '' && (
          <span
            className="text-muted-foreground absolute inset-x-2 bottom-1.5 truncate text-center"
            style={{ fontFamily: 'var(--tl-font-draw)', fontSize: 12 }}
          >
            {shape.props.team}
          </span>
        )}
        {shape.props.bigBallOfMud && (
          <span
            className="text-muted-foreground absolute inset-x-2 top-1.5 truncate text-center"
            style={{ fontFamily: 'var(--tl-font-draw)', fontSize: 11 }}
          >
            Big Ball of Mud
          </span>
        )}
      </HTMLContainer>
    )
  }

  override indicator(shape: TLBoundedContextShape) {
    return <rect width={CONTEXT_SHAPE_WIDTH} height={CONTEXT_SHAPE_HEIGHT} rx={shape.props.bigBallOfMud ? 8 : 16} />
  }
}

/**
 * A closed path of outward bumps along the shape's border — the classic
 * cloud/scribble look that marks a Big Ball of Mud in context map notation.
 * The path is inset so the bumps stay inside the shape bounds; exports clip
 * at the geometry edge, so anything bulging outside would be cut off.
 */
function bigBallOfMudPath(width: number, height: number, bump = 6, step = 27): string {
  const inset = bump * 2
  const points: { x: number; y: number }[] = []

  const addEdge = (x1: number, y1: number, x2: number, y2: number) => {
    const length = Math.hypot(x2 - x1, y2 - y1)
    const segments = Math.max(1, Math.round(length / step))
    for (let i = 0; i < segments; i++) {
      points.push({ x: x1 + ((x2 - x1) * i) / segments, y: y1 + ((y2 - y1) * i) / segments })
    }
  }

  addEdge(inset, inset, width - inset, inset)
  addEdge(width - inset, inset, width - inset, height - inset)
  addEdge(width - inset, height - inset, inset, height - inset)
  addEdge(inset, height - inset, inset, inset)

  const centerX = width / 2
  const centerY = height / 2

  let path = `M ${points[0].x} ${points[0].y}`
  for (let i = 0; i < points.length; i++) {
    const current = points[i]
    const next = points[(i + 1) % points.length]
    const midX = (current.x + next.x) / 2
    const midY = (current.y + next.y) / 2
    // push the control point away from the center so every segment bulges outward
    const outX = midX - centerX
    const outY = midY - centerY
    const outLength = Math.hypot(outX, outY) || 1
    const controlX = midX + (outX / outLength) * bump * 2
    const controlY = midY + (outY / outLength) * bump * 2
    path += ` Q ${controlX} ${controlY} ${next.x} ${next.y}`
  }
  return path + ' Z'
}
