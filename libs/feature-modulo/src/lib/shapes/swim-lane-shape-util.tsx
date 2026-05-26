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

const DEFAULT_WIDTH = 600
const DEFAULT_HEIGHT = 200
const MIN_WIDTH = 200
const MIN_HEIGHT = 100

export type TLSwimLaneShape = TLBaseShape<
  'modulo-swim-lane',
  {
    label: string
    w: number
    h: number
  }
>

export class SwimLaneShapeUtil extends ShapeUtil<TLSwimLaneShape> {
  static override type = 'modulo-swim-lane' as const

  static override props: RecordProps<TLSwimLaneShape> = {
    label: T.string,
    w: T.number,
    h: T.number,
  }

  override getDefaultProps(): TLSwimLaneShape['props'] {
    return {
      label: 'Organisationseinheit',
      w: DEFAULT_WIDTH,
      h: DEFAULT_HEIGHT,
    }
  }

  override getGeometry(shape: TLSwimLaneShape): Geometry2d {
    return new Rectangle2d({
      width: shape.props.w,
      height: shape.props.h,
      isFilled: true,
      isLabel: false,
    })
  }

  override component(shape: TLSwimLaneShape) {
    const isSelected = this.editor.getOnlySelectedShapeId() === shape.id

    return (
      <HTMLContainer
        style={{
          pointerEvents: 'none',
          width: shape.props.w,
          height: shape.props.h,
          borderRadius: 6,
          border: '2px solid #bfdbfe',
          background: 'rgba(239, 246, 255, 0.3)',
        }}
      >
        <div
          style={{
            pointerEvents: 'all',
            display: 'flex',
            height: 32,
            alignItems: 'center',
            borderBottom: '2px solid #bfdbfe',
            background: 'rgba(219, 234, 254, 0.5)',
            padding: '0 8px',
          }}
        >
          <PlainTextLabel
            shapeId={shape.id}
            text={shape.props.label}
            type={shape.type}
            align="start"
            verticalAlign="start"
            font="sans"
            fontSize={13}
            lineHeight={1.2}
            labelColor="#1e40af"
            isSelected={isSelected}
            textWidth={shape.props.w - 16}
          />
        </div>
      </HTMLContainer>
    )
  }

  override getText(shape: TLSwimLaneShape) {
    return shape.props.label
  }

  override indicator(shape: TLSwimLaneShape) {
    return <rect width={shape.props.w} height={shape.props.h} rx={6} />
  }

  override canResize(_shape: TLSwimLaneShape): boolean {
    return true
  }

  override canEdit(_shape: TLSwimLaneShape): boolean {
    return true
  }

  override onResize(shape: TLSwimLaneShape, info: TLResizeInfo<TLSwimLaneShape>) {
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
