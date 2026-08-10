import { Geometry2d, HTMLContainer, RecordProps, Rectangle2d, ShapeUtil, T, TLBaseShape } from 'tldraw'
import { ReactNode } from 'react'
import {
  PlayIcon,
  SquareIcon,
  SplitIcon,
  AmpersandIcon,
  RepeatIcon,
  Repeat1Icon,
  MailIcon,
  ClockIcon,
} from 'lucide-react'
import { ControlType, CONTROL_LABELS } from '../types/control-types'
import { CONTROL_CARD_WIDTH, CONTROL_CARD_HEIGHT } from './card-constants'

const CONTROL_CARD_ICONS: Record<ControlType, ReactNode> = {
  [ControlType.START]: <PlayIcon size={24} strokeWidth={1.5} />,
  [ControlType.ENDE]: <SquareIcon size={24} strokeWidth={1.5} />,
  [ControlType.ODER]: <SplitIcon size={24} strokeWidth={1.5} />,
  [ControlType.UND]: <AmpersandIcon size={24} strokeWidth={1.5} />,
  [ControlType.WIEDERHOLUNG_BEGINN]: <RepeatIcon size={24} strokeWidth={1.5} />,
  [ControlType.WIEDERHOLUNG_ENDE]: <Repeat1Icon size={24} strokeWidth={1.5} />,
  [ControlType.NACHRICHT]: <MailIcon size={24} strokeWidth={1.5} />,
  [ControlType.ZEIT]: <ClockIcon size={24} strokeWidth={1.5} />,
}

export type TLControlCardShape = TLBaseShape<
  'modulo-control',
  {
    controlType: ControlType
    notes: string
  }
>

export class ControlCardShapeUtil extends ShapeUtil<TLControlCardShape> {
  static override type = 'modulo-control' as const

  static override props: RecordProps<TLControlCardShape> = {
    controlType: T.literalEnum(...Object.values(ControlType)),
    notes: T.string,
  }

  override getDefaultProps(): TLControlCardShape['props'] {
    return {
      controlType: ControlType.START,
      notes: '',
    }
  }

  override getGeometry(_shape: TLControlCardShape): Geometry2d {
    return new Rectangle2d({
      width: CONTROL_CARD_WIDTH,
      height: CONTROL_CARD_HEIGHT,
      isFilled: true,
      isLabel: false,
    })
  }

  override component(shape: TLControlCardShape) {
    const icon = CONTROL_CARD_ICONS[shape.props.controlType]
    const label = CONTROL_LABELS[shape.props.controlType]

    return (
      <HTMLContainer
        style={{
          pointerEvents: 'all',
          width: CONTROL_CARD_WIDTH,
          height: CONTROL_CARD_HEIGHT,
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          borderRadius: 8,
          border: '2px solid #cbd5e1',
          background: '#f8fafc',
          boxShadow: '0 1px 2px rgba(0,0,0,0.08)',
          color: '#64748b',
        }}
      >
        {icon}
        <span style={{ marginTop: 4, textAlign: 'center', fontSize: 11, fontWeight: 500, color: '#475569' }}>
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
              color: '#475569',
              opacity: 0.6,
              display: '-webkit-box',
              WebkitLineClamp: 1,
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

  override indicator(_shape: TLControlCardShape) {
    return <rect width={CONTROL_CARD_WIDTH} height={CONTROL_CARD_HEIGHT} rx={8} />
  }

  override canResize(_shape: TLControlCardShape): boolean {
    return false
  }

  override canEdit(_shape: TLControlCardShape): boolean {
    return false
  }
}
