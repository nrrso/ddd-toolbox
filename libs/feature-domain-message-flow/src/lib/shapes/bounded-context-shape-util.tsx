import { DefaultColorStyle, HTMLContainer, PlainTextLabel, RecordProps, T, useDefaultColorTheme } from 'tldraw'
import { NodeShapeUtil, TLNodeShape } from './node-shape-util'
import { CONTEXT_SHAPE_HEIGHT, CONTEXT_SHAPE_WIDTH } from './shapes-constants'

type TLBoundedContextShape = TLNodeShape<'bounded-context'>

export class BoundedContextShapeUtil extends NodeShapeUtil<'bounded-context'> {
  static override type = 'bounded-context' as const

  static override props: RecordProps<TLBoundedContextShape> = {
    text: T.string,
    color: DefaultColorStyle,
  }

  override getDefaultProps(): TLBoundedContextShape['props'] {
    return { text: '', color: 'black' }
  }

  override getWidth(): number {
    return CONTEXT_SHAPE_WIDTH
  }

  override getHeight(): number {
    return CONTEXT_SHAPE_HEIGHT
  }

  override component(shape: TLBoundedContextShape) {
    const theme = useDefaultColorTheme()

    const isSelected = this.editor.getOnlySelectedShapeId() === shape.id

    return (
      <HTMLContainer
        className="bg-background relative flex items-center justify-center rounded-2xl border-2"
        style={{ pointerEvents: 'all', borderColor: theme[shape.props.color].fill }}
      >
        <PlainTextLabel
          shapeId={shape.id}
          text={shape.props.text}
          type={shape.type}
          align="middle"
          verticalAlign="middle"
          font="draw"
          fontSize={18}
          labelColor={theme[shape.props.color].fill}
          lineHeight={1}
          isSelected={isSelected}
          textWidth={CONTEXT_SHAPE_WIDTH - 20}
        />
      </HTMLContainer>
    )
  }

  override indicator(_shape: TLBoundedContextShape) {
    return <rect width={this.getWidth()} height={this.getHeight()} rx={16} />
  }
}
