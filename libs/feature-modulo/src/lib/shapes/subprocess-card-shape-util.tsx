import { Geometry2d, HTMLContainer, RecordProps, Rectangle2d, ShapeUtil, T, TLBaseShape } from 'tldraw'
import { SubProcessType, SUBPROCESS_LABELS, SUBPROCESS_ICONS } from '../types/subprocess-types'
import { SUBPROCESS_CARD_WIDTH, SUBPROCESS_CARD_HEIGHT } from './card-constants'

export type TLSubProcessCardShape = TLBaseShape<
  'modulo-subprocess',
  {
    subProcessType: SubProcessType
    notes: string
  }
>

export class SubProcessCardShapeUtil extends ShapeUtil<TLSubProcessCardShape> {
  static override type = 'modulo-subprocess' as const

  static override props: RecordProps<TLSubProcessCardShape> = {
    subProcessType: T.literalEnum(...Object.values(SubProcessType)),
    notes: T.string,
  }

  override getDefaultProps(): TLSubProcessCardShape['props'] {
    return {
      subProcessType: SubProcessType.SACHVERHALT_BEARBEITEN,
      notes: '',
    }
  }

  override getGeometry(_shape: TLSubProcessCardShape): Geometry2d {
    return new Rectangle2d({
      width: SUBPROCESS_CARD_WIDTH,
      height: SUBPROCESS_CARD_HEIGHT,
      isFilled: true,
      isLabel: false,
    })
  }

  override component(shape: TLSubProcessCardShape) {
    const icon = SUBPROCESS_ICONS[shape.props.subProcessType]
    const label = SUBPROCESS_LABELS[shape.props.subProcessType]

    return (
      <HTMLContainer
        style={{
          pointerEvents: 'all',
          width: SUBPROCESS_CARD_WIDTH,
          height: SUBPROCESS_CARD_HEIGHT,
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          borderRadius: 8,
          border: '2px dashed #9ca3af',
          background: '#f9fafb',
          boxShadow: '0 1px 3px rgba(0,0,0,0.12)',
          position: 'relative',
        }}
      >
        <span style={{ position: 'absolute', top: 4, right: 8, fontSize: 9, fontWeight: 700, color: '#9ca3af' }}>
          [+]
        </span>
        <span style={{ fontSize: 24, lineHeight: 1 }}>{icon}</span>
        <span
          style={{
            marginTop: 4,
            textAlign: 'center',
            fontSize: 10,
            fontWeight: 500,
            lineHeight: 1.2,
            color: '#374151',
            whiteSpace: 'pre-line',
          }}
        >
          {label}
        </span>
        {shape.props.notes.trim() !== '' && (
          <span
            style={{
              marginTop: 2,
              padding: '0 6px',
              textAlign: 'center',
              fontSize: 8,
              lineHeight: 1.2,
              color: '#374151',
              opacity: 0.6,
              display: '-webkit-box',
              WebkitLineClamp: 2,
              WebkitBoxOrient: 'vertical',
              overflow: 'hidden',
            }}
          >
            {shape.props.notes}
          </span>
        )}
      </HTMLContainer>
    )
  }

  override indicator(_shape: TLSubProcessCardShape) {
    return <rect width={SUBPROCESS_CARD_WIDTH} height={SUBPROCESS_CARD_HEIGHT} rx={8} />
  }

  override canResize(_shape: TLSubProcessCardShape): boolean {
    return false
  }

  override canEdit(_shape: TLSubProcessCardShape): boolean {
    return false
  }
}
