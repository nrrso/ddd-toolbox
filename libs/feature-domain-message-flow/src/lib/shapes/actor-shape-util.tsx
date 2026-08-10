import { DefaultColorStyle, HTMLContainer, PlainTextLabel, RecordProps, T, useDefaultColorTheme } from 'tldraw'
import { LoadableIcon } from '@ddd-toolbox/ui-loadable-icon'
import { NodeShapeUtil, TLNodeShape } from './node-shape-util'
import { ACTOR_SHAPE_SIZE } from './shapes-constants'

type TLActorShape = TLNodeShape<'actor'>

export class ActorShapeUtil extends NodeShapeUtil<'actor'> {
  static override type = 'actor' as const

  static override props: RecordProps<TLActorShape> = {
    text: T.string,
    color: DefaultColorStyle,
  }

  override getDefaultProps(): TLActorShape['props'] {
    return { text: '', color: 'black' }
  }

  override getWidth(): number {
    return ACTOR_SHAPE_SIZE
  }

  override getHeight(): number {
    return ACTOR_SHAPE_SIZE
  }

  override component(shape: TLActorShape) {
    const theme = useDefaultColorTheme()

    const isSelected = this.editor.getOnlySelectedShapeId() === shape.id

    return (
      <HTMLContainer className="relative flex flex-col items-center" style={{ pointerEvents: 'all' }}>
        <LoadableIcon name="user" size={ACTOR_SHAPE_SIZE - 30} className="mt-1" color={theme[shape.props.color].fill} />
        <PlainTextLabel
          shapeId={shape.id}
          text={shape.props.text}
          type={shape.type}
          align="middle"
          verticalAlign="start"
          font="draw"
          fontSize={18}
          labelColor={theme[shape.props.color].fill}
          lineHeight={1}
          isSelected={isSelected}
          textWidth={140}
          style={{ position: 'absolute', top: '74px' }}
        />
      </HTMLContainer>
    )
  }
}
