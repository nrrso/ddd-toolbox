import {
  Geometry2d,
  HTMLContainer,
  PlainTextLabel,
  RecordProps,
  Rectangle2d,
  ShapeUtil,
  T,
  TLBaseShape,
  TLResizeInfo,
  resizeBox,
} from 'tldraw'

const DEFAULT_WIDTH = 160
const DEFAULT_HEIGHT = 120
const MIN_WIDTH = 80
const MIN_HEIGHT = 60

export type TLActorShape = TLBaseShape<
  'modulo-actor',
  {
    text: string
    w: number
    h: number
  }
>

export class ActorShapeUtil extends ShapeUtil<TLActorShape> {
  static override type = 'modulo-actor' as const

  static override props: RecordProps<TLActorShape> = {
    text: T.string,
    w: T.number,
    h: T.number,
  }

  override getDefaultProps(): TLActorShape['props'] {
    return {
      text: '',
      w: DEFAULT_WIDTH,
      h: DEFAULT_HEIGHT,
    }
  }

  override getGeometry(shape: TLActorShape): Geometry2d {
    return new Rectangle2d({
      width: shape.props.w,
      height: shape.props.h,
      isFilled: true,
      isLabel: false,
    })
  }

  override component(shape: TLActorShape) {
    const isSelected = this.editor.getOnlySelectedShapeId() === shape.id

    return (
      <HTMLContainer
        style={{
          pointerEvents: 'all',
          width: shape.props.w,
          height: shape.props.h,
          borderRadius: 4,
          border: '1px solid #c4b5fd',
          background: '#f5f3ff',
          boxShadow: '0 1px 2px rgba(0,0,0,0.08)',
          display: 'flex',
          flexDirection: 'column',
        }}
      >
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 4,
            padding: '4px 8px 0',
            fontSize: 10,
            color: '#7c3aed',
            flexShrink: 0,
          }}
        >
          <span role="img" aria-label="Akteur">
            👤
          </span>
          <span style={{ fontWeight: 500 }}>Akteur</span>
        </div>
        <div style={{ flex: 1, padding: '4px 8px 8px' }}>
          <PlainTextLabel
            shapeId={shape.id}
            text={shape.props.text}
            type={shape.type}
            align="middle"
            verticalAlign="middle"
            font="sans"
            fontSize={13}
            lineHeight={1.3}
            labelColor="#4c1d95"
            isSelected={isSelected}
            textWidth={shape.props.w - 16}
          />
        </div>
      </HTMLContainer>
    )
  }

  override getText(shape: TLActorShape) {
    return shape.props.text
  }

  override indicator(shape: TLActorShape) {
    return <rect width={shape.props.w} height={shape.props.h} rx={4} />
  }

  override canResize(_shape: TLActorShape): boolean {
    return true
  }

  override canEdit(_shape: TLActorShape): boolean {
    return true
  }

  override onResize(shape: TLActorShape, info: TLResizeInfo<TLActorShape>) {
    const resized = resizeBox(shape, info)
    const w = Math.max(resized.props?.w ?? shape.props.w, MIN_WIDTH)
    const h = Math.max(resized.props?.h ?? shape.props.h, MIN_HEIGHT)
    return {
      ...resized,
      props: {
        ...shape.props,
        ...resized.props,
        w,
        h,
      },
    }
  }
}
