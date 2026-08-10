import { Geometry2d, HTMLContainer, RecordProps, Rectangle2d, ShapeUtil, T, TLBaseShape } from 'tldraw'
import { ActivityType, ACTIVITY_LABELS, ACTIVITY_ICONS } from '../types/activity-types'
import { ACTIVITY_CARD_WIDTH, ACTIVITY_CARD_HEIGHT } from './card-constants'

export type TLActivityCardShape = TLBaseShape<
  'modulo-activity',
  {
    activityType: ActivityType
    backSideData: Record<string, boolean>
    notes: string
  }
>

export class ActivityCardShapeUtil extends ShapeUtil<TLActivityCardShape> {
  static override type = 'modulo-activity' as const

  static override props: RecordProps<TLActivityCardShape> = {
    activityType: T.literalEnum(...Object.values(ActivityType)),
    backSideData: T.dict(T.string, T.boolean),
    notes: T.string,
  }

  override getDefaultProps(): TLActivityCardShape['props'] {
    return {
      activityType: ActivityType.ENTGEGEN_ANNEHMEN,
      backSideData: {},
      notes: '',
    }
  }

  override getGeometry(_shape: TLActivityCardShape): Geometry2d {
    return new Rectangle2d({
      width: ACTIVITY_CARD_WIDTH,
      height: ACTIVITY_CARD_HEIGHT,
      isFilled: true,
      isLabel: false,
    })
  }

  override component(shape: TLActivityCardShape) {
    const icon = ACTIVITY_ICONS[shape.props.activityType]
    const label = ACTIVITY_LABELS[shape.props.activityType]

    return (
      <HTMLContainer
        style={{
          pointerEvents: 'all',
          width: ACTIVITY_CARD_WIDTH,
          height: ACTIVITY_CARD_HEIGHT,
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          borderRadius: 8,
          border: '2px solid #fca5a5',
          background: '#fef2f2',
          boxShadow: '0 1px 3px rgba(0,0,0,0.12)',
        }}
      >
        <span style={{ fontSize: 24, lineHeight: 1 }}>{icon}</span>
        <span
          style={{
            marginTop: 4,
            textAlign: 'center',
            fontSize: 10,
            fontWeight: 500,
            lineHeight: 1.2,
            color: '#7f1d1d',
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
              color: '#7f1d1d',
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

  override indicator(_shape: TLActivityCardShape) {
    return <rect width={ACTIVITY_CARD_WIDTH} height={ACTIVITY_CARD_HEIGHT} rx={8} />
  }

  override canResize(_shape: TLActivityCardShape): boolean {
    return false
  }

  override canEdit(_shape: TLActivityCardShape): boolean {
    return false
  }
}
