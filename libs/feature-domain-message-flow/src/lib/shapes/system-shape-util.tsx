import { DefaultColorStyle, HTMLContainer, PlainTextLabel, RecordProps, T, useDefaultColorTheme } from 'tldraw'
import { NodeShapeUtil, TLNodeShape } from './node-shape-util'
import { CONTEXT_SHAPE_HEIGHT, CONTEXT_SHAPE_WIDTH } from './shapes-constants'

type TLSystemShape = TLNodeShape<'system'>

export class SystemShapeUtil extends NodeShapeUtil<'system'> {
  static override type = 'system' as const

  static override props: RecordProps<TLSystemShape> = {
    text: T.string,
    color: DefaultColorStyle,
  }

  override getDefaultProps(): TLSystemShape['props'] {
    return { text: '', color: 'black' }
  }

  override getWidth(): number {
    return CONTEXT_SHAPE_WIDTH
  }

  override getHeight(): number {
    return CONTEXT_SHAPE_HEIGHT
  }

  override component(shape: TLSystemShape) {
    const theme = useDefaultColorTheme()

    const isSelected = this.editor.getOnlySelectedShapeId() === shape.id

    return (
      <HTMLContainer
        className="bg-background relative flex items-center justify-center border-2 border-dashed"
        style={{ pointerEvents: 'all', borderColor: theme[shape.props.color].fill }}
      >
        <span
          className="absolute top-1 left-1/2 -translate-x-1/2 text-xs opacity-60"
          style={{ color: theme[shape.props.color].fill }}
        >
          External System
        </span>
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
}
