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
  createShapePropsMigrationIds,
  createShapePropsMigrationSequence,
  resizeBox,
} from 'tldraw'

const DEFAULT_WIDTH = 600
const DEFAULT_HEIGHT = 200
const MIN_WIDTH = 200
const MIN_HEIGHT = 100
const HEADER_SIZE = 32

export type TLSwimLaneShape = TLBaseShape<
  'modulo-swim-lane',
  {
    text: string
    w: number
    h: number
  }
>

const swimLaneVersions = createShapePropsMigrationIds('modulo-swim-lane', {
  RenameLabelToText: 1,
})

export class SwimLaneShapeUtil extends ShapeUtil<TLSwimLaneShape> {
  static override type = 'modulo-swim-lane' as const

  static override props: RecordProps<TLSwimLaneShape> = {
    text: T.string,
    w: T.number,
    h: T.number,
  }

  static override migrations = createShapePropsMigrationSequence({
    sequence: [
      {
        id: swimLaneVersions.RenameLabelToText,
        up(props) {
          props.text = props.label
          delete props.label
        },
        down(props) {
          props.label = props.text
          delete props.text
        },
      },
    ],
  })

  override getDefaultProps(): TLSwimLaneShape['props'] {
    return {
      text: 'Organisationseinheit',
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
    const labelLength = shape.props.h - 16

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
            position: 'relative',
            width: HEADER_SIZE,
            height: '100%',
            borderRight: '2px solid #bfdbfe',
            background: 'rgba(219, 234, 254, 0.5)',
          }}
        >
          {/* BPMN-style lane label: rotated to read bottom-to-top along the left edge */}
          <div
            style={{
              position: 'absolute',
              top: '50%',
              left: '50%',
              width: labelLength,
              height: HEADER_SIZE,
              transform: 'translate(-50%, -50%) rotate(-90deg)',
              display: 'flex',
              alignItems: 'center',
            }}
          >
            <PlainTextLabel
              shapeId={shape.id}
              text={shape.props.text}
              type={shape.type}
              align="middle"
              verticalAlign="middle"
              font="sans"
              fontSize={13}
              lineHeight={1.2}
              labelColor="#1e40af"
              isSelected={isSelected}
              textWidth={labelLength}
            />
          </div>
        </div>
      </HTMLContainer>
    )
  }

  override getText(shape: TLSwimLaneShape) {
    return shape.props.text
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
